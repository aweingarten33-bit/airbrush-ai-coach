import { RECORD, type RecordEntry } from "@/content/record";
import { passage } from "@/lib/library";

/** One thing an answer can point at: a passage on this site or a clinical trial. */
export type Cite =
  | {
      key: string;
      kind: "page";
      title: string;
      section: string;
      path: string;
      hash: string;
      passage: string;
    }
  | { key: string; kind: "trial"; title: string; section: string; url: string; passage: string };

export type Trial = { id: string; title: string; phase: string; places: string };

const TAG = /\[([a-z0-9-]+#[a-z0-9-]+|(?:record|company|word|powder):[a-z0-9-]+|nct:NCT\d{8})\]/gi;
/** Anything shaped like a citation tag, valid or not, so a made-up one never reaches the reader. */
const ANY_TAG =
  /\s*\[(?:[a-z0-9-]+(?:#[a-z0-9-]*)?|(?:record|company|word|powder|nct):[^\]\s]*)\](?!\()/gi;

export const stripTags = (text: string) => text.replace(ANY_TAG, "");

export function resolveCite(
  key: string,
  trials: Trial[] = [],
  record: RecordEntry[] = RECORD,
): Cite | null {
  if (key.toLowerCase().startsWith("nct:")) {
    const id = key.slice(4).toUpperCase();
    const t = trials.find((x) => x.id === id);
    return t
      ? {
          key,
          kind: "trial",
          title: t.title,
          section: t.id,
          url: `https://clinicaltrials.gov/study/${t.id}`,
          passage: [t.phase, t.places].filter(Boolean).join(" · "),
        }
      : null;
  }
  const p = passage(key, record);
  return p
    ? {
        key,
        kind: "page",
        title: p.title,
        section: p.context,
        path: p.path,
        hash: p.hash,
        passage: p.text.length > 320 ? `${p.text.slice(0, 320).replace(/\s\S*$/, "")}…` : p.text,
      }
    : null;
}

/** Numbers the citations in an answer. Tags that match nothing real are removed, not shown. */
export function numberCites(
  text: string,
  trials: Trial[] = [],
  record: RecordEntry[] = RECORD,
): { text: string; cites: Cite[] } {
  const cites: Cite[] = [];
  const marked = text.replace(TAG, (_, raw: string) => {
    const key = raw.toLowerCase().startsWith("nct:")
      ? `nct:${raw.slice(4).toUpperCase()}`
      : raw.toLowerCase();
    let i = cites.findIndex((c) => c.key === key);
    if (i < 0) {
      const c = resolveCite(key, trials, record);
      if (!c) return "";
      i = cites.push(c) - 1;
    }
    return `[${i + 1}](#cite-${i + 1})`;
  });
  // "[1](#cite-1)" is protected by the (?!\() in ANY_TAG.
  return { text: marked.replace(ANY_TAG, "").replace(/ +([.,;])/g, "$1"), cites };
}
