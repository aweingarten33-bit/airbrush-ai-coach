import type { TopicId } from "./guides";

export type Reference = {
  facts: { label: string; value: string }[];
  keyPoints: string[];
  faqs: { q: string; a: string }[];
};

/** The menu: what a visitor browses by. Keep it to what each page alone can give. */
export const NAV: {
  topic: TopicId;
  label: string;
  slugs: string[];
  extra?: { to: "/companies" | "/record" | "/words"; label: string }[];
}[] = [
  {
    topic: "health",
    label: "Mesothelioma",
    slugs: [
      "symptoms-and-diagnosis",
      "pleural-mesothelioma",
      "peritoneal-mesothelioma",
      "treatment",
    ],
    extra: [{ to: "/words", label: "Plain words" }],
  },
  {
    topic: "talc",
    label: "Talc",
    slugs: ["talc-and-mesothelioma", "never-worked-with-asbestos", "the-evidence"],
  },
  {
    topic: "legal",
    label: "Legal help",
    slugs: ["legal-rights", "lawsuits"],
    extra: [
      { to: "/companies", label: "Which company made it?" },
      { to: "/record", label: "Big verdicts, and what happened next" },
    ],
  },
  { topic: "family", label: "For families", slugs: ["family-support", "free-resources"] },
];

/** Only these pages show the "Tell us what happened" button. Medical and family pages end with a quiet link. */
const STORY_BUTTON = new Set(["/", "/legal-rights", "/lawsuits", "/companies", "/record"]);
export const hasStoryButton = (path: string) =>
  STORY_BUTTON.has(path) || path.startsWith("/powders/");

/** Every page in menu order, so each one can point to the next. */
export function nextPage(path: string): { path: string; label?: string } {
  const all = NAV.flatMap((t) => [
    ...t.slugs.map((slug) => ({ path: `/${slug}` })),
    ...(t.extra ?? []).map((x) => ({ path: x.to, label: x.label })),
  ]);
  const at = all.findIndex((p) => p.path === path);
  return all[at + 1] ?? { path: "/podcast", label: "Listen to any page" };
}

/** Quick facts, key points and common questions. Each restates its guide or a source cited in the Talc Record. */
export const REFERENCE: Record<string, Reference> = {
  "talc-and-mesothelioma": {
    facts: [
      { label: "What talc is", value: "A soft mineral mined from the earth" },
      { label: "The concern", value: "Asbestos mixed in with the talc" },
      { label: "Found in", value: "Baby, body and dusting powders, cosmetics" },
      { label: "If illness comes", value: "Usually 20 to 50 years later" },
    ],
    keyPoints: [
      "Talc and asbestos can form side by side, so mined talc can carry asbestos fibers.",
      "Doctors agree asbestos causes mesothelioma. Researchers still dispute how often asbestos in cosmetic talc has done so.",
      "You cannot see or smell asbestos in a powder. Only a laboratory can find it.",
    ],
    faqs: [
      {
        q: "Does all talcum powder contain asbestos?",
        a: "No. Some talc is contaminated with asbestos and some is not. Only laboratory testing can tell them apart.",
      },
      {
        q: "Can talc cause mesothelioma?",
        a: "Asbestos is the main known cause of mesothelioma. Talc that carries asbestos fibers can expose the person who breathes it in. How often that has happened with cosmetic talc is still argued over.",
      },
      {
        q: "I feel well. Should I be tested?",
        a: "If you feel well, there is no recommended screening test for this cancer. If you have a cough, chest or belly pain, or trouble breathing that does not go away, see your doctor and mention the talc.",
      },
      {
        q: "I used powder decades ago. Does that matter?",
        a: "It is worth telling your doctor, but it does not mean you will become ill. Mesothelioma is rare, and most people who breathe in some asbestos never get it. When it does appear, it is usually 20 to 50 years later.",
      },
    ],
  },
  "never-worked-with-asbestos": {
    facts: [
      { label: "Need an asbestos job?", value: "No" },
      { label: "If illness comes", value: "Usually 20 to 50 years later" },
      { label: "Cause not found", value: "Happens to some people" },
      { label: "Worth asking for", value: "Genetic testing" },
    ],
    keyPoints: [
      "Living with someone who worked around asbestos raises the risk.",
      "Some people have no known exposure at all.",
      "Everyone with mesothelioma should be offered genetic testing.",
    ],
    faqs: [
      {
        q: "Did smoking cause it?",
        a: "The evidence says no. Smoking causes lung cancer, but it does not appear to raise the risk of mesothelioma.",
      },
      {
        q: "Should my family be tested?",
        a: "Ask your care team. If you have an inherited gene change, it can matter to children, brothers and sisters. A genetic counselor can explain what a result would mean for them.",
      },
    ],
  },
  "the-evidence": {
    facts: [
      { label: "Talc with asbestos", value: "Causes cancer in people" },
      {
        label: "Talc itself",
        value: "Probably causes cancer (WHO cancer agency, 2024)",
      },
      {
        label: "FDA testing",
        value: "Asbestos in 9 of 52 products in 2019. None in 2021, 2022 or 2023",
      },
      { label: "A verdict", value: "Decides one person's case" },
    ],
    keyPoints: [
      "Health agencies, product tests and juries answer different questions.",
      "A test result only describes the samples that were tested.",
      "Large awards are often cut later. The Talc Record shows where each one stands.",
    ],
    faqs: [
      {
        q: "Is the science settled?",
        a: "On asbestos, yes: it causes mesothelioma. On cosmetic talc and mesothelioma, no. Studies of patients support a link in some people. Small studies of cosmetic talc miners found no more cases than expected, while a study of New York industrial talc workers did, and that finding is disputed.",
      },
      {
        q: "Does a big verdict prove talc caused cancer?",
        a: "It means a jury was persuaded by the evidence in that one case. Judges and appeals courts often change the award.",
      },
    ],
  },
  "symptoms-and-diagnosis": {
    facts: [
      { label: "Chest signs", value: "Breathlessness, chest pain, lasting cough" },
      { label: "Belly signs", value: "Pain, swelling, appetite changes" },
      { label: "First tests", value: "X-ray or CT scan" },
      { label: "Confirmed by", value: "Usually a biopsy" },
    ],
    keyPoints: [
      "Early symptoms look like more common illnesses.",
      "A biopsy is usually needed to be sure. A clear fluid test does not rule it out.",
      "Asking for a second opinion from a specialist center is normal.",
    ],
    faqs: [
      {
        q: "Do these symptoms mean I have mesothelioma?",
        a: "Not by themselves. They have many more common causes. They are a reason to see a doctor soon and to mention any talc or asbestos exposure.",
      },
      {
        q: "What should I tell my doctor about talc?",
        a: "Brand names, how often you used them and for how many years, plus any work or home exposure to asbestos.",
      },
    ],
  },
  "pleural-mesothelioma": {
    facts: [
      { label: "Where", value: "The lining around the lungs" },
      { label: "How common", value: "About 8 in 10 US cases" },
      { label: "Average age at diagnosis", value: "About 70" },
      { label: "Confirmed by", value: "Usually a biopsy of the lining" },
    ],
    keyPoints: [
      "It starts in the pleura, not in the lung itself.",
      "Fluid around the lung is often what first sends someone to a doctor.",
      "Immunotherapy is now one of the first treatments doctors consider.",
    ],
    faqs: [
      {
        q: "Is pleural mesothelioma lung cancer?",
        a: "No. It begins in the thin lining around the lungs, not in the lung tissue.",
      },
    ],
  },
  "peritoneal-mesothelioma": {
    facts: [
      { label: "Where", value: "The lining of the abdomen" },
      {
        label: "How common",
        value: "About 1 in 10 US cases (1 in 5 among women who have mesothelioma)",
      },
      { label: "Typical age", value: "Often younger than with the chest form" },
      { label: "Main treatment", value: "For some, surgery with heated chemotherapy (HIPEC)" },
    ],
    keyPoints: [
      "Its signs are vague, so diagnosis can take time.",
      "Treatment can differ from the pleural form.",
      "Many families look for a center with experience in it.",
    ],
    faqs: [
      {
        q: "Is it treated the same way as pleural mesothelioma?",
        a: "No. For some people the main treatment is surgery followed by heated chemotherapy in the belly, called HIPEC. Few hospitals do it often, so experience matters.",
      },
    ],
  },
  treatment: {
    facts: [
      { label: "Main options", value: "Immunotherapy, chemotherapy, surgery, radiation" },
      { label: "Ask first", value: "Which cell type, and what stage?" },
      { label: "Comfort care", value: "Helps at any stage" },
      { label: "Newer options", value: "Clinical trials" },
    ],
    keyPoints: [
      "Plans often combine more than one treatment.",
      "Most people with the chest form start with drug treatment. Surgery is kept for a small, carefully chosen group.",
      "Palliative care works alongside treatment, not instead of it.",
    ],
    faqs: [
      {
        q: "How do I find a clinical trial?",
        a: "This page lists trials that are recruiting, from ClinicalTrials.gov. Ask your doctor whether one fits you.",
      },
      {
        q: "Is surgery still recommended?",
        a: "For the chest form, not routinely. In a large 2024 trial, people who had surgery plus chemotherapy did not live as long as people who had chemotherapy alone. The 2025 guideline still allows it for a small, carefully chosen group with early disease.",
      },
      {
        q: "Does palliative care mean giving up?",
        a: "No. It eases pain, breathlessness and stress at any stage, alongside other treatment.",
      },
    ],
  },
  "legal-rights": {
    facts: [
      { label: "Who can file", value: "The person who is ill, or family after a death" },
      {
        label: "Deadline",
        value: "Set by each state. As short as 1 year in some, including California",
      },
      { label: "The clock", value: "Often starts at diagnosis, sometimes earlier" },
      {
        label: "Cost to start",
        value:
          "Usually nothing to the lawyer, who is paid a share if you win. Some claims have a filing fee, so ask who pays it",
      },
    ],
    keyPoints: [
      "Ask early. In some states a family's own deadline can start before their loved one dies.",
      "Families may be able to file a wrongful death claim.",
      "You do not need every record before you ask.",
    ],
    faqs: [
      {
        q: "Do I need old receipts or containers?",
        a: "No, not to ask. What you and your family remember is commonly used as evidence. It is not enough alone: experts usually have to show that the product held asbestos and that you breathed in enough of it.",
      },
      {
        q: "Can I ask for someone else?",
        a: "Yes. You can ask for a family member, or after a loved one has died.",
      },
    ],
  },
  lawsuits: {
    facts: [
      { label: "Two diseases", value: "Mesothelioma and ovarian cancer cases are separate" },
      { label: "Federal cases", value: "Handled together in New Jersey (MDL 2738)" },
      { label: "July 2026 proposal", value: "Ovarian cancer claims only" },
      { label: "Big verdicts", value: "Often cut or appealed" },
    ],
    keyPoints: [
      "The July 2026 Johnson & Johnson proposal is not for mesothelioma patients.",
      "A jury award is not always what is finally paid.",
      "Past results do not predict another case.",
    ],
    faqs: [
      {
        q: "Am I part of the Johnson & Johnson settlement?",
        a: "The July 2026 proposal is for ovarian cancer claims. Mesothelioma cases are handled separately and are still going on.",
      },
      {
        q: "How much is a case worth?",
        a: "Nobody can honestly say from a website. It depends on the diagnosis, the products, the evidence and the state.",
      },
    ],
  },
  "family-support": {
    facts: [
      { label: "First step", value: "The next appointment" },
      { label: "Keep together", value: "Scans, reports, bills, letters" },
      { label: "Your memory helps", value: "Which powders, which years" },
      { label: "You can ask", value: "On a loved one's behalf" },
    ],
    keyPoints: [
      "You do not have to become an expert this week.",
      "Family members often remember the products best.",
      "Caregivers need care too.",
    ],
    faqs: [
      {
        q: "Is there help for me, not just for them?",
        a: "Yes. Ask the care team for a social worker. They help families too. The American Cancer Society answers day and night at 1-800-227-2345.",
      },
    ],
  },
  "free-resources": {
    facts: [
      { label: "Cost", value: "Free" },
      { label: "Sign-up", value: "None" },
      { label: "Medical", value: "American Cancer Society, National Cancer Institute" },
      { label: "Official records", value: "FDA and the federal court" },
    ],
    keyPoints: [
      "Start with sources that sell nothing.",
      "Official test results and court orders are public.",
      "Medical facts here come from agencies, guidelines and studies.",
    ],
    faqs: [
      {
        q: "Who pays for this site?",
        a: "A law firm. Its name is at the bottom of every page, and the About page explains how it works.",
      },
    ],
  },
};
