import { createFileRoute, Link } from "@tanstack/react-router";

import { meta, NextLink, SiteFooter } from "@/components/site";
import { GUIDE_LIST } from "@/content/guides";
import { WORDS } from "@/content/words";

export const Route = createFileRoute("/words")({
  head: () =>
    meta(
      "Talc and mesothelioma words in plain English | TalcAndMeso",
      "Pleura, epithelioid, HIPEC, contingency fee: the hard words in a mesothelioma diagnosis or a talc case, explained in a sentence each.",
    ),
  component: Words,
});

function Words() {
  return (
    <div className="page">
      <div className="mx-auto max-w-4xl px-5 pb-16">
        <h1 className="hero-title">Plain words</h1>
        <p className="mt-5 max-w-2xl text-xl leading-snug">
          Doctors and lawyers use a lot of hard words. Here is what they mean, one sentence at a
          time.
        </p>
        <dl className="mt-10 border-t border-dotted border-foreground/70">
          {WORDS.map((w) => (
            <div
              key={w.id}
              id={w.id}
              className="dotted-b grid scroll-mt-36 gap-1 py-5 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-6"
            >
              <dt className="font-serif text-2xl leading-tight">{w.word}</dt>
              <dd className="text-lg">
                {w.means}{" "}
                <Link
                  to="/$slug"
                  params={{ slug: w.slug }}
                  hash={w.hash}
                  className="text-muted-foreground underline underline-offset-4"
                >
                  {GUIDE_LIST.find((g) => g.slug === w.slug)?.title}
                </Link>
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="mx-auto max-w-6xl px-5 pb-6">
        <NextLink to="/talc-and-mesothelioma" label="Talc and mesothelioma" />
      </div>
      <SiteFooter />
    </div>
  );
}
