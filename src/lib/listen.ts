import { COMPANIES, COMPANY_LABELS } from "@/content/companies";
import { GUIDE_LIST } from "@/content/guides";
import { STATUS_LABELS, type RecordEntry } from "@/content/record";
import { NAV, REFERENCE } from "@/content/reference";
import { PODCAST_EPISODES } from "@/content/studio";
import { stripTags } from "@/lib/cite";
import { searchLibrary } from "@/lib/library";
import { HOSTS, type HostLine } from "@/lib/studio";

/** Anything on the site the hosts can talk through. */
export type ListenSource =
  | { kind: "episode"; id: string }
  | { kind: "guide"; slug: string }
  | { kind: "record" }
  | { kind: "entry"; id: string }
  | { kind: "companies" }
  | { kind: "about" }
  | { kind: "topic"; topic: string }
  | { kind: "text"; text: string };

export type Track = { title: string; source: ListenSource };

export const trackKey = ({ source: s }: Track) =>
  [
    s.kind,
    "id" in s
      ? s.id
      : "slug" in s
        ? s.slug
        : "topic" in s
          ? s.topic
          : "text" in s
            ? s.text.slice(0, 80)
            : "",
  ].join(":");

export const guideTrack = (slug: string): Track => ({
  title: GUIDE_LIST.find((g) => g.slug === slug)?.title ?? slug,
  source: { kind: "guide", slug },
});
export const RECORD_TRACK: Track = { title: "The Talc Record", source: { kind: "record" } };
export const COMPANIES_TRACK: Track = {
  title: "Which company made it?",
  source: { kind: "companies" },
};
export const ABOUT_TRACK: Track = {
  title: "About us and how we're funded",
  source: { kind: "about" },
};
export const EPISODE_TRACKS: Track[] = PODCAST_EPISODES.map((e) => ({
  title: e.title,
  source: { kind: "episode", id: e.id },
}));

/** The whole site, back to back, in the order of the menu. */
export const SITE_TRACKS: Track[] = [
  ...[...new Set([...NAV.flatMap((t) => t.slugs), ...GUIDE_LIST.map((g) => g.slug)])].map(
    guideTrack,
  ),
  RECORD_TRACK,
  COMPANIES_TRACK,
  ABOUT_TRACK,
];

const entryText = (r: RecordEntry) =>
  `${r.title}. ${r.shown}. ${r.disease === "both" ? "Mesothelioma and ovarian cancer" : r.disease === "ovarian" ? "Ovarian cancer" : "Mesothelioma"}. ${r.headline}. ${STATUS_LABELS[r.status]}. ${r.now}`;

/** The words on the page, which are the only facts the hosts may use. Empty when there is nothing to talk about. */
export function sourceText(s: ListenSource, record: RecordEntry[]): string {
  switch (s.kind) {
    case "episode":
      return (
        PODCAST_EPISODES.find((e) => e.id === s.id)
          ?.transcript.map((l) => l.text)
          .join("\n\n") ?? ""
      );
    case "guide": {
      const g = GUIDE_LIST.find((x) => x.slug === s.slug);
      if (!g) return "";
      return [
        g.dek,
        ...g.sections.flatMap((x) => [...x.paragraphs, ...(x.bullets ?? [])]),
        ...(REFERENCE[g.slug]?.faqs.map((f) => `${f.q} ${f.a}`) ?? []),
      ].join("\n\n");
    }
    case "record":
      return record.map(entryText).join("\n\n");
    case "entry": {
      const r = record.find((x) => x.id === s.id);
      return r ? entryText(r) : "";
    }
    case "companies":
      return COMPANIES.map(
        (c) => `${c.name}. ${c.known}. ${COMPANY_LABELS[c.status]}. ${c.now}`,
      ).join("\n\n");
    case "about":
      return [
        "A law firm pays for this site. If you send your story here, it goes to that firm. The name is at the bottom of every page and on the form.",
        "You are free to choose any lawyer, or none. Everything here is free whether or not you contact anyone.",
        "The chat, the reports and these voices are AI. They can be wrong, so written answers show their sources.",
        "What you write on the Tell us what happened page stays on your device unless you choose to send it.",
      ].join("\n\n");
    case "topic":
      return searchLibrary(s.topic, 12, record)
        .map((p) => `${p.title}. ${p.text}`)
        .join("\n\n");
    case "text":
      return s.text;
  }
}

/** Written text turned into something that can be said aloud. */
export const speakable = (text: string) =>
  stripTags(text)
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s*(?:#{1,6}|[-*]|\d+\.)\s+/gm, "")
    .replace(/[*_`]/g, "")
    .trim();

/** The voice model stumbles on long passages, so lines are cut at sentence ends. */
export function chunk(text: string, maxWords = 45): string[] {
  const out: string[] = [];
  let line = "";
  // A full stop only ends a sentence when a capital or a digit follows, so "U.S. Supreme" and "$5.5" mostly survive.
  for (const sentence of text.split(/(?<=[a-z0-9)"”%][.!?])\s+(?=[A-Z0-9“"$])/)) {
    if (line && `${line} ${sentence}`.split(/\s+/).length > maxWords) {
      out.push(line);
      line = sentence;
    } else line = line ? `${line} ${sentence}` : sentence;
  }
  return line ? [...out, line] : out;
}

/** With no AI to write a conversation, the hosts simply read the page, taking turns. */
export function readAloud(text: string): HostLine[] {
  return speakable(text)
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .flatMap((p, i) =>
      chunk(p).map((t): HostLine => ({ speaker: HOSTS[i % HOSTS.length] ?? "Maya", text: t })),
    );
}

export const pageFor = (s: ListenSource): { to: string; label: string } | null =>
  s.kind === "guide"
    ? { to: `/${s.slug}`, label: "Read this guide" }
    : s.kind === "record"
      ? { to: "/record", label: "Open the Talc Record" }
      : s.kind === "entry"
        ? { to: `/record#${s.id}`, label: "See it in the Talc Record" }
        : s.kind === "about"
          ? { to: "/about", label: "Read this page" }
          : null;
