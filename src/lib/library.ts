import MiniSearch from "minisearch";

import { COMPANIES, COMPANY_LABELS } from "@/content/companies";
import { GUIDE_LIST } from "@/content/guides";
import { RECORD, STATUS_LABELS, type RecordEntry } from "@/content/record";
import { POWDERS } from "@/content/powders";
import { REFERENCE } from "@/content/reference";
import { WORDS } from "@/content/words";

export type Passage = {
  id: string;
  kind: "guide" | "question" | "record" | "company" | "word" | "powder";
  title: string;
  context: string;
  text: string;
  path: string;
  hash: string;
};

const build = (record: RecordEntry[]): Passage[] => [
  ...GUIDE_LIST.flatMap((g) =>
    g.sections.map((s) => ({
      id: `${g.slug}#${s.id}`,
      kind: "guide" as const,
      title: s.title,
      context: g.title,
      text: [...s.paragraphs, ...(s.bullets ?? []), s.takeaway ?? ""].join(" "),
      path: `/${g.slug}`,
      hash: s.id,
    })),
  ),
  ...GUIDE_LIST.flatMap((g) =>
    (REFERENCE[g.slug]?.faqs ?? []).map((f, i) => ({
      id: `${g.slug}#faq-${i + 1}`,
      kind: "question" as const,
      title: f.q,
      context: g.title,
      text: f.a,
      path: `/${g.slug}`,
      hash: `faq-${i + 1}`,
    })),
  ),
  ...record.map((r) => ({
    id: `record:${r.id}`,
    kind: "record" as const,
    title: r.title,
    context: `Court and science record · ${r.shown} · ${STATUS_LABELS[r.status]}`,
    text: `${r.headline}. ${r.now}`,
    path: "/record",
    hash: r.id,
  })),
  ...COMPANIES.map((c) => ({
    id: `company:${c.id}`,
    kind: "company" as const,
    title: c.name,
    context: `Which company made it? · ${COMPANY_LABELS[c.status]}`,
    text: `${c.known} ${c.now}`,
    path: "/companies",
    hash: c.id,
  })),
  ...POWDERS.map((p) => {
    const maker = COMPANIES.find((c) => c.id === p.company);
    const said = [
      ...record
        .filter((r) => p.record?.includes(r.id))
        .map((r) => `${r.shown}, ${r.title}: ${r.headline}. ${r.now}`),
      ...(p.facts ?? []).map((f) => `${f.when}: ${f.what} ${f.now}`),
    ];
    return {
      id: `powder:${p.slug}`,
      kind: "powder" as const,
      title: p.name,
      context: maker
        ? `What the records show · ${maker.name}: ${COMPANY_LABELS[maker.status].toLowerCase()}`
        : "What the records show",
      text: [...said, p.who, p.aliases && `Also searched as: ${p.aliases}`]
        .filter(Boolean)
        .join(" "),
      path: `/powders/${p.slug}`,
      hash: "",
    };
  }),
  ...WORDS.map((w) => ({
    id: `word:${w.id}`,
    kind: "word" as const,
    title: w.word,
    context: "Plain words",
    text: w.means,
    path: "/words",
    hash: w.id,
  })),
];

/** Words too common to say what a question is about. */
const SMALL = new Set(
  "a an and any am are as at be been but by can could did do does for from get had has have how i if in into is it its just long me my of on or our should so some that the their them there they this to was we were what when where which who why will with would you your".split(
    " ",
  ),
);
const wanted = (term: string) => {
  const t = term.toLowerCase();
  return SMALL.has(t) ? null : t;
};

let built: {
  record: RecordEntry[];
  index: MiniSearch<Passage>;
  byId: Map<string, Passage>;
} | null = null;

function library(record: RecordEntry[]) {
  if (built?.record !== record) {
    const passages = build(record);
    const index = new MiniSearch<Passage>({
      fields: ["title", "context", "text"],
      processTerm: wanted,
      searchOptions: {
        boost: { title: 3, context: 1.5 },
        prefix: true,
        fuzzy: 0.2,
        // A guide explains; a company, a case or a word on its own seldom answers a question.
        boostDocument: (id) => (/^(company|word|record|powder):/.test(String(id)) ? 0.6 : 1),
      },
    });
    index.addAll(passages);
    built = { record, index, byId: new Map(passages.map((p) => [p.id, p])) };
  }
  return built;
}

/** Finds the passages that best match a question. Forgives typos and half-typed words. */
export function searchLibrary(query: string, limit = 8, record: RecordEntry[] = RECORD): Passage[] {
  if (!query.trim()) return [];
  const { index, byId } = library(record);
  return index
    .search(query)
    .slice(0, limit)
    .flatMap((r) => byId.get(String(r.id)) ?? []);
}

export const passage = (id: string, record: RecordEntry[] = RECORD) =>
  library(record).byId.get(id) ?? null;
