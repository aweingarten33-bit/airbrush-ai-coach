import { COMPANIES, COMPANY_LABELS, type Company } from "@/content/companies";
import { GUIDE_LIST } from "@/content/guides";
import { POWDERS } from "@/content/powders";
import { SOURCES } from "@/content/sources";

/** What the two checking agents work from. Pure rules only, so they can be tested without a network or an AI. */
export type Page = {
  title: string;
  path: string;
  /** What our page says. */
  says: string;
  sources: { name: string; url: string }[];
};

const plain = (text: string) => text.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");

/** Every guide, and every powder page that has facts of its own. */
export const PAGES: Page[] = [
  ...GUIDE_LIST.map((g) => ({
    title: g.title,
    path: `/${g.slug}`,
    says: plain(g.sections.map((s) => [s.title, ...(s.paragraphs ?? [])].join(" ")).join("\n")),
    sources: g.sources.map((id) => ({ name: SOURCES[id].publisher, url: SOURCES[id].url })),
  })),
  ...POWDERS.filter((p) => p.facts?.length).map((p) => ({
    title: p.name,
    path: `/powders/${p.slug}`,
    says: (p.facts ?? []).map((f) => `${f.when}: ${f.what} ${f.now}`).join("\n"),
    sources: (p.facts ?? []).map((f) => f.source),
  })),
];

/** One company and one page a day, in turn, so the free AI share is left for visitors. */
export function todaysWork(now: Date): { company: Company; page: Page } {
  const day = Math.floor(now.getTime() / 86_400_000);
  return { company: COMPANIES[day % COMPANIES.length]!, page: PAGES[day % PAGES.length]! };
}

export const companySays = (c: Company) =>
  `${c.name} (${c.known}). ${COMPANY_LABELS[c.status]}. ${c.now}`;

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  nbsp: " ",
  rsquo: "’",
  lsquo: "‘",
  ldquo: "“",
  rdquo: "”",
};

/** The words of a web page, one block of text per line. */
export function pageLines(html: string): string[] {
  return html
    .replace(/<(script|style|noscript|svg|nav|footer)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/?(p|div|li|ul|ol|h\d|tr|td|th|br|section|article|table|dt|dd)\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#(\d{1,6});/g, (_, n: string) => String.fromCodePoint(Math.min(+n, 0x10ffff)))
    .replace(/&([a-z]+);/gi, (all, name: string) => ENTITIES[name.toLowerCase()] ?? all)
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => l.length > 25);
}

const wordsOf = (text: string) => new Set(text.toLowerCase().match(/[a-z]{5,}|\d[\d,.]*\d/g) ?? []);

/** The lines closest to what our page says, in their own order, within a budget of characters. */
export function closestLines(lines: string[], says: string, budget: number): string[] {
  const ours = wordsOf(says);
  const ranked = lines
    .map((line, at) => ({
      line: line.slice(0, 700),
      at,
      score: [...wordsOf(line)].filter((w) => ours.has(w)).length,
    }))
    .filter((l) => l.score > 0)
    .sort((a, b) => b.score - a.score || a.at - b.at);
  let left = budget;
  return ranked
    .filter((l) => (left -= l.line.length) >= 0)
    .sort((a, b) => a.at - b.at)
    .map((l) => l.line);
}

/**
 * The AI may only point at line numbers, and the words come from the page itself, so it cannot make up a quote.
 * The idea is from the owner's investigation-assistant (server/lib/investigation-utils.js).
 */
export const numberLines = (lines: string[]) => lines.map((l, i) => `[${i + 1}] ${l}`).join("\n");

export type Doubt = { why: string; at: number; quote: string };

/** Reads the checker's answer. A doubt that points at no real line is dropped. */
export function parseDoubt(answer: string, lines: string[]): Doubt | null {
  if (/^\s*CONFLICT\s*:\s*(YES|NO)\b/im.exec(answer)?.[1]?.toUpperCase() !== "YES") return null;
  const at = Number(/^\s*LINE\s*:\s*\[?(\d+)/im.exec(answer)?.[1]);
  const quote = lines[at - 1];
  if (!quote) return null;
  return {
    at,
    quote,
    why: (/^\s*WHY\s*:\s*(.+)$/im.exec(answer)?.[1] ?? "No reason given.").slice(0, 400),
  };
}
