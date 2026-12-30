/** What the visitor wrote on "Tell us what happened". It lives in their browser and is never sent unless they press Send. */
export const PAPERS = [
  {
    id: "pathology",
    ask: "The lab report from the biopsy (called a pathology report)",
    missing: "Ask the hospital's medical records office.",
  },
  {
    id: "letters",
    ask: "Letters or scan reports from the doctors",
    missing: "Ask the same office, or look on the hospital's patient website.",
  },
  {
    id: "container",
    ask: "An old powder container, or a photo of one",
    missing: "If one turns up, keep it as it is. Don't clean it or throw it away.",
  },
  {
    id: "photos",
    ask: "Receipts or old photos that show the powder",
    missing: "Ask family. Many people have none.",
  },
  {
    id: "jobs",
    ask: "A list of jobs, and about when",
    missing: "Write down what you remember.",
  },
  {
    id: "military",
    ask: "Military discharge paper (DD214), if they served",
    missing: "A family member or a veterans' office may be able to help.",
  },
  {
    id: "death",
    ask: "The death certificate",
    missing: "Ask the funeral home, or the county or state records office.",
  },
] as const;

export const HAVE = { have: "Have it", get: "Can get it", unsure: "Not sure" } as const;
export type Have = keyof typeof HAVE;

export const WHO = ["Me", "Someone I care for", "Someone who has died"] as const;
export const DIAGNOSED = ["Yes", "No", "Waiting for results", "Not sure"] as const;
export const YES_NO = ["Yes", "No", "Not sure"] as const;

export type Story = {
  who: string;
  diagnosed: string;
  /** About when they were told, and about when they died. Both decide deadlines. */
  told: string;
  died: string;
  powders: string;
  contact: string;
  other: string;
  people: string;
  papers: Partial<Record<string, Have>>;
};

export const EMPTY_STORY: Story = {
  who: "",
  diagnosed: "",
  told: "",
  died: "",
  powders: "",
  contact: "",
  other: "",
  people: "",
  papers: {},
};
export const HISTORY_KEY = "talcandmeso-story";

/** Papers worth asking this person about. */
export const papersFor = (h: Story) =>
  PAPERS.filter((p) => p.id !== "death" || h.who === "Someone who has died");

export function parseHistory(raw: string | null): Story {
  if (!raw) return EMPTY_STORY;
  try {
    const v = JSON.parse(raw) as Partial<Story>;
    const s = (x: unknown) => (typeof x === "string" ? x : "");
    const papers: Story["papers"] = {};
    for (const { id } of PAPERS) {
      const have = v.papers?.[id];
      if (have && have in HAVE) papers[id] = have;
    }
    return {
      who: s(v.who),
      diagnosed: s(v.diagnosed),
      told: s(v.told),
      died: s(v.died),
      powders: s(v.powders),
      contact: s(v.contact),
      other: s(v.other),
      people: s(v.people),
      papers,
    };
  } catch {
    return EMPTY_STORY;
  }
}

/** Every answer as a heading and its text, in the order asked. Skipped questions are left out. */
export function storyParts(h: Story): { title: string; text: string }[] {
  const papers = papersFor(h);
  const listed = (have: Have) => papers.filter((p) => h.papers[p.id] === have).map((p) => p.ask);
  return [
    { title: "Who this is about", text: h.who },
    {
      title: "Has a doctor said it is mesothelioma?",
      text: [
        h.diagnosed,
        h.told.trim() && `Told about: ${h.told.trim()}`,
        h.died.trim() && `Died about: ${h.died.trim()}`,
      ]
        .filter(Boolean)
        .join("\n"),
    },
    { title: "Powders used, and about when", text: h.powders.trim() },
    {
      title: "Any other contact with asbestos",
      text: [h.contact, h.other.trim()].filter(Boolean).join("\n"),
    },
    { title: "Who else remembers", text: h.people.trim() },
    { title: "Papers I have", text: listed("have").join("\n") },
    { title: "Papers I can get", text: listed("get").join("\n") },
  ].filter((p) => p.text);
}

export const hasHistory = (h: Story) => storyParts(h).length > 0;

/** Plain text for printing, saving or, if the visitor chooses, sending. */
export const historyText = (h: Story) =>
  storyParts(h)
    .map((p) => `${p.title}\n${p.text}`)
    .join("\n\n");
