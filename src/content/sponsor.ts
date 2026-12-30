// Who pays for the site. Said three times and no more: one small line on top of every page, one line beside
// every way to get in touch, and the full notice in the footer. The name is in the footer, on About and on the form.
// Read from samndan.com on 29 December 2026.
export const SPONSOR = {
  /**
   * Turn on only after the firm has approved the use of its name, phone number and the wording, in writing.
   * While false: a preview banner shows, search engines are told not to index, and the form does not send.
   */
  approved: false as boolean,
  firm: "Meirowitz & Wasserberg, LLP",
  /** Lawyer advertising rules ask for one responsible lawyer by name. Fine print and the form only. */
  attorney: "Jason Yampolsky",
  /** The firm confirms this, and its street address, before launch. */
  office: "Philadelphia, Pennsylvania",
  phone: "866-616-9379",
  phoneHref: "tel:+18666169379",
  website: "https://www.samndan.com/",
} as const;

/** How the site speaks of its sponsor anywhere a person is reading or listening. */
export const SPONSOR_PLAIN = "the law firm that pays for this site";

export const DISCLOSURE = `Attorney advertising. TalcAndMeso is sponsored by a lawyer at ${SPONSOR.firm}, ${SPONSOR.office}, ${SPONSOR.phone}. Responsible attorney: ${SPONSOR.attorney}. TalcAndMeso is not a law firm, a medical provider, a charity or a government agency, and it does not recommend or rate lawyers. You can choose any lawyer. Nothing here is legal or medical advice, and using this site or sending a form does not create an attorney-client relationship. Prior results do not guarantee a similar outcome.`;

/** Fill these in before launch. A test stops the site from being switched on while any is blank. */
export const OPERATOR = { name: "", email: "", keepsFor: "" };
export const blank = (v: string) => v || "[to be filled in before launch]";

/** Everyone who receives anything a visitor types or says. Keep it true to the code. */
export const SERVICES = [
  {
    name: "Cloudflare",
    gets: "Questions you send to the AI helper, and your voice if you ask out loud. Its AI answers them.",
  },
  {
    name: "Supabase",
    gets: "What you send to the law firm. It stores it for us. It gets nothing else.",
  },
  { name: "Resend", gets: "The same message, so it can email it to the law firm." },
  {
    name: "YouTube",
    gets: "Knows you played a video, but only after you press play on one.",
  },
] as const;
