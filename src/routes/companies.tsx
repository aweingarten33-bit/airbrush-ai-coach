import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, ChevronDown, Search } from "lucide-react";

import barber from "@/assets/containers/barber.webp";
import baby from "@/assets/containers/baby.webp";
import body from "@/assets/containers/body.webp";
import compact from "@/assets/containers/compact.webp";
import foot from "@/assets/containers/foot.webp";
import loose from "@/assets/containers/loose.webp";
import mens from "@/assets/containers/mens.webp";
import { openAsk } from "@/components/ask";
import { ListenButton } from "@/components/listen";
import { meta, NextLink, SiteFooter } from "@/components/site";
import { COMPANIES, COMPANIES_CHECKED, COMPANY_LABELS } from "@/content/companies";
import { powderBySlug } from "@/content/powders";
import { SOURCES } from "@/content/sources";
import { COMPANIES_TRACK } from "@/lib/listen";

export const Route = createFileRoute("/companies")({
  head: () =>
    meta(
      "Which talc companies can you claim against? | TalcAndMeso",
      "Johnson & Johnson, Avon, Colgate, Revlon and others: which can be sued over mesothelioma, which have a trust, and which are in bankruptcy.",
    ),
  component: Companies,
});

// The pictures are invented and carry no brand: only the captions name real products, in plain text.
// Name a product here only if a case or a company above is about it.
const LABEL_TIP = "Many brands. Look for “talc” in the ingredients.";
const LOOKS = [
  {
    group: "Used by everyone",
    items: [
      { src: baby, kind: "Baby powder", names: ["johnsons-baby-powder"] },
      { src: foot, kind: "Foot powder", names: ["dr-scholls-foot-powder"] },
    ],
  },
  {
    group: "Mostly sold to women",
    items: [
      {
        src: body,
        kind: "Body powder",
        names: [
          "gold-bond",
          "shower-to-shower",
          "cashmere-bouquet",
          "jean-nate",
          "desert-flower",
          "avon-powder",
          "store-brand-powder",
        ],
      },
      { src: loose, kind: "Loose face powder", names: LABEL_TIP },
      { src: compact, kind: "Pressed powder", names: LABEL_TIP },
    ],
  },
  {
    group: "Mostly sold to men",
    items: [
      { src: mens, kind: "Men's talc", names: ["old-spice-talc", "mennen-shave-talc"] },
      { src: barber, kind: "Barbershop talc", names: ["clubman-talc"] },
    ],
  },
];

const NAMED_IN = [
  {
    label: "Insurance Journal, 2016: Clubman, Old Spice and Mennen",
    url: "https://www.insurancejournal.com/news/west/2016/10/27/430707.htm",
  },
  {
    label: "Fortune, 2017: Johnson's Baby Powder and Shower to Shower, in an ovarian cancer case",
    url: "https://fortune.com/2017/10/17/johnson-and-johnson-wins-reversal-talc-cancer-risks/",
  },
  {
    label: "Asbestos.com, 2020: Jean Naté, named in a complaint",
    url: "https://www.asbestos.com/news/2020/02/26/revlon-talc-mesothelioma/",
  },
  { label: "Law360: Dr. Scholl's foot powder", url: "https://www.law360.com/articles/2468063" },
  { label: "Law360: Avon", url: "https://www.law360.com/articles/2441010" },
];

// CDC: 47,973 men and 15,647 women, 2003 to 2022. Moline 2023: 42 men and 124 women.
const SPLIT = [
  { who: "New US mesothelioma cases, 2003 to 2022", men: 75, source: SOURCES.cdcStats },
  { who: "166 talc powder users from legal cases", men: 25, source: SOURCES.moline },
];

function Companies() {
  return (
    <div className="page">
      <div className="mx-auto max-w-6xl px-5 pb-16">
        <h1 className="hero-title">Which company made it?</h1>
        <p className="mt-5 max-w-2xl text-xl leading-snug">
          Some talc companies can be sued. One has a trust that is taking claims. Others are in
          bankruptcy. This is where each one stands for someone with mesothelioma.
        </p>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Checked {COMPANIES_CHECKED}, mostly from company reports, trust pages and news. This can
          change in a day. Being listed here does not mean a company did anything wrong.
        </p>
        <ListenButton track={COMPANIES_TRACK} className="pill no-print mt-6" />

        <section id="looks" className="mt-12 scroll-mt-36">
          <h2 className="text-4xl">What kind did you use?</h2>
          <p className="mt-3 max-w-2xl text-lg">
            The pictures are made up. They do not show the real products. The names below them have
            come up in talc cases. The companies that own these names have no tie to this site. If
            none looks familiar, that's fine. Go by what you truly remember.
          </p>
          <button
            type="button"
            onClick={() => openAsk("powder")}
            className="ask-form mt-6 max-w-xl"
          >
            <Search className="ml-2 h-5 w-5 shrink-0" aria-hidden /> Look up your powder
          </button>
          {LOOKS.map((g) => (
            <div key={g.group} className="mt-9">
              <h3 className="text-2xl">{g.group}</h3>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3">
                {g.items.map((l) => (
                  <li key={l.kind}>
                    <img
                      src={l.src}
                      alt={`Made-up example of a ${l.kind.toLowerCase()} container`}
                      width={800}
                      height={800}
                      loading="lazy"
                      className="aspect-square w-full rounded-2xl object-cover"
                    />
                    <h4 className="mt-3 text-xl">{l.kind}</h4>
                    <p className="text-muted-foreground">Made-up picture</p>
                    {typeof l.names === "string" ? (
                      <p className="mt-1">{l.names}</p>
                    ) : (
                      <ul className="mt-1">
                        {l.names.map((slug) => (
                          <li key={slug}>
                            <Link
                              to="/powders/$slug"
                              params={{ slug }}
                              className="inline-block py-1.5 underline underline-offset-4"
                            >
                              {powderBySlug(slug)?.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="mt-6 max-w-2xl text-muted-foreground">
            Being named does not mean a product had asbestos in it. Some of these names come only
            from claims, and some awards were later thrown out. Several are no longer sold, or are
            now made without talc.
          </p>
          <details className="faq mt-4 max-w-2xl">
            <summary>
              Where these names come from <ChevronDown className="h-5 w-5" aria-hidden />
            </summary>
            <ul className="space-y-2 pb-4">
              {NAMED_IN.map((n) => (
                <li key={n.url}>
                  <a
                    href={n.url}
                    target="_blank"
                    rel="noreferrer"
                    className="underline underline-offset-4"
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </section>

        <section id="men-and-women" className="mt-14 max-w-2xl scroll-mt-36">
          <h2 className="text-4xl">Men or women: who gets it?</h2>
          <p className="mt-3 text-lg">
            Overall, about 3 in 4 people with mesothelioma are men, and many of them were around
            asbestos at work. In the largest study we found of patients who used talc powder, it
            flips: about 3 in 4 were women. Those patients came from legal cases, so this does not
            show that talc harms women more often.
          </p>
          <dl className="mt-6 space-y-6">
            {SPLIT.map((s) => (
              <div key={s.who}>
                <dt>{s.who}</dt>
                <dd className="mt-2">
                  <div className="flex justify-between font-semibold">
                    <span>Men {s.men}%</span>
                    <span>Women {100 - s.men}%</span>
                  </div>
                  <div aria-hidden="true" className="mt-1 flex h-4 gap-1">
                    <span className="rounded-l-full bg-primary" style={{ width: `${s.men}%` }} />
                    <span className="flex-1 rounded-r-full bg-[#f4b740]" />
                  </div>
                  <a
                    href={s.source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block text-muted-foreground underline underline-offset-4"
                  >
                    {s.source.publisher}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-muted-foreground">
            The talc study is one group of patients, not a count of everyone. 44 of the 166 also had
            other asbestos exposure that was possible, likely or definite. It can't tell you your
            own risk. National figures cover 2003 to 2022.
          </p>
        </section>

        <h2 className="mt-14 text-4xl">Where each company stands</h2>
        <ol className="mt-8 border-t border-dotted border-foreground/70">
          {COMPANIES.map((c) => (
            <li key={c.id} id={c.id} className="record-row">
              <p className="text-muted-foreground">Last confirmed {c.confirmed}</p>
              <div>
                <h3 className="text-3xl">{c.name}</h3>
                <p className="mt-1 text-muted-foreground">{c.known}</p>
              </div>
              <div>
                <span
                  className="status"
                  data-tone={
                    c.status === "sue" || c.status === "trust"
                      ? "stands"
                      : c.status === "closed"
                        ? "cut"
                        : "open"
                  }
                >
                  {COMPANY_LABELS[c.status]}
                </span>
                <p className="mt-2">{c.now}</p>
                <a
                  href={c.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex min-h-11 items-center gap-1.5 underline underline-offset-4"
                >
                  {c.source.name} <ArrowUpRight className="h-4 w-4" aria-hidden />
                </a>
              </div>
            </li>
          ))}
        </ol>
        <section className="mt-12 max-w-2xl rounded-3xl bg-paper p-7">
          <h2 className="text-3xl">Three things to know</h2>
          <ul className="mt-4 space-y-3 text-lg">
            <li>
              If you used more than one powder, one bankrupt company may not be the end of it.
            </li>
            <li>A bankrupt company can have its own cut-off date, separate from your state's.</li>
            <li>
              State deadlines still run, and some are as short as one year.{" "}
              <Link
                to="/$slug"
                params={{ slug: "legal-rights" }}
                hash="deadlines"
                className="underline underline-offset-4"
              >
                How deadlines work
              </Link>
            </li>
          </ul>
        </section>
      </div>
      <div className="mx-auto max-w-6xl px-5 pb-6">
        <NextLink to="/record" label="Big verdicts, and what happened next" />
      </div>
      <SiteFooter />
    </div>
  );
}
