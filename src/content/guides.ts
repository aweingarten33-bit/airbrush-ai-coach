import fibers from "@/assets/real/asbestos-fibers.webp";
import layers from "@/assets/real/pleura-layers.webp";
import family from "@/assets/covers/family.webp";
import lawsuits from "@/assets/covers/lawsuits.webp";
import legal from "@/assets/covers/legal.webp";
import symptoms from "@/assets/covers/symptoms.webp";
import talc from "@/assets/covers/talc.webp";
import treatment from "@/assets/covers/treatment.webp";
import exposure from "@/assets/covers/exposure.webp";
import evidence from "@/assets/covers/evidence.webp";
import peritoneal from "@/assets/art/peritoneal.svg";
import pleural from "@/assets/art/pleural.svg";
import resources from "@/assets/covers/resources.webp";

import type { VideoClip } from "@/components/clip";

import type { SourceId } from "./sources";

export type GuideSection = {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
  quote?: string;
  takeaway?: string;
  clip?: VideoClip;
  /** A real picture from a free library, unchanged, with its credit. */
  picture?: {
    src: string;
    alt: string;
    width: number;
    height: number;
    caption: string;
    credit: string;
    url: string;
  };
};

export type TopicId = "talc" | "health" | "legal" | "family";

export const TOPICS: { id: TopicId; label: string; blurb: string }[] = [
  {
    id: "talc",
    label: "Talc",
    blurb: "The mineral, the contamination question and what the evidence says.",
  },
  {
    id: "health",
    label: "Mesothelioma",
    blurb: "Symptoms, diagnosis, the types of mesothelioma and treatment.",
  },
  {
    id: "legal",
    label: "Legal",
    blurb: "Your rights, the deadlines and what is happening in the courts.",
  },
  {
    id: "family",
    label: "Family",
    blurb: "Support for caregivers, and free resources worth keeping.",
  },
];

export type Guide = {
  slug: string;
  topic: TopicId;
  kind: string;
  label: string;
  title: string;
  dek: string;
  image: string;
  imageAlt: string;
  /** The line under the picture. It tells the reader something the guide goes on to explain. */
  caption: string;
  /** A drawing is shown whole. A photo is cropped wide. */
  drawing?: boolean;
  minutes: number;
  sections: GuideSection[];
  sources: SourceId[];
};

export const GUIDES = {
  talc: {
    slug: "talc-and-mesothelioma",
    topic: "talc",
    kind: "guide",
    label: "The Link",
    title: "Talc & Mesothelioma",
    dek: "How asbestos-contaminated talc powder has been linked to mesothelioma, and what the research does and does not say.",
    image: talc,
    imageAlt: "A plain white powder bottle on its side with a little powder spilled in front",
    caption:
      "Talc is a mineral dug from the ground, sometimes near asbestos. That is how the two can end up in one bottle.",
    minutes: 5,
    sections: [
      {
        id: "what-is-talc",
        title: "What talc is",
        paragraphs: [
          "Talc is a mineral mined from the earth. Asbestos can sit in the same rock. When the two are mined together, talc can become contaminated with asbestos fibers. The American Cancer Society says some natural talc contains asbestos. Breathing in asbestos can cause cancer in and around the lungs.",
          "For generations, talc was ground into baby powder, body and dusting powders, and cosmetics. Many people used these products every day for decades without any reason to think twice.",
        ],
      },
      {
        id: "two-kinds",
        title: "Talc with asbestos is not the same as talc without it",
        paragraphs: [
          "The American Cancer Society says there are two questions here: talc with asbestos in it, and talc without. Talc that has asbestos is generally accepted as being able to cause cancer if it is inhaled. The evidence about asbestos-free talc is less clear.",
          "The World Health Organization's cancer agency says talc that contains asbestos causes cancer in people. In 2024 it said talc itself probably causes cancer. It pointed to limited evidence on ovarian cancer in people, clear evidence of cancer in lab animals, and signs of how talc may harm cells. The rating was not based on mesothelioma.",
        ],
        quote:
          "Talc that has asbestos is generally accepted as being able to cause cancer if it is inhaled.",
        takeaway:
          "The concern in mesothelioma cases is asbestos contamination in talc products, breathed in over years of use.",
      },
      {
        id: "mesothelioma",
        title: "What mesothelioma is",
        paragraphs: [
          "Mesothelioma is a rare cancer of the thin lining around the lungs or the abdomen. Asbestos exposure is its main known cause. It usually appears 20 to 50 years after the exposure, and sometimes later. Most people who breathe in some asbestos never get it. Some people inherit a gene change, such as BAP1, that raises the risk.",
          "Some studies of patients have linked years of powder use to this cancer. Researchers still disagree about how often it happens. Because of the long delay, many people do not connect their diagnosis with talc until a doctor or family member asks about it.",
        ],
      },
      {
        id: "testing",
        title: "What the industry and regulators did",
        paragraphs: [
          "In 1976 the cosmetics industry set its own rule, says the American Cancer Society. Talc in cosmetics should have no asbestos that a test can find. Later tests and lawsuits have asked whether products always met that rule.",
          "No federal rule makes companies test talc cosmetics for asbestos. Johnson & Johnson stopped selling talc baby powder in the United States and Canada in 2020 and said it would end sales worldwide in 2023, switching to cornstarch. The company says its talc was safe.",
        ],
        bullets: [
          "Write down the brands you remember using and for how long.",
          "Tell your doctor about your talc use, even if it was many years ago.",
          "Keep any old containers, receipts or photographs you may still have. Leave an old container closed.",
        ],
      },
    ],
    sources: ["acs", "iarc", "acsStats", "nciCauses", "fda"],
  },
  symptoms: {
    slug: "symptoms-and-diagnosis",
    topic: "health",
    kind: "guide",
    label: "Health",
    title: "Symptoms & Diagnosis",
    dek: "The signs to mention to your doctor, the tests that confirm mesothelioma, and the questions worth asking along the way.",
    image: symptoms,
    imageAlt: "A stethoscope beside an open, empty notebook",
    caption: "Write down each symptom and when it began. Bring the list to your appointment.",
    minutes: 5,
    sections: [
      {
        id: "just-told",
        title: "If you have just been told",
        paragraphs: [
          "This is a lot to take in. You do not have to sort it all out today. Four things help most in the first weeks.",
        ],
        bullets: [
          "Ask for a copy of your pathology report. That is the lab's written report on your tissue. It names the cancer and the cell type, which helps doctors choose the treatment.",
          "Ask whether you can see a cancer center that treats mesothelioma often. Many will look at your test samples again for a second opinion.",
          "Bring someone with you, and write down the answers.",
          "Call a free cancer helpline if you want to talk to a person. The American Cancer Society answers day and night at 1-800-227-2345.",
        ],
      },
      {
        id: "early-signs",
        title: "Signs that are easy to mistake for something else",
        paragraphs: [
          "Mesothelioma symptoms often look like more common illnesses at first. When the cancer affects the lining of the lungs, people commonly report shortness of breath, chest pain, a cough that does not go away, tiredness and weight loss they cannot explain. Others can be pain in the side or lower back, a hoarse voice, trouble swallowing, fever, night sweats or blood clots.",
          "When it affects the lining of the abdomen, the signs are more often belly pain or swelling, changes in appetite and weight loss.",
        ],
        takeaway:
          "None of these symptoms prove mesothelioma. They are reasons to see a doctor and to mention any history of talc or asbestos exposure. Call 911 for sudden or severe trouble breathing or chest pain.",
      },
      {
        id: "tell-your-doctor",
        title: "Tell your doctor about talc",
        paragraphs: [
          "Because mesothelioma appears decades after exposure, your history matters. Tell your doctor about powders and cosmetics you used regularly, as well as any work or home exposure to asbestos. Brand names, how often you used them and for how many years are the useful details.",
        ],
        quote: "Tell your doctor about old habits, not only recent ones.",
      },
      {
        id: "tests",
        title: "How a diagnosis is confirmed",
        paragraphs: [
          "Doctors usually begin with imaging such as a chest X-ray or CT scan. A PET scan may follow, to see how far it has spread. If fluid has collected around the lungs or in the belly, a doctor can drain it with a needle. That can ease your breathing, and the fluid can be tested.",
          "A biopsy, in which a small piece of tissue is examined under a microscope, is usually needed to be sure. Sometimes doctors can tell from the fluid. A fluid test that finds no cancer does not rule mesothelioma out, so ask what comes next.",
          "About 3,000 Americans are diagnosed each year, so many cancer doctors rarely see it. Many families ask for a second opinion from a cancer center that treats it regularly. That is a normal request, and a good doctor will support it.",
        ],
        bullets: [
          "Which cell type is it? The report will say epithelioid, sarcomatoid or biphasic, which is a mix of the two.",
          "What stage is it, and what does that mean for treatment?",
          "Should we see a mesothelioma specialist?",
          "Should I have genetic testing?",
          "Can I have copies of my scans and pathology report?",
        ],
      },
      {
        id: "outlook",
        title: "How long do people live?",
        paragraphs: [
          "You may want to know, or you may not. Both are fine. Skip this part if you like.",
          "This is a serious cancer, and it is rarely cured. The American Cancer Society looked at people with the chest form who were diagnosed between 2015 and 2021. It compared them with people who do not have this cancer. After 5 years, the people with the cancer were about 15% as likely to be alive. If the cancer had not spread, the number was about 23%. If it had spread far, it was about 11%.",
          "These numbers look back at large groups, and they do not cover the belly form. They cannot tell you what will happen to you, and newer treatments may have improved them. Your doctor can tell you what applies to you.",
        ],
      },
    ],
    sources: ["acsSigns", "acsDiagnosis", "acsSurvival", "acsStats", "asco", "nci", "nciCenters"],
  },
  treatment: {
    slug: "treatment",
    topic: "health",
    kind: "guide",
    label: "Health",
    title: "Treatment",
    dek: "Immunotherapy, chemotherapy, surgery and comfort care, with the names of the drugs and the questions to take with you.",
    image: treatment,
    imageAlt: "An empty armchair and drip stand beside a sunny window",
    caption:
      "Immunotherapy and chemotherapy are usually given through a drip, while you sit in a chair.",
    minutes: 7,
    sections: [
      {
        id: "team",
        title: "Start with the right team",
        paragraphs: [
          "Mesothelioma care is usually planned by a team that can include a cancer drug doctor (medical oncologist), a surgeon, a radiation doctor and a palliative care specialist, who eases pain and stress. Because the disease is rare, experience matters. Asking to be seen at a center that treats mesothelioma regularly is reasonable.",
        ],
      },
      {
        id: "type-and-stage",
        title: "Cell type and stage come first",
        paragraphs: [
          "There are three cell types. Epithelioid is the most common and often has a better outlook. The others are sarcomatoid, and biphasic, which is a mix. Your type helps decide your treatment, and it is written in your pathology report.",
          "Mesothelioma of the chest is staged from 1 to 4. A higher number means it has spread more. The belly form has no formal stages. Ask how far it has spread and whether it can be removed.",
        ],
        takeaway:
          "Two questions for the first visit: which cell type do I have, and what stage is it?",
      },
      {
        id: "options",
        title: "Drug treatment for the chest form",
        clip: {
          id: "XYciQst6h4w",
          title: "What is immunotherapy?",
          caption: "A short answer from a British cancer charity. It is about cancer in general.",
          credit: "Macmillan Cancer Support, on YouTube",
        },
        paragraphs: [
          "Most people with the chest form start with drug treatment, not surgery. Which one depends on your cell type, your stage and your general health.",
          "These drugs can cause serious side effects. Immunotherapy can make the immune system attack healthy parts of the body, even after treatment ends. Tell your care team right away about any new symptom. During chemotherapy, call them at once for a fever of 100.5 °F (38 °C) or higher. Ask which number to call at night and on weekends.",
        ],
        bullets: [
          "Two immunotherapy drugs together, nivolumab (Opdivo) and ipilimumab (Yervoy). They help your own immune system attack the cancer. The U.S. Food and Drug Administration (FDA) approved this in 2020 as a first treatment when surgery cannot remove the cancer.",
          "Immunotherapy with chemotherapy: pembrolizumab (Keytruda) given with two chemotherapy drugs, pemetrexed and a platinum drug. The FDA approved this in 2024.",
          "Chemotherapy: pemetrexed with a platinum drug. Doctors may add bevacizumab, which the FDA has not approved for mesothelioma, so ask about insurance.",
          "Tumor Treating Fields, a device worn on the skin that some people use along with chemotherapy. Ask your doctor whether it could help you.",
          "Radiation, used in some cases to control the disease or ease symptoms.",
          "Clinical trials, which study newer treatments.",
        ],
        takeaway:
          "This page is general information, not medical advice. Your own doctors are the right people to decide what fits your situation.",
      },
      {
        id: "surgery",
        title: "Where surgery stands now",
        paragraphs: [
          "Advice on surgery for the chest form has changed. A study called MARS 2 came out in 2024. People who had major surgery plus chemotherapy did not live as long as people who had chemotherapy alone. They also had more serious problems afterward.",
          "The national guideline from 2025 says surgery should not be offered routinely. It can still be offered to a small, carefully chosen group, mostly people with early disease of the epithelioid type. If surgery is suggested, get the opinion of a center that does it often.",
          "The belly form is different. For some people the main treatment is surgery followed straight away by heated chemotherapy placed in the belly. Doctors call it HIPEC.",
        ],
      },
      {
        id: "genetics",
        title: "Ask about genetic testing",
        paragraphs: [
          "The same guideline says everyone with mesothelioma should be offered testing for inherited gene changes. Up to about 1 in 7 people newly diagnosed with the chest form have one. The result can matter to children, brothers and sisters. Talk with a genetic counselor before the test. They can explain what a result could mean for your family, and that it could matter in a legal case.",
        ],
      },
      {
        id: "comfort",
        title: "Comfort is part of treatment",
        paragraphs: [
          "Palliative care focuses on easing pain, breathlessness and stress at any stage of illness, alongside other treatment. You can ask for it at any time. If fluid keeps coming back around the lung, doctors have ways to drain it or seal the space. One way to seal it uses medical talc, put in by a doctor. If that worries you, ask why it is used and what else could be used.",
        ],
        takeaway:
          "Hospice is different. It is care for people near the end of life, when treating the cancer is no longer the goal.",
        quote: "Asking for comfort care early is not giving up.",
      },
      {
        id: "costs",
        title: "Paying for care",
        paragraphs: [
          "Treatment can mean travel, time away from work and bills that insurance does not fully cover. Ask the hospital for a social worker or financial counselor early. Many people have help they can ask for first.",
        ],
      },
    ],
    sources: ["nciTreatment", "nciPdq", "asco", "mars2", "fdaNivo", "fdaPembro", "acsDiagnosis"],
  },
  legal: {
    slug: "legal-rights",
    topic: "legal",
    kind: "guide",
    label: "Legal",
    title: "Legal Rights",
    dek: "Who can file a talc mesothelioma claim, why deadlines matter, and what it costs to speak with an attorney.",
    image: legal,
    imageAlt: "A folder of papers, a pen and glasses",
    caption: "One folder is a good start: medical records, and the powders you remember.",
    minutes: 5,
    sections: [
      {
        id: "who",
        title: "Who can bring a claim",
        paragraphs: [
          "People who develop mesothelioma after using talc products may have legal options. If you are ill, it is called a personal injury claim. If someone you love has died of mesothelioma, their family may be able to file a wrongful death claim.",
        ],
      },
      {
        id: "which-company",
        title: "Which company made the powder",
        paragraphs: [
          "What a family can do depends partly on who made the product. When we last checked, between September and December 2026, Johnson & Johnson, Colgate-Palmolive and Merck could still be sued over mesothelioma.",
          "Avon went bankrupt, and a trust began taking talc claims on November 30, 2026. Many people have three years to file. But only claims filed in the first year are sure to be reviewed, and the money can run out. Some older claims may already be too late. Ask a lawyer soon. Several talc suppliers, including Imerys and Whittaker, Clark & Daniels, were in bankruptcy with no trust open that we could find. Revlon's trust stopped taking claims in February 2024.",
        ],
        takeaway:
          "This changes often. The page “Which company made it?” shows when each one was last confirmed.",
      },
      {
        id: "deadlines",
        title: "Deadlines are set by each state",
        paragraphs: [
          "Every state limits how long you have to file. It is often two or three years, but only one year in some states, including California. The time to file often starts on the day of diagnosis. Sometimes it starts before that.",
          "Families need to be careful here. In some states a family's own time can start before their loved one dies. In Pennsylvania, a court ruled that a family's time to file can run out two years after the diagnosis.",
          "Some talc companies are in bankruptcy. There, a court or a trust sets its own cut-off date, separate from the state's.",
        ],
        quote: "A family's own deadline can start before their loved one dies.",
        takeaway:
          "You do not need to have every record in hand before you ask. An attorney can tell you which deadline applies to you.",
      },
      {
        id: "cost",
        title: "What it costs to talk to a lawyer",
        paragraphs: [
          "Most of these lawyers are paid a share of the money if you win, and no fee if you lose. This is called a contingency fee. Fees and costs are different things, so ask who pays the costs of the case if you lose.",
          "The free form here goes to the law firm that pays for this site. You can choose any lawyer.",
        ],
      },
      {
        id: "prepare",
        title: "What to gather, if you decide to ask",
        paragraphs: [
          "A strong claim connects your diagnosis with the products you used. Few people have the bottle or a receipt, and what you and your family remember is commonly used as evidence. Memory is not enough alone: experts usually have to show that the product held asbestos and that you breathed in enough of it to cause the illness. In 2022 New York's highest court threw out a talc award because that proof fell short.",
        ],
        bullets: [
          "Your diagnosis and the date you received it.",
          "The talc products you used, with brand names if you remember them.",
          "How often and for how many years you used them.",
          "Any old containers, receipts or photographs.",
          "Work history that may have involved asbestos.",
        ],
      },
    ],
    sources: ["caLimit", "wygant", "nemeth", "jnj10q"],
  },
  lawsuits: {
    slug: "lawsuits",
    topic: "legal",
    kind: "report",
    label: "In the Courts",
    title: "Talc Lawsuits",
    dek: "What talc cases involve, and what happened after the headlines.",
    image: lawsuits,
    imageAlt: "Empty wooden benches in a courtroom",
    caption: "A verdict is often not the last word. Judges and appeal courts can change it.",
    minutes: 6,
    sections: [
      {
        id: "what-cases-involve",
        title: "What talc cases involve",
        paragraphs: [
          "Talc lawsuits claim that asbestos in talc products caused a person's cancer and that companies failed to warn the public. Most talc cases involve mesothelioma or ovarian cancer. These are different diseases, and their court cases are mostly handled separately.",
        ],
      },
      {
        id: "verdicts",
        title: "What happens after the headline",
        paragraphs: [
          "Large jury awards make the news. What happens next often does not. Judges cut awards, order new trials, or the case is appealed for years. “Big verdicts, and what happened next” on this site follows many of the big ones. No past result predicts another case.",
        ],
        bullets: [
          "$34.21 million, California, November 2026. The jury said Johnson & Johnson was 40% to blame and Dr. Scholl's foot powder was 60% to blame. The foot powder's side had settled before trial. Johnson & Johnson said it would appeal.",
          "$966 million, Los Angeles, October 2025: the judge later took away $950 million. $16 million stands, and both sides said they would appeal.",
          "About $1.56 billion, Baltimore, December 2025: a year later the judge ordered a new trial on almost all of the money.",
          "No award, Pittsburgh, December 2026: after four weeks of trial the jury sided with Johnson & Johnson.",
        ],
        takeaway:
          "Every case turns on its own facts: the diagnosis, the products used and the evidence available.",
      },
      {
        id: "federal-court",
        title: "The cases in federal court",
        paragraphs: [
          "Tens of thousands of talc claims against Johnson & Johnson, mostly over ovarian cancer, are being handled together by one federal court in New Jersey. The court calls this group MDL 2738. Mesothelioma cases are mostly heard in state courts. The court publishes its orders, opinions and upcoming proceedings on an official page, which is linked in the sources below.",
          "On March 31, 2025 a federal bankruptcy judge in Texas rejected Johnson & Johnson's third attempt to settle talc cancer lawsuits through bankruptcy. That plan would not have covered mesothelioma cases.",
        ],
      },
      {
        id: "ovarian-settlement",
        title: "The July 2026 proposal concerns ovarian cancer claims",
        paragraphs: [
          "On July 27, 2026, Johnson & Johnson said it would pay $5.5 billion to settle about 76,000 ovarian cancer claims over talc. The deal goes ahead only if the lawyers for at least 95% of those claims sign on. News reports in October 2026 put that at about 87.5%. We found no proof that it reached 95%.",
          "This offer is for ovarian cancer only. It does not cover mesothelioma. The company also says it had already settled about 95% of the mesothelioma lawsuits filed against it. That is the company's own figure.",
        ],
        quote:
          "The proposed resolution is about ovarian cancer claims. Mesothelioma claims are separate.",
      },
      {
        id: "your-options",
        title: "What this means for you",
        paragraphs: [
          "If you or someone you love has mesothelioma after years of using talc, the headlines matter less than your own history. A lawyer can tell you whether you may have a claim and which deadline applies.",
        ],
      },
    ],
    sources: ["mdl", "jnj", "jnj10q", "nemeth"],
  },
  family: {
    slug: "family-support",
    topic: "family",
    kind: "guide",
    label: "Family",
    title: "Family Support",
    dek: "For the spouses, sons, daughters and friends who become caregivers overnight: practical ways to help, and to look after yourself.",
    image: family,
    imageAlt: "Two people holding hands across a kitchen table, beside two mugs of tea",
    caption: "You don't need the right words. Being there helps.",
    minutes: 4,
    sections: [
      {
        id: "first-weeks",
        title: "The first weeks",
        paragraphs: [
          "A mesothelioma diagnosis brings medical decisions, money worries and legal questions all at once. Families often feel they must become experts immediately. You do not. Start with the next appointment and the next question.",
        ],
        bullets: [
          "Go to appointments together and take notes.",
          "Keep one folder for scans, reports, bills and insurance letters.",
          "Write down questions as they come up, so they are ready for the doctor.",
        ],
      },
      {
        id: "talking",
        title: "Talking about it",
        paragraphs: [
          "People cope differently. Some want every detail, others want quiet company. Asking what would help today is often kinder than guessing. It is also fine to say that you are frightened too.",
        ],
        quote: "You shouldn't have to figure it out alone.",
      },
      {
        id: "loss",
        title: "If someone you love has died",
        paragraphs: [
          "We are sorry for your loss. You do not have to do anything today.",
          "When you feel able, you can ask a lawyer whether your family can bring a claim. It is better not to wait too long, because each state sets a time limit. In some states a family's time can start before the death.",
        ],
      },
      {
        id: "practical",
        title: "Helping with the practical side",
        paragraphs: [
          "Families are often the ones who remember which powders were in the bathroom cabinet and for how many years. If your loved one is too tired for calls and paperwork, you can help with those. Write down what you both remember. You can also ask a lawyer questions for them, if they want that.",
        ],
      },
      {
        id: "caregiver",
        title: "Looking after the caregiver",
        clip: {
          id: "2YROGAS2g3I",
          title: "Tips for cancer caregivers",
          caption: "Under two minutes, from a cancer hospital in Boston.",
          credit: "Dana-Farber Cancer Institute, on YouTube",
        },
        paragraphs: [
          "Caring for someone who is seriously ill is tiring work. Say yes when people offer help. Keep your own doctor visits. Ask the care team for a social worker. They help families too.",
        ],
      },
    ],
    sources: ["nciCaregiver", "nciTreatment", "nci", "wygant"],
  },
  evidence: {
    slug: "the-evidence",
    topic: "talc",
    kind: "explainer",
    label: "The Evidence",
    title: "What Is Known. What Is Not.",
    dek: "Agency findings, medical guidance and jury verdicts prove different things. Here is how to read each of them.",
    image: evidence,
    imageAlt: "A modern lab microscope beside a dish of white powder",
    caption:
      "Asbestos fibers are too small to see. Labs need microscopes to look for them in powder.",
    minutes: 4,
    sections: [
      {
        id: "three-kinds",
        title: "Three kinds of evidence",
        paragraphs: [
          "You will read three kinds of statement about talc and cancer. Health agencies say what causes cancer. The U.S. Food and Drug Administration (FDA) says what it found in the products it tested. Juries decide one person's case. They answer different questions, and none of them is a promise about any one person's case.",
        ],
      },
      {
        id: "agencies",
        title: "What health agencies say",
        paragraphs: [
          "The American Cancer Society draws a firm line between talc that contains asbestos and talc that does not. Talc that has asbestos is generally accepted as being able to cause cancer if it is inhaled. The evidence about asbestos-free talc is less clear.",
          "The World Health Organization's cancer agency says talc that contains asbestos causes cancer in people. In 2024 it said talc itself probably causes cancer. It pointed to limited evidence on ovarian cancer in people, clear evidence of cancer in lab animals, and signs of how talc may harm cells. The rating was not based on mesothelioma.",
          "The U.S. National Toxicology Program lists asbestos as a known cause of cancer in people. It has not finished a full review of talc for that list. The American Cancer Society says there is no strong evidence at this time linking talc breathed in at work to mesothelioma in the chest. It also says there is very little evidence linking everyday use of talcum powder to any cancer other than ovarian cancer.",
        ],
        quote: "The evidence about asbestos-free talc is less clear.",
      },
      {
        id: "studies",
        title: "What studies of people have found",
        paragraphs: [
          "Some studies of patients support a link. One, published in 2023, described 166 people with mesothelioma who had used cosmetic talc, and 122 of them had no other known asbestos exposure. All 166 came from legal cases, and two of the three authors have been expert witnesses, including for patients in talc lawsuits. The study has no comparison group, so it cannot show how often talc is the cause.",
          "Studies of workers do not agree. Miners who dug the kind of talc used in cosmetics did not get this cancer more often than expected, but those studies were small. A 2012 study of New York talc mines and mills found at least five times the usual rate. That talc was for industry, not cosmetics, and it had other minerals mixed in. Other scientists dispute that study.",
        ],
        takeaway:
          "Both sides of this argument have experts who are paid to testify in court. It is worth asking who paid for any study you are shown.",
      },
      {
        id: "testing",
        title: "What product testing shows",
        clip: {
          id: "9SAzmM5MLPw",
          title: "Baby powder recall, 2019",
          caption:
            "A 38-second news report from 2019. Johnson & Johnson later said its own new tests found no asbestos in that powder.",
          credit: "CBS New York, on YouTube",
        },
        picture: {
          src: fibers,
          alt: "Black and white microscope photo of many thin, needle-like mineral fibers",
          width: 960,
          height: 960,
          caption:
            "Asbestos fibers under a very strong microscope. This kind, called anthophyllite, can turn up beside talc. This whole picture is less than a hundredth of an inch wide, so you could not pick out fibers like these in a powder.",
          credit: "U.S. Geological Survey, public domain",
          url: "https://commons.wikimedia.org/wiki/File:Anthophyllite_asbestos_SEM.jpg",
        },
        paragraphs: [
          "In 2019 the U.S. Food and Drug Administration found asbestos in 9 of 52 products it tested. It found none in 50 products a year in 2021, 2022 and 2023, and we found no later round. Some 2019 products were picked because of earlier reports of asbestos, so the agency says that result does not show how common asbestos is in products on sale.",
          "In late 2025 the agency took back a planned rule on testing talc cosmetics for asbestos. It said it needed to think more about the comments it got. The law still requires a testing rule, and the agency says it will propose a new one.",
        ],
        takeaway:
          "A test result describes the samples that were tested. It does not tell you what was in a container you used years ago.",
      },
      {
        id: "verdicts",
        title: "What a verdict does and does not prove",
        paragraphs: [
          "A jury verdict is a decision about one person's evidence: their diagnosis, the products they used and what the companies knew. Large awards are reported widely, awards are often reduced or appealed, and some trials end with nothing awarded at all. Past results do not predict another case.",
        ],
      },
    ],
    sources: ["acs", "iarc", "fda", "fda2023", "moline", "ierardi", "finkelstein"],
  },
  pleural: {
    slug: "pleural-mesothelioma",
    topic: "health",
    kind: "guide",
    label: "Types",
    title: "Pleural Mesothelioma",
    dek: "The form that begins in the lining around the lungs: what it is, how it tends to show itself and what doctors look for.",
    image: pleural,
    imageAlt: "Drawing of the lungs with the lining around them marked in yellow",
    caption: "The pleura, in yellow, is the thin lining around the lungs. Simplified drawing.",
    drawing: true,
    minutes: 3,
    sections: [
      {
        id: "what",
        title: "Where it starts",
        clip: {
          id: "qUl18OGWGAo",
          title: "What is mesothelioma?",
          caption: "Two minutes from a medical school on what this cancer is.",
          credit: "Imperial Medicine, on YouTube",
        },
        picture: {
          src: layers,
          alt: "Labeled drawing of the lungs with the outer covering folded back to show mesothelioma on the layer beneath",
          width: 1280,
          height: 1168,
          caption:
            "The two layers of the pleura. The outer one is folded back here to show where mesothelioma grows.",
          credit: "Cancer Research UK, CC BY-SA 4.0",
          url: "https://commons.wikimedia.org/wiki/File:Diagram_showing_the_two_layers_of_the_pleura_CRUK_457.svg",
        },
        paragraphs: [
          "Pleural mesothelioma begins in the pleura, the thin lining around the lungs and inside the chest wall. It is the most common form of mesothelioma. Asbestos fibers that are breathed in can lodge in this lining, and the cancer usually appears decades later.",
        ],
      },
      {
        id: "signs",
        title: "How it tends to show itself",
        paragraphs: [
          "Common signs include shortness of breath, pain in the chest or under the ribs, a cough that does not go away, tiredness and weight loss without trying. Fluid can collect around the lung, which is often what first sends someone to a doctor.",
        ],
        takeaway:
          "These signs have many more common causes. They are a reason to be checked, and to mention any talc or asbestos exposure. Call 911 for sudden or severe trouble breathing or chest pain.",
      },
      {
        id: "tests",
        title: "What doctors look for",
        paragraphs: [
          "A chest X-ray or CT scan usually comes first. Fluid from around the lung may be tested, and a biopsy of the lining is usually needed to be sure. A clear fluid test does not rule mesothelioma out. The National Cancer Institute publishes free patient information on these tests and on treatment by stage.",
        ],
      },
    ],
    sources: ["nci", "acsSigns", "acsStats", "cdcStats", "asco"],
  },
  peritoneal: {
    slug: "peritoneal-mesothelioma",
    topic: "health",
    kind: "guide",
    label: "Types",
    title: "Peritoneal Mesothelioma",
    dek: "The form that begins in the lining of the abdomen: less common, often slower to be recognized, and treated differently.",
    image: peritoneal,
    imageAlt: "Drawing of the belly with its lining marked in yellow",
    caption: "The peritoneum, in yellow, is the thin lining of the belly. Simplified drawing.",
    drawing: true,
    minutes: 3,
    sections: [
      {
        id: "what",
        title: "Where it starts",
        paragraphs: [
          "Peritoneal mesothelioma begins in the peritoneum, the lining of the abdomen and the organs inside it. It is less common than the pleural form. It is linked with asbestos, though less closely than the chest form, and some people with it have no known exposure.",
        ],
      },
      {
        id: "signs",
        title: "How it tends to show itself",
        paragraphs: [
          "The signs are more often pain or swelling in the belly, a feeling of fullness, changes in appetite or bowel habits, and weight loss. Because these are vague, diagnosis can take time.",
        ],
        quote: "Because the signs are vague, diagnosis can take time.",
      },
      {
        id: "care",
        title: "Diagnosis and care",
        paragraphs: [
          "Imaging of the abdomen, testing of any fluid and a biopsy are used to confirm it.",
          "For some people the main treatment is surgery to remove the tumors, followed right away by heated chemotherapy placed in the belly. Doctors call this HIPEC. Not everyone is fit for it, and it takes a team with experience, so ask early whether you should be seen at one that does.",
          "The newer immunotherapy drugs are approved for the chest form. Doctors sometimes use them for the belly form too, but there is less proof of how well they work there.",
        ],
      },
    ],
    sources: ["nciPdq", "hipec", "acsSigns", "cdcStats", "acsStats"],
  },
  resources: {
    slug: "free-resources",
    topic: "family",
    kind: "resource",
    label: "Free Help",
    title: "Free Resources, Up Front",
    dek: "Plain guides from medical and public sources, linked directly. No email required, nothing to sign.",
    image: resources,
    imageAlt: "A phone, two books and a glass of water",
    caption: "Good information costs nothing. Start with the places below.",
    minutes: 2,
    sections: [
      {
        id: "medical",
        title: "Medical information you can trust",
        paragraphs: [
          "The American Cancer Society and the National Cancer Institute both publish free, plain-language information about asbestos and mesothelioma. The American Cancer Society also has a page on talc. You can also call and talk to a person for free. The American Cancer Society is at 1-800-227-2345, day or night. The National Cancer Institute is at 1-800-422-6237. They are good places to prepare for a doctor's appointment, and neither is selling anything.",
        ],
      },
      {
        id: "records",
        title: "Official records",
        paragraphs: [
          "The U.S. Food and Drug Administration publishes its talc testing results. The federal court in New Jersey that coordinates the Johnson & Johnson talc litigation publishes its orders and schedule. Both are linked in the sources below.",
        ],
        takeaway: "You can use everything on this page without contacting a lawyer.",
      },
    ],
    sources: ["acs", "nci", "nciCenters", "nciCaregiver", "nciTreatment", "fda", "fdaTests", "mdl"],
  },
  exposure: {
    slug: "never-worked-with-asbestos",
    topic: "talc",
    kind: "guide",
    label: "How It Happens",
    title: "I Never Worked With Asbestos",
    dek: "Many people with mesothelioma never had a job around asbestos. Here are the other ways it happens, and how to think back through your own life.",
    image: exposure,
    imageAlt: "A pressed powder compact, a makeup brush and a plain powder bottle",
    caption: "Think past jobs. What was on the bathroom shelf counts too.",
    minutes: 5,
    sections: [
      {
        id: "not-only-jobs",
        title: "It isn't only a workplace disease",
        paragraphs: [
          "Most people with mesothelioma lived or worked somewhere they breathed in or swallowed asbestos. But the National Cancer Institute says it can also develop in people with no known risk factor at all.",
          "The delay makes it hard to trace. It usually shows up 20 to 50 years later, long after a house was sold or a powder was finished.",
        ],
        takeaway: "Some people never learn the cause. It is not a failure to remember.",
      },
      {
        id: "other-ways",
        title: "Other ways people were exposed",
        paragraphs: [
          "If you never had a job around asbestos, these are the places to think about.",
        ],
        bullets: [
          "Someone you lived with. Workers carried asbestos dust home on their clothes, and living with one raises the risk. Nobody knew, and it was not their fault.",
          "Talc powders and cosmetics. Some talc has held asbestos. How often that has caused mesothelioma is still disputed.",
          "An older home. Material in good condition is low risk. Dust from damaged or disturbed material is the danger.",
          "Living near an asbestos mine or a place where the ground holds it naturally.",
          "Radiation treatment to the chest or belly for an earlier cancer. The added risk looks small.",
          "School buildings, as a pupil or a teacher. Asbestos that is sealed and undamaged poses little risk.",
        ],
      },
      {
        id: "genes",
        title: "Genes can play a part",
        paragraphs: [
          "Some people inherit a gene change, such as BAP1, that raises the risk. The 2025 national guideline says everyone with mesothelioma should be offered genetic testing. A result can matter to your children, brothers and sisters. Ask to talk with a genetic counselor before the test, so you know what an answer could mean.",
          "Smoking causes lung cancer, but it does not appear to raise the risk of mesothelioma.",
        ],
      },
      {
        id: "women",
        title: "Why this matters for women",
        paragraphs: [
          "Women with mesothelioma are less often linked to a known source than men. Some researchers think many of these cases have no asbestos cause. Others say women were rarely asked about anything beyond a job. Both views are still argued over.",
        ],
      },
      {
        id: "think-back",
        title: "How to think back",
        paragraphs: [
          "Go through five places, one at a time. Write down only what you truly remember.",
        ],
        bullets: [
          "Jobs, including summer jobs and military service.",
          "People you lived with, and what they did for work.",
          "Homes, and any building work done while you lived there.",
          "Schools you went to or worked in.",
          "Products you used often: powders, makeup, home repair materials.",
        ],
        quote: "Write down only what you truly remember.",
      },
    ],
    sources: ["nciCauses", "nciAsbestos", "acsRisk", "cdcWomen", "acsStats", "asco", "moline"],
  },
} satisfies Record<string, Guide>;

/** Featured order first, then the rest of the library. */
export const GUIDE_LIST: Guide[] = [
  GUIDES.talc,
  GUIDES.symptoms,
  GUIDES.lawsuits,
  GUIDES.legal,
  GUIDES.family,
  GUIDES.treatment,
  GUIDES.exposure,
  GUIDES.evidence,
  GUIDES.pleural,
  GUIDES.peritoneal,
  GUIDES.resources,
];

export function guideBySlug(slug: string): Guide | undefined {
  return GUIDE_LIST.find((g) => g.slug === slug);
}

/** Guides matching a topic and a search phrase; both are optional. */
export function filterGuides(list: Guide[], topic?: string, q?: string): Guide[] {
  const needle = (q ?? "").trim().toLowerCase();
  return list.filter((g) => {
    if (topic && g.topic !== topic) return false;
    if (!needle) return true;
    const hay = [
      g.title,
      g.dek,
      g.label,
      g.kind,
      ...g.sections.flatMap((s) => [s.title, ...s.paragraphs]),
    ]
      .join(" ")
      .toLowerCase();
    return needle.split(/\s+/).every((w) => hay.includes(w));
  });
}
