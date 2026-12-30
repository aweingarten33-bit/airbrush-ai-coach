import { RECORD, STATUS_LABELS, type RecordEntry } from "@/content/record";

/** What the update agents may propose. Pure rules only, so they can be tested without a network or a database. */
export type UpdateState = "pending" | "live" | "skipped";
export type LiveRecord = { entries: RecordEntry[]; checked: string | null };

const STATUSES = Object.keys(STATUS_LABELS) as RecordEntry["status"][];
const DISEASES = ["mesothelioma", "ovarian", "both"] as const;
const DATE = /^\d{4}-\d{2}(-\d{2})?$/;

/** A ruling or a study as its publisher gives it. The AI writes only from this text, and never picks the link. */
export type Found = {
  kind: "court" | "science";
  title: string;
  date: string;
  text: string;
  source: string;
  url: string;
};

/** News outlets, courts and agencies an entry may cite. Law firm sites are left out on purpose. */
export const NEWS_SITES = [
  "reuters.com",
  "apnews.com",
  "law.com",
  "law360.com",
  "mealeys.com",
  "claimsjournal.com",
  "insurancejournal.com",
  "courthousenews.com",
  "harrismartin.com",
  "cnbc.com",
  "cbsnews.com",
  "bloomberg.com",
  "mynewsla.com",
  "sec.gov",
  "jnj.com",
  "fda.gov",
  "uscourts.gov",
  "courts.ca.gov",
  "mdcourts.gov",
  "njcourts.gov",
  "nycourts.gov",
  "courtlistener.com",
  "pubmed.ncbi.nlm.nih.gov",
];

export function isAllowedSource(raw: string, sites = NEWS_SITES): boolean {
  try {
    const url = new URL(raw);
    return (
      url.protocol === "https:" &&
      !url.username &&
      sites.some((s) => url.hostname === s || url.hostname.endsWith(`.${s}`))
    );
  } catch {
    return false;
  }
}

/** Approved updates replace the entry with the same id, or are added. The entries that ship with the site always remain as a base. */
export function mergeRecord(updates: RecordEntry[], base = RECORD): RecordEntry[] {
  const all = new Map(base.map((r) => [r.id, r]));
  for (const u of updates) all.set(u.id, u);
  return [...all.values()];
}

/** Rows come from a database, so every one is checked before it is shown. */
export function validEntry(v: unknown): RecordEntry | null {
  const e = v as Partial<RecordEntry> | null;
  const text = (x: unknown, max: number): x is string =>
    typeof x === "string" && x.length > 0 && x.length <= max;
  if (
    !e ||
    !text(e.id, 80) ||
    !/^[a-z0-9-]+$/.test(e.id) ||
    !text(e.date, 10) ||
    !DATE.test(e.date) ||
    !text(e.shown, 40)
  )
    return null;
  if (
    !text(e.title, 300) ||
    !text(e.headline, 300) ||
    !text(e.now, 700) ||
    !text(e.source?.name, 80)
  )
    return null;
  if (
    !["verdict", "court", "science", "regulator"].includes(e.kind ?? "") ||
    !STATUSES.includes(e.status as never) ||
    !DISEASES.includes(e.disease as never)
  )
    return null;
  return e.source && isAllowedSource(e.source.url, [...NEWS_SITES, "federalregister.gov"])
    ? (e as RecordEntry)
    : null;
}

export const monthOf = (date: string) =>
  new Date(`${date.slice(0, 7)}-15T12:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

/** Reads the drafted entries. The date, kind and link come from the source itself, never from the AI. Anything incomplete is dropped. */
export function parseFindings(
  text: string,
  record: RecordEntry[],
  sources: Found[],
): RecordEntry[] {
  return text
    .split(/^\s*ENTRY\s*:?\s*$/im)
    .slice(1, 9)
    .flatMap((block) => {
      const get = (k: string) =>
        new RegExp(`^\\s*${k}\\s*:\\s*(.+)$`, "im").exec(block)?.[1]?.trim() ?? "";
      const from = sources[Number(get("FROM")) - 1];
      if (!from) return [];
      const known = from.kind === "court" ? record.find((r) => r.id === get("ID")) : undefined;
      const title = known?.title ?? get("TITLE");
      const date = known?.date ?? from.date;
      if (!DATE.test(date)) return [];
      const id =
        known?.id ??
        `${title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
          .slice(0, 50)}-${date.slice(0, 7)}`;
      const entry = validEntry({
        id,
        date,
        title,
        shown: known?.shown ?? monthOf(date),
        kind: known?.kind ?? from.kind,
        headline: known?.headline ?? get("HEADLINE"),
        now: get("NOW"),
        status: get("STATUS").toLowerCase(),
        disease: known?.disease ?? get("DISEASE").toLowerCase(),
        source: { name: from.source, url: from.url },
      });
      return entry ? [entry] : [];
    });
}

/** The fact-checker must say yes in so many words. Silence, doubt or a garbled reply all count as no. */
export function parseVerdict(text: string): { ok: boolean; why: string } {
  return {
    // The first verdict counts: a later line may be quoted from the page being checked.
    ok: /^\s*SUPPORTED\s*:\s*(YES|NO)\b/im.exec(text)?.[1]?.toUpperCase() === "YES",
    why: (/^\s*WHY\s*:\s*(.+)$/im.exec(text)?.[1] ?? "The checker gave no clear answer.").slice(
      0,
      400,
    ),
  };
}

/** FDA notices about talc are copied word for word from the Federal Register, so they can go live without a person. */
export function parseRegister(json: unknown): RecordEntry[] {
  type Doc = {
    title?: string;
    type?: string;
    publication_date?: string;
    html_url?: string;
    document_number?: string;
  };
  const results = (json as { results?: Doc[] } | null)?.results;
  if (!Array.isArray(results)) throw new Error("Unexpected Federal Register reply");
  return results.flatMap((r) => {
    if (!r.title || !/\btalc/i.test(r.title) || !r.publication_date || !r.document_number)
      return [];
    const entry = validEntry({
      id: `fr-${r.document_number.toLowerCase()}`,
      date: r.publication_date,
      shown: monthOf(r.publication_date),
      kind: "regulator",
      disease: "both",
      status: "current",
      title: r.title.slice(0, 300),
      headline: `New FDA notice: ${(r.type ?? "document").toLowerCase()}`,
      now: "Published in the Federal Register and added here automatically. Read the original for what it does.",
      source: { name: "Federal Register", url: r.html_url ?? "" },
    });
    return entry ? [entry] : [];
  });
}

const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();

export function parseRulings(json: unknown): Found[] {
  type Hit = {
    caseName?: string;
    court?: string;
    dateFiled?: string;
    absolute_url?: string;
    opinions?: { snippet?: string }[];
  };
  const results = (json as { results?: Hit[] } | null)?.results;
  if (!Array.isArray(results)) throw new Error("Unexpected court search reply");
  return results.slice(0, 5).flatMap((r) =>
    r.caseName && r.dateFiled && DATE.test(r.dateFiled) && r.absolute_url?.startsWith("/")
      ? [
          {
            kind: "court" as const,
            title: `${plain(r.caseName)}, ${r.court ?? "court not given"}`,
            date: r.dateFiled,
            text: plain((r.opinions ?? []).map((o) => o.snippet ?? "").join(" ")).slice(0, 4000),
            source: "CourtListener",
            url: `https://www.courtlistener.com${r.absolute_url}`,
          },
        ]
      : [],
  );
}

/** PubMed sends its abstracts as one long text, each ending in its number. */
export function parseStudies(text: string, today = new Date()): Found[] {
  return text.split(/\n\n\n(?=\d+\. )/).flatMap((block) => {
    const id = /\bPMID: (\d+)/.exec(block)?.[1];
    const title = block
      .split(/\n\s*\n/)[1]
      ?.replace(/\s+/g, " ")
      .trim();
    return id && title
      ? [
          {
            kind: "science" as const,
            title,
            date: today.toISOString().slice(0, 10),
            text: block.replace(/\s+/g, " ").trim().slice(0, 4000),
            source: "PubMed",
            url: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
          },
        ]
      : [];
  });
}

/** Headlines from the news sites we trust, once each. */
export function parseNews(json: unknown): { title: string; url: string }[] {
  const articles = (json as { articles?: { title?: string; url?: string }[] } | null)?.articles;
  // GDELT leaves the list out when nothing matched.
  const seen = new Set<string>();
  return (articles ?? [])
    .flatMap((a) => {
      const title = a.title?.trim();
      if (!title || !a.url || !isAllowedSource(a.url) || seen.has(title)) return [];
      seen.add(title);
      return [{ title, url: a.url }];
    })
    .slice(0, 8);
}
