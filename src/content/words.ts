/** Hard words in plain English. Each one is explained at more length in the guide it points to. */
export type Word = {
  id: string;
  word: string;
  /** How the word shows up in a guide. Matched without regard to case, first mention only. */
  match: RegExp;
  means: string;
  slug: string;
  hash: string;
};

export const WORDS: Word[] = [
  {
    id: "pathology-report",
    word: "Pathology report",
    match: /\bpathology report\b/i,
    means: "The lab's written report on your tissue. It names the cancer and the cell type.",
    slug: "symptoms-and-diagnosis",
    hash: "just-told",
  },
  {
    id: "anthophyllite",
    word: "Anthophyllite",
    match: /\banthophyllite\b/i,
    means:
      "A mineral that can be found next to talc in the ground. Its fiber form is a kind of asbestos.",
    slug: "talc-and-mesothelioma",
    hash: "what-is-talc",
  },
  {
    id: "asbestos",
    word: "Asbestos",
    match: /\basbestos\b/i,
    means:
      "Natural minerals that split into fine fibers. Breathing them in can cause mesothelioma, often decades later.",
    slug: "talc-and-mesothelioma",
    hash: "what-is-talc",
  },
  {
    id: "bap1",
    word: "BAP1",
    match: /\bBAP1\b/,
    means:
      "A gene. Some people are born with a change in it that raises their risk of mesothelioma.",
    slug: "never-worked-with-asbestos",
    hash: "genes",
  },
  {
    id: "biopsy",
    word: "Biopsy",
    match: /\bbiopsy\b/i,
    means: "Taking a small piece of tissue so it can be looked at under a microscope.",
    slug: "symptoms-and-diagnosis",
    hash: "tests",
  },
  {
    id: "biphasic",
    word: "Biphasic",
    match: /\bbiphasic\b/i,
    means: "A cell type that is a mix of the other two, epithelioid and sarcomatoid.",
    slug: "treatment",
    hash: "type-and-stage",
  },
  {
    id: "chemotherapy",
    word: "Chemotherapy",
    match: /\bchemotherapy\b/i,
    means: "Medicine that kills cancer cells or stops them from growing.",
    slug: "treatment",
    hash: "options",
  },
  {
    id: "clinical-trial",
    word: "Clinical trial",
    match: /\bclinical trials?\b/i,
    means: "A study in which people try a newer treatment, with rules to protect them.",
    slug: "treatment",
    hash: "options",
  },
  {
    id: "contingency-fee",
    word: "Contingency fee",
    match: /\bcontingency fee\b/i,
    means:
      "The lawyer is paid a share of the money if you win, and no fee if you don't. Ask who pays the other costs.",
    slug: "legal-rights",
    hash: "cost",
  },
  {
    id: "epithelioid",
    word: "Epithelioid",
    match: /\bepithelioid\b/i,
    means: "The most common mesothelioma cell type. It often has a better outlook than the others.",
    slug: "treatment",
    hash: "type-and-stage",
  },
  {
    id: "hipec",
    word: "HIPEC",
    match: /\bHIPEC\b/,
    means: "Heated chemotherapy placed in the belly right after surgery there.",
    slug: "peritoneal-mesothelioma",
    hash: "care",
  },
  {
    id: "immunotherapy",
    word: "Immunotherapy",
    match: /\bimmunotherapy\b/i,
    means: "Medicine that helps your own immune system fight the cancer.",
    slug: "treatment",
    hash: "options",
  },
  {
    id: "mdl",
    word: "MDL",
    match: /\bMDL\b/,
    means:
      "Many similar lawsuits handled by one federal judge before trial. Each person still has their own case.",
    slug: "lawsuits",
    hash: "federal-court",
  },
  {
    id: "palliative-care",
    word: "Palliative care",
    match: /\bpalliative care\b/i,
    means:
      "Care that eases pain, breathlessness and stress, at any stage. It is not the same as giving up treatment.",
    slug: "treatment",
    hash: "comfort",
  },
  {
    id: "peritoneum",
    word: "Peritoneum",
    match: /\bperitoneum\b/i,
    means: "The thin lining of the belly.",
    slug: "peritoneal-mesothelioma",
    hash: "what",
  },
  {
    id: "pleura",
    word: "Pleura",
    match: /\bpleura\b/i,
    means: "The thin lining around the lungs.",
    slug: "pleural-mesothelioma",
    hash: "what",
  },
  {
    id: "sarcomatoid",
    word: "Sarcomatoid",
    match: /\bsarcomatoid\b/i,
    means: "A less common mesothelioma cell type. It is often harder to treat.",
    slug: "treatment",
    hash: "type-and-stage",
  },
  {
    id: "stage",
    word: "Stage",
    match: /\bstaged?\b/i,
    means:
      "How far a cancer has spread. Chest mesothelioma runs from 1 to 4, and a higher number means it has spread more.",
    slug: "treatment",
    hash: "type-and-stage",
  },
  {
    id: "tremolite",
    word: "Tremolite",
    match: /\btremolite\b/i,
    means:
      "A mineral that can be found next to talc in the ground. Its fiber form is a kind of asbestos.",
    slug: "talc-and-mesothelioma",
    hash: "what-is-talc",
  },
  {
    id: "trust",
    word: "Trust",
    match: /\ba trust\b/i,
    means: "A fund set up when a company goes bankrupt, to pay people it may have harmed.",
    slug: "legal-rights",
    hash: "which-company",
  },
  {
    id: "verdict",
    word: "Verdict",
    match: /\bverdicts?\b/i,
    means: "What a jury decides. A judge or a higher court can change it later.",
    slug: "lawsuits",
    hash: "verdicts",
  },
  {
    id: "wrongful-death",
    word: "Wrongful death claim",
    match: /\bwrongful death claim\b/i,
    means: "A claim a family can bring after someone dies.",
    slug: "legal-rights",
    hash: "who",
  },
];

/** Which paragraph holds the first mention of each word, so a word is explained once per page. */
export function firstMentions(paragraphs: string[]): Map<string, Word[]> {
  const out = new Map<string, Word[]>();
  for (const w of WORDS) {
    const p = paragraphs.find((x) => w.match.test(x));
    if (p) out.set(p, [...(out.get(p) ?? []), w]);
  }
  return out;
}

/** The paragraph cut into plain text and explained words, in reading order. */
export function cutAtWords(text: string, words: Word[]): (string | { text: string; word: Word })[] {
  const found = words
    .map((word) => ({ word, m: word.match.exec(text) }))
    .flatMap(({ word, m }) => (m ? [{ word, at: m.index, text: m[0] }] : []))
    .sort((a, b) => a.at - b.at);
  const parts: (string | { text: string; word: Word })[] = [];
  let end = 0;
  for (const f of found) {
    if (f.at < end) continue;
    parts.push(text.slice(end, f.at), { text: f.text, word: f.word });
    end = f.at + f.text.length;
  }
  return [...parts, text.slice(end)].filter((x) => x !== "");
}
