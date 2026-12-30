import { beforeEach, describe, expect, it, vi } from "vitest";

const ai = vi.hoisted(() => ({ answer: "CONFLICT: NO", asked: 0 }));
const emailOwner = vi.hoisted(() => vi.fn(async (_m: { text: string }) => ({ sent: true })));
vi.stubEnv("CRON_SECRET", "ok");
vi.mock("@/lib/mail.server", () => ({ emailOwner }));
vi.mock("@/lib/ai.server", () => ({ writeText: async () => ((ai.asked += 1), ai.answer) }));

import { COMPANIES } from "@/content/companies";
import { POWDERS } from "@/content/powders";
import { RECORD } from "@/content/record";
import { closestLines, pageLines, PAGES, parseDoubt, todaysWork } from "@/lib/checks";
import { searchLibrary } from "@/lib/library";
import { Route } from "@/routes/api/check";

async function run(token = "ok") {
  const { POST } = Route.options.server?.handlers as unknown as {
    POST: (a: { request: Request }) => Promise<Response>;
  };
  return POST({
    request: new Request("https://site.test/api/check", {
      method: "POST",
      headers: { authorization: `Bearer ${token}` },
    }),
  });
}
const site = (status: number, body: string) =>
  vi.stubGlobal("fetch", async (url: URL | string) =>
    String(url).includes("gdelt")
      ? Response.json({ articles: [] })
      : new Response(body, { status, headers: { "content-type": "text/html" } }),
  );
const LINE = "Talc claims and mesothelioma cases against the company were moved to a trust today.";

describe("the two checking agents", () => {
  beforeEach(() => {
    emailOwner.mockClear();
    ai.asked = 0;
    ai.answer = "CONFLICT: NO";
  });

  it("gets round every company and every page", () => {
    const days = Array.from({ length: COMPANIES.length * PAGES.length }, (_, i) =>
      todaysWork(new Date(i * 86_400_000)),
    );
    expect(new Set(days.map((d) => d.company.id)).size).toBe(COMPANIES.length);
    expect(new Set(days.map((d) => d.page.path)).size).toBe(PAGES.length);
  });

  it("refuses strangers", async () => {
    expect((await run("nope")).status).toBe(401);
  });

  it("says nothing when all is well, and asks the AI at most twice", async () => {
    site(200, `<p>${LINE}</p>`);
    expect((await run()).status).toBe(200);
    expect(emailOwner).not.toHaveBeenCalled();
    expect(ai.asked).toBeLessThanOrEqual(2);
  });

  it("quotes the source itself, never the AI", async () => {
    site(200, `<script>x</script><p>${LINE}</p>`);
    ai.answer = "CONFLICT: YES\nLINE: 1\nWHY: It moved.";
    await run();
    expect(emailOwner.mock.calls[0]?.[0].text).toContain(LINE);
  });

  it("reports a dead link, and tells it apart from a site that refuses machines", async () => {
    site(404, "");
    await run();
    expect(emailOwner.mock.calls[0]?.[0].text).toContain("dead");
    site(403, "");
    await run();
    expect(emailOwner.mock.calls[1]?.[0].text).toContain("COULD NOT READ");
  });

  it("drops a doubt that points at no real line", () => {
    expect(parseDoubt("CONFLICT: YES\nLINE: 9\nWHY: x", ["only one"])).toBeNull();
  });

  it("keeps the lines that matter, in order", () => {
    const lines = pageLines(`<p>${LINE}</p><p>Our cookies help us improve things for you.</p>`);
    expect(lines).toHaveLength(2);
    expect(closestLines(lines, "talc trust mesothelioma", 500)).toEqual([LINE]);
  });
});

describe("powders by name", () => {
  it("points only at real companies and cases, and never at nothing", () => {
    for (const p of POWDERS) {
      if (p.company) expect(COMPANIES.map((c) => c.id)).toContain(p.company);
      for (const id of p.record ?? []) expect(RECORD.map((r) => r.id)).toContain(id);
      expect((p.record?.length ?? 0) + (p.facts?.length ?? 0)).toBeGreaterThan(0);
      expect(Boolean(p.company ?? p.who)).toBe(true);
    }
  });

  it.each([
    ["johnsons", "johnsons-baby-powder"],
    ["goldbond", "gold-bond"],
    ["shower 2 shower", "shower-to-shower"],
    ["dr scholls", "dr-scholls-foot-powder"],
    ["cashmere bouqet", "cashmere-bouquet"],
    ["jean nate", "jean-nate"],
    ["equate", "store-brand-powder"],
  ])("finds %s", (typed, slug) => {
    const first = searchLibrary(typed, 40).find((p) => p.kind === "powder");
    expect(first?.id).toBe(`powder:${slug}`);
  });
});
