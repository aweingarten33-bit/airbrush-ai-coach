// Which talc companies can be claimed against today. Checked against court, company and trust pages through search on the date below.
export type CompanyStatus = "sue" | "trust" | "bankrupt" | "closed";
export const COMPANY_LABELS: Record<CompanyStatus, string> = {
  sue: "Can be sued in court",
  trust: "Claims go to a trust",
  bankrupt: "In bankruptcy, no open trust found",
  closed: "Probably closed to new claims",
};
export const COMPANIES_CHECKED = "December 29, 2026";

export type Company = {
  id: string;
  name: string;
  known: string;
  status: CompanyStatus;
  now: string;
  confirmed: string;
  source: { name: string; url: string };
};

export const COMPANIES: Company[] = [
  {
    id: "johnson-johnson",
    name: "Johnson & Johnson",
    known: "Johnson's Baby Powder, and Shower to Shower until 2012",
    status: "sue",
    now: "Mesothelioma cases are still being filed and tried. The $5.5 billion proposal is for ovarian cancer only.",
    confirmed: "December 2026",
    source: {
      name: "Company report to investors",
      url: "https://www.sec.gov/Archives/edgar/data/0000200406/000020040626000197/jnj-20260927.htm",
    },
  },
  {
    id: "colgate",
    name: "Colgate-Palmolive",
    known: "Cashmere Bouquet",
    status: "sue",
    now: "The company reported 561 talc cases pending. It disputes them.",
    confirmed: "September 2026",
    source: {
      name: "Company report to investors",
      url: "https://www.sec.gov/Archives/edgar/data/0000021665/000002166526000048/cl-20260930.htm",
    },
  },
  {
    id: "merck",
    name: "Merck",
    known: "Dr. Scholl's foot powder, during the years it owned the brand",
    status: "sue",
    now: "It was reported to face more than 600 cases, and it won the first trial in April 2026. Later juries that year put fault on Dr. Scholl's powder, including 60% in a November 2026 case that its side had settled before trial. The brand has had several owners, so a lawyer has to work out who answers for which years.",
    confirmed: "November 2026",
    source: {
      name: "Law360",
      url: "https://www.law360.com/articles/2468063",
    },
  },
  {
    id: "avon",
    name: "Avon Products",
    known: "Avon powders and cosmetics",
    status: "trust",
    now: "Avon went bankrupt. A trust began taking talc claims on November 30, 2026. Its rules give many people three years to file. But the money can run out, and only claims filed in the first year are sure to be reviewed. Some older claims may already be too late. There is a $500 filing fee, paid back if you accept an offer. Ask a lawyer soon.",
    confirmed: "December 2026",
    source: {
      name: "Avon trust rules",
      url: "https://www.avonliquidationtrust.com/wp-content/uploads/2026/10/Avon-Trust-Distribution-Procedures.pdf",
    },
  },
  {
    id: "imerys",
    name: "Imerys Talc America and Cyprus Mines",
    known: "Mined and supplied talc to many brands",
    status: "bankrupt",
    now: "A plan to pay claims is waiting for the court's decision. We found no ruling and no trust open yet.",
    confirmed: "December 2026",
    source: {
      name: "Law360 case page",
      url: "https://www.law360.com/cases/5ce719a64e4a6f35fe7f6f78/articles",
    },
  },
  {
    id: "whittaker",
    name: "Whittaker, Clark & Daniels",
    known: "Supplied talc to cosmetics makers",
    status: "bankrupt",
    now: "In October 2026 a judge approved a $535 million settlement, but we found no approved plan and no trust taking claims. A hearing on a claim deadline was listed for December 10, 2026. We could not find the result, so ask a lawyer to check.",
    confirmed: "December 2026",
    source: {
      name: "Law360 case page",
      url: "https://www.law360.com/cases/644af48b3c2cc2768664c185/articles",
    },
  },
  {
    id: "vanderbilt",
    name: "Vanderbilt Minerals",
    known: "Industrial talc, not cosmetic powder",
    status: "bankrupt",
    now: "It filed for bankruptcy in February 2026 and is now called Syracuse Minerals. Some people objected to its plan. A hearing was set for December 14, 2026, and we could not find the result.",
    confirmed: "December 2026",
    source: {
      name: "Law360 case page",
      url: "https://www.law360.com/cases/699646da30a1f3c3a4121a2c/articles",
    },
  },
  {
    id: "revlon",
    name: "Revlon",
    known: "Jean Naté and other powders",
    status: "closed",
    now: "Its trust stopped taking claims on February 29, 2024, and only people who had filed in the bankruptcy could use it. An appeal over later claims was argued in February 2026. We found no ruling.",
    confirmed: "March 2026",
    source: { name: "Old Revlon trust", url: "https://www.oldrevcotrust.com/" },
  },
];
