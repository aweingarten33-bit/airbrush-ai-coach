import type { HostLine } from "@/lib/studio";
import { GUIDES, type Guide } from "@/content/guides";
import type { SourceId } from "@/content/sources";

export type DialogueLine = {
  speaker: HostLine["speaker"];
  text: string;
  seconds: number;
};

export type PodcastEpisode = {
  id: string;
  title: string;
  date: string;
  durationLabel: string;
  durationSec: number;
  image: string;
  summary: string;
  notes: string[];
  relatedSlugs: string[];
  transcript: DialogueLine[];
};

export const PODCAST_EPISODES: PodcastEpisode[] = [
  {
    id: "talc-asbestos-link",
    title: "How Asbestos Ends Up in Talcum Powder",
    date: "14 DEC 2026",
    durationLabel: "02:10",
    durationSec: 130,
    image: GUIDES.talc.image,
    summary:
      "Maya, David and Rose unpack the geology of talc mines, and why talc without asbestos is different from contaminated talc.",
    notes: [
      "Talc and asbestos can form side by side in the same underground rock deposits.",
      "The American Cancer Society separates talc that contains asbestos from talc that does not. The evidence on asbestos-free talc is less clear.",
      "Some studies of patients link years of powder use to this cancer. How often it happens is disputed.",
    ],
    relatedSlugs: ["talc-and-mesothelioma", "the-evidence"],
    transcript: [
      {
        speaker: "Maya",
        text: "Welcome to TalcAndMeso Audio. Today we are starting with the question almost every family asks first: how does asbestos end up inside a bottle of everyday baby powder?",
        seconds: 22,
      },
      {
        speaker: "David",
        text: "It comes down to geology. Talc is a soft mineral, and in some mines it sits right next to tremolite and anthophyllite asbestos. When the talc is mined and milled, microscopic fibers can travel right along with it.",
        seconds: 28,
      },
      {
        speaker: "Maya",
        text: "And that is why medical groups like the American Cancer Society are so careful with their wording. They separate talc that contains asbestos from talc that doesn't. For talc without asbestos, they say the evidence is less clear.",
        seconds: 26,
      },
      {
        speaker: "David",
        text: "Right. Those fibers are invisible and odorless. Most people who breathe in some asbestos never get mesothelioma. When it does appear, it is usually twenty to fifty years later.",
        seconds: 27,
      },
      {
        speaker: "Rose",
        text: "If your family is trying to trace old powder use, you do not need receipts from decades ago. Start with what people remember: the brands, the years, and who used them.",
        seconds: 27,
      },
    ],
  },
  {
    id: "ovarian-vs-meso",
    title: "Why Ovarian Settlement News Is Separate From Mesothelioma",
    date: "19 DEC 2026",
    durationLabel: "02:05",
    durationSec: 125,
    image: GUIDES.lawsuits.image,
    summary:
      "Clearing up the biggest point of confusion in 2026 talc headlines: how the federal ovarian docket differs from mesothelioma lawsuits.",
    notes: [
      "Johnson & Johnson's July 27, 2026 proposed resolution addresses ovarian cancer talc litigation only.",
      "Mesothelioma claims are handled separately, and many large verdicts have since been cut by judges.",
      "Filing deadlines vary by state. In some, a family's own deadline can start before their loved one dies.",
    ],
    relatedSlugs: ["lawsuits", "legal-rights"],
    transcript: [
      {
        speaker: "David",
        text: "A lot of families see headlines about a massive talc settlement and assume their mesothelioma case is automatically rolled into it. That is actually not how the courts handle it.",
        seconds: 26,
      },
      {
        speaker: "Rose",
        text: "So let me check I have this right. Johnson and Johnson's July 2026 proposal is only for ovarian cancer claims. Mesothelioma claims sit on a separate track.",
        seconds: 24,
      },
      {
        speaker: "David",
        text: "The main known cause of mesothelioma is asbestos, so those cases turn on different medical evidence, and they are often heard in state courts across the country.",
        seconds: 27,
      },
      {
        speaker: "Maya",
        text: "And remember, a jury award you read about never tells you what another case will receive. Many are cut afterwards.",
        seconds: 25,
      },
      {
        speaker: "David",
        text: "If you have mesothelioma, that settlement does not cover you, and it does not end your right to ask about a claim. Deadlines still apply, and they differ by state, so it helps to ask early.",
        seconds: 23,
      },
    ],
  },
  {
    id: "pleural-vs-peritoneal",
    title: "Pleural & Peritoneal Mesothelioma Explained Plainly",
    date: "22 DEC 2026",
    durationLabel: "01:55",
    durationSec: 115,
    image: GUIDES.pleural.image,
    summary:
      "What the pathology report is telling you, why a second opinion from a mesothelioma specialist matters, and which questions to ask.",
    notes: [
      "Pleural mesothelioma affects the lining of the lungs; peritoneal affects the lining of the abdomen.",
      "Cell type (epithelioid, sarcomatoid, or biphasic) shapes treatment choices.",
      "Many cancer centers offer clinical trials and immunotherapy. Fewer have surgeons who treat mesothelioma often, so ask.",
    ],
    relatedSlugs: ["pleural-mesothelioma", "peritoneal-mesothelioma", "symptoms-and-diagnosis"],
    transcript: [
      {
        speaker: "Maya",
        text: "When a pathology report comes back with the word mesothelioma, the first page is full of unfamiliar terms: pleural, peritoneal, epithelioid.",
        seconds: 23,
      },
      {
        speaker: "David",
        text: "Simply put, the location tells you which lining is affected. Pleural means around the lungs. Peritoneal means around the abdomen. And the cell type helps specialists choose surgery, chemotherapy, or immunotherapy.",
        seconds: 29,
      },
      {
        speaker: "Rose",
        text: "Only about three thousand Americans are diagnosed each year, so many cancer doctors rarely see it. A second opinion at a center that treats it often is worth asking for.",
        seconds: 28,
      },
      {
        speaker: "David",
        text: "There are three cell types. Epithelioid is the most common. The others are sarcomatoid, and biphasic, which is a mix. Ask which one is in your report. And if costs feel overwhelming, our Family Support and Free Resources guides point you to free, trustworthy places to start.",
        seconds: 35,
      },
    ],
  },
  {
    id: "building-exposure-timeline",
    title: "What Families Actually Need to Start a Claim",
    date: "27 DEC 2026",
    durationLabel: "01:50",
    durationSec: 110,
    image: GUIDES.evidence.image,
    summary:
      "Few people have old receipts or bottles. Here is what helps, and what still has to be proved.",
    notes: [
      "A confirmed pathology report is the single most helpful medical document.",
      "Family memories of brands, routines, and years of use are commonly used as evidence.",
      "Memory is not enough alone. Experts usually have to show that the powder held asbestos and that you breathed in enough of it.",
    ],
    relatedSlugs: ["the-evidence", "family-support"],
    transcript: [
      {
        speaker: "David",
        text: "People often think it is too late because they threw away their old baby powder bottles thirty years ago. Few people have receipts from the 1970s or 1980s. But deadlines can be short, so it helps to ask early.",
        seconds: 26,
      },
      {
        speaker: "Maya",
        text: "What helps most is your diagnosis record and a simple conversation about daily routines. Which brands sat on the bathroom shelf, who else in the home used them, and roughly which decades.",
        seconds: 29,
      },
      {
        speaker: "David",
        text: "There are historical testing records and mine sourcing documents to compare your memories with. Memory is not enough alone. Experts usually have to show that the powder held asbestos, and that you breathed in enough of it.",
        seconds: 28,
      },
      {
        speaker: "Rose",
        text: "So start with a pencil and a piece of paper. You decide what to do with it, and when.",
        seconds: 27,
      },
    ],
  },
];

export function guideMapBySlug(list: Guide[]): Record<string, Guide> {
  return Object.fromEntries(list.map((g) => [g.slug, g]));
}
