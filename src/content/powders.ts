import type { RecordEntry } from "@/content/record";

/**
 * The powders people remember, by name. Plain text only: no logos, no product photos, no slogans.
 * Say what a source found, never that a powder caused a cancer or always had asbestos in it, and show losses too.
 */
export type PowderFact = {
  when: string;
  what: string;
  /** Where it stands now. */
  now: string;
  source: { name: string; url: string };
};
export type Powder = {
  slug: string;
  name: string;
  /** Other ways people type it. */
  aliases?: string;
  kind: "baby" | "body" | "foot" | "mens" | "barber";
  /** An id in companies.ts, when we have checked where that company stands. */
  company?: string;
  /** Who made or sold it, when it is not simply the company above. */
  who?: string;
  /** Ids in the Talc Record. */
  record?: RecordEntry["id"][];
  facts?: PowderFact[];
};

export const POWDERS: Powder[] = [
  {
    slug: "johnsons-baby-powder",
    name: "Johnson's Baby Powder",
    aliases: "Johnsons Johnson and Johnson J&J baby talc",
    kind: "baby",
    company: "johnson-johnson",
    record: ["craft", "heyer", "garcia", "schlechter", "lanzo"],
    facts: [
      {
        when: "October 2019",
        what: "FDA testing found traces of asbestos in a bottle from one batch.",
        now: "Johnson & Johnson recalled that batch. It said it could not tell whether the sample had been contaminated or whether the bottle was real. A second batch tested negative.",
        source: {
          name: "FDA",
          url: "https://www.fda.gov/safety/recalls-market-withdrawals-safety-alerts/johnson-johnson-consumer-inc-voluntarily-recall-single-lot-johnsons-baby-powder-united-states",
        },
      },
    ],
  },
  {
    slug: "gold-bond",
    name: "Gold Bond powder",
    aliases: "Goldbond medicated body foot powder",
    kind: "body",
    record: ["heyer"],
    who: "News reports on the Minnesota verdict name Sanofi as its maker. We haven't confirmed where claims over it stand today.",
  },
  {
    slug: "shower-to-shower",
    name: "Shower to Shower",
    aliases: "Shower 2 Shower",
    kind: "body",
    company: "johnson-johnson",
    who: "Johnson & Johnson owned it until 2012. A different company may answer for later years. We found no mesothelioma verdict that names Shower to Shower.",
    record: ["fox"],
  },
  {
    slug: "dr-scholls-foot-powder",
    name: "Dr. Scholl's foot powder",
    aliases: "Doctor Scholls Scholl",
    kind: "foot",
    company: "merck",
    record: ["heyer", "reikes", "merck-chicago"],
  },
  {
    slug: "cashmere-bouquet",
    name: "Cashmere Bouquet",
    aliases: "Cashmere Bouquet talcum",
    kind: "body",
    company: "colgate",
    record: ["schmitz"],
  },
  {
    slug: "old-spice-talc",
    name: "Old Spice talc",
    kind: "mens",
    who: "We haven't confirmed where claims over it stand today.",
    record: ["depoian"],
  },
  {
    slug: "clubman-talc",
    name: "Clubman talc",
    aliases: "Clubman Pinaud",
    kind: "barber",
    who: "We haven't confirmed where claims over it stand today.",
    record: ["depoian"],
  },
  {
    slug: "mennen-shave-talc",
    name: "Mennen Shave Talc",
    kind: "mens",
    who: "We haven't confirmed where claims over it stand today.",
    record: ["depoian"],
  },
  {
    slug: "avon-powder",
    name: "Avon powders",
    aliases: "Avon talc dusting powder Night Magic",
    kind: "body",
    company: "avon",
    record: ["chapman"],
  },
  {
    slug: "jean-nate",
    name: "Jean Naté",
    aliases: "Jean Nate",
    kind: "body",
    company: "revlon",
    facts: [
      {
        when: "February 2020",
        what: "A New York woman with mesothelioma named Jean Naté in her lawsuit.",
        now: "That is a claim, not a finding. We could not find how it ended.",
        source: {
          name: "Asbestos.com",
          url: "https://www.asbestos.com/news/2020/02/26/revlon-talc-mesothelioma/",
        },
      },
    ],
  },
  {
    slug: "desert-flower",
    name: "Desert Flower",
    kind: "body",
    who: "We haven't confirmed where claims over it stand today.",
    record: ["nemeth"],
  },
  {
    slug: "store-brand-powder",
    name: "Store-brand powder",
    aliases: "Target Walmart Walgreens Equate Up and Up own brand generic medicated body powder",
    kind: "body",
    record: ["heyer"],
    who: "A store's own brand is often made by another company. In the Minnesota case, one of the five companies was Vi-Jon. A news report says it made powder for Walgreens, Walmart (Equate) and Target (Up & Up).",
  },
];

export const powderBySlug = (slug: string) => POWDERS.find((p) => p.slug === slug);
