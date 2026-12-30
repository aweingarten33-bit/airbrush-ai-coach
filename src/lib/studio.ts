import { stripTags, type Trial } from "@/lib/cite";

// Shapes and parsing shared by the podcast player and the server function that answers listeners.
export const HOSTS = ["Maya", "David", "Rose"] as const;
/** Each host has a Kokoro voice of their own, the same in recordings and live. A new host needs a new voice here. */
export const HOST_VOICES = { Maya: "af_heart", David: "am_michael", Rose: "bf_emma" } as const;
export type HostLine = { speaker: (typeof HOSTS)[number]; text: string };
/** The hosts' answer arrives line by line, so they can start talking before it is finished. */
export type HostsEvent = { type: "line"; line: HostLine } | { type: "error"; error: string };

/** Reads one "MAYA: ..." line. Anything else the AI writes is dropped. */
export function parseHostLine(raw: string): HostLine | null {
  const m = /^\s*\**(maya|david|rose)\**\s*:\**\s*(.+)$/i.exec(raw);
  const spoken = stripTags(m?.[2] ?? "")
    .replace(/\*\*/g, "")
    .trim();
  const speaker = HOSTS.find((h) => h.toLowerCase() === m?.[1]?.toLowerCase());
  return speaker && spoken ? { speaker, text: spoken } : null;
}

/** A podcast script arrives line by line, so the hosts can start before it is finished. */
export type ScriptEvent = { type: "line"; line: HostLine } | { type: "done" } | { type: "error" };

/** A spoken question must be a real take: under 1 KB is an empty recording, over 4 MB is too long to send. */
export function recordingProblem(bytes: number): string | null {
  if (bytes < 1024) return "We did not catch that. Tap the microphone and try again.";
  if (bytes > 4 * 1024 * 1024) return "That was a little long. Please ask in under 30 seconds.";
  return null;
}

export type ReportFormat = "briefing" | "faq" | "timeline" | "family" | "custom";

export const REPORT_FORMATS: { id: ReportFormat; label: string; blurb: string; ask: string }[] = [
  {
    id: "briefing",
    label: "Briefing",
    blurb: "The whole picture on one page",
    ask: "Write a one-page briefing: a two-sentence summary, then 4 short sections with ## headings.",
  },
  {
    id: "faq",
    label: "Questions & answers",
    blurb: "What most people ask first",
    ask: "Write 6 questions people ask most, each as a ## heading followed by a two or three sentence answer.",
  },
  {
    id: "timeline",
    label: "Timeline",
    blurb: "What happened, and when",
    ask: "Write a timeline in date order, newest last. One bullet per event, starting with the date in bold.",
  },
  {
    id: "family",
    label: "For the family",
    blurb: "Something to send to a relative",
    ask: "Write a gentle one-page explanation for a relative who has just heard the news: what it is, what happens next, how they can help. Use ## headings.",
  },
];

/** What the research assistant sends while it works, so the reader can watch each step. */
export type ResearchEvent =
  | { type: "step"; label: string; detail: string }
  | { type: "report"; text: string; trials: Trial[] }
  | { type: "error"; error: string };

export type Plan = { searches: string[]; trials: { condition: string; place: string } | null };

/** Reads the assistant's plan: "SEARCH: ..." and "TRIALS: condition | place" lines. Anything else is ignored. */
export function parsePlan(text: string): Plan {
  const plan: Plan = { searches: [], trials: null };
  for (const raw of text.split("\n")) {
    const search = /^\s*SEARCH\s*:\s*(.+)$/i.exec(raw)?.[1];
    const trials = /^\s*TRIALS\s*:\s*(.+)$/i.exec(raw)?.[1];
    if (search && plan.searches.length < 3) plan.searches.push(search.trim().slice(0, 120));
    else if (trials && !plan.trials) {
      const [condition = "", place = ""] = trials.split("|").map((x) => x.trim().slice(0, 80));
      plan.trials = {
        condition: /mesothelioma/i.test(condition) ? condition : "mesothelioma",
        place: /^(none|any|-)?$/i.test(place) ? "" : place,
      };
    }
  }
  return plan;
}

type StudyJson = {
  protocolSection?: {
    identificationModule?: { nctId?: string; briefTitle?: string };
    designModule?: { phases?: string[] };
    contactsLocationsModule?: { locations?: { city?: string; state?: string }[] };
  };
};

/** Turns a ClinicalTrials.gov reply into short trial cards, nearest matching places first. */
export function parseTrials(json: unknown, place = ""): Trial[] {
  const studies = (json as { studies?: StudyJson[] } | null)?.studies;
  if (!Array.isArray(studies)) return [];
  const near = place.toLowerCase();
  return studies.flatMap((s) => {
    const p = s.protocolSection;
    const id = p?.identificationModule?.nctId;
    if (!id || !/^NCT\d{8}$/.test(id)) return [];
    const all = [
      ...new Set(
        (p?.contactsLocationsModule?.locations ?? [])
          .map((l) => [l.city, l.state].filter(Boolean).join(", "))
          .filter(Boolean),
      ),
    ];
    const hits = near ? all.filter((x) => x.toLowerCase().includes(near)) : [];
    return [
      {
        id,
        title: p?.identificationModule?.briefTitle ?? id,
        phase: (p?.designModule?.phases ?? []).join(", ").replace(/PHASE/g, "Phase "),
        places: (hits.length ? hits : all).slice(0, 4).join("; "),
      },
    ];
  });
}
