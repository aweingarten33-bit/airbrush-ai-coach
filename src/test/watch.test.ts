import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[] }));
const ai = vi.hoisted(() => ({ news: "NOTHING", verdict: "SUPPORTED: YES\nWHY: Confirmed." }));
const emailOwner = vi.hoisted(() =>
  vi.fn(async (_m: { subject: string; text: string }) => ({ sent: true })),
);

vi.stubEnv("CRON_SECRET", "ok");
vi.stubEnv("COURTLISTENER_KEY", "test");
vi.mock("@/lib/mail.server", () => ({ emailOwner }));
vi.mock("@/lib/ai.server", () => ({
  writeText: async ({ instructions }: { instructions: string }) =>
    instructions.includes("fact-checker") ? ai.verdict : ai.news,
}));
vi.mock("@/lib/record-store.server", () => ({
  CHECK_ID: "last-check",
  forgetCache: () => undefined,
  hash: async (v: string) =>
    (await import("node:crypto")).createHash("sha256").update(v).digest("hex"),
  loadUpdates: async () => ({ entries: [], checked: null }),
  table: async () => ({
    select: () => ({
      eq: (_: string, id: string) => ({
        maybeSingle: async () => ({
          data: db.rows.find((r) => r["id"] === id) ?? null,
          error: null,
        }),
      }),
    }),
    insert: async (row: Record<string, unknown>) => (db.rows.push(row), { error: null }),
    upsert: async (row: Record<string, unknown>) => (
      (db.rows = [...db.rows.filter((r) => r["id"] !== row["id"]), row]),
      { error: null }
    ),
  }),
}));

import { Route } from "@/routes/api/watch";

async function run(token = "ok") {
  const handlers = Route.options.server?.handlers as unknown as {
    POST: (a: { request: Request }) => Promise<Response>;
  };
  return handlers.POST({
    request: new Request("https://site.test/api/watch", {
      method: "POST",
      headers: { authorization: `Bearer ${token}` },
    }),
  });
}
const states = () => db.rows.map((r) => r["state"]).sort();
const CRAFT = "ENTRY\nFROM: 1\nID: craft\nNOW: An appeals court ruled.\nSTATUS: appeal";
const ruling = {
  caseName: "Craft v. Johnson & Johnson",
  court: "Appellate Court of Maryland",
  dateFiled: "2027-02-01",
  absolute_url: "/opinion/9/craft/",
  opinions: [{ snippet: "We rule." }],
};
/** Stands in for all four free feeds. */
const feeds = (register: unknown[], rulings: unknown[]) =>
  vi.fn(async (raw: string | URL) => {
    const url = String(raw);
    if (url.includes("federalregister")) return Response.json({ results: register });
    if (url.includes("courtlistener")) return Response.json({ results: rulings });
    if (url.includes("eutils")) return Response.json({ esearchresult: { idlist: [] } });
    return Response.json({});
  });
const notice = {
  title: "Testing Talc-Containing Cosmetics",
  type: "Rule",
  publication_date: "2027-02-01",
  html_url: "https://www.federalregister.gov/d/1",
  document_number: "2027-1",
};

describe("the daily watch", () => {
  beforeEach(() => {
    db.rows = [];
    ai.news = "NOTHING";
    ai.verdict = "SUPPORTED: YES\nWHY: Confirmed.";
    emailOwner.mockClear();
    vi.stubGlobal("fetch", feeds([], []));
  });

  it("refuses callers without the secret", async () => {
    expect((await run("wrong")).status).toBe(401);
    expect(db.rows).toEqual([]);
  });
  it("stays quiet on a day with no news, but records the check", async () => {
    expect((await run()).status).toBe(200);
    expect(states()).toEqual(["check"]);
    expect(emailOwner).not.toHaveBeenCalled();
  });
  it("publishes an FDA notice but holds court news for approval, once", async () => {
    ai.news = CRAFT;
    vi.stubGlobal("fetch", feeds([notice], [ruling]));
    await run();
    await run();
    expect(states()).toEqual(["check", "live", "pending", "skipped"]);
    expect(emailOwner).toHaveBeenCalledTimes(1);
    const text = emailOwner.mock.calls[0]![0].text;
    expect(text).toMatch(
      /Approve or skip: https:\/\/site\.test\/review#[a-f0-9]{40}\.[a-f0-9]{64}/,
    );
    // The database never holds the secret itself.
    expect(JSON.stringify(db.rows)).not.toContain(/\.([a-f0-9]{64})/.exec(text)![1]);
  });
  it("skips a draft the fact-checker will not support", async () => {
    ai.news = CRAFT;
    vi.stubGlobal("fetch", feeds([], [ruling]));
    ai.verdict = "SUPPORTED: NO\nWHY: The source says something else.";
    await run();
    expect(states()).toEqual(["check", "skipped", "skipped"]);
    expect(emailOwner.mock.calls[0]![0].text).toContain("NOT CONFIRMED");
  });
  it("does not move the checked date when a source is down", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("", { status: 500 })),
    );
    expect((await run()).status).toBe(502);
    expect(states()).toEqual([]);
    expect(emailOwner.mock.calls[0]![0].text).toContain("COULD NOT BE CHECKED");
  });
});
