import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowUpRight, ChevronRight } from "lucide-react";

import { POWDER_PICTURES } from "@/components/powder-names";
import { RecordStatus } from "@/components/record-status";
import { meta, NextLink, SiteFooter } from "@/components/site";
import { COMPANIES, COMPANY_LABELS } from "@/content/companies";
import { powderBySlug, POWDERS } from "@/content/powders";
import { SPONSOR_PLAIN } from "@/content/sponsor";
import { useRecord } from "@/lib/use-record";

export const Route = createFileRoute("/powders/$slug")({
  loader: ({ params }) => {
    const powder = powderBySlug(params.slug);
    if (!powder) throw notFound();
    return { name: powder.name };
  },
  head: ({ loaderData }) =>
    meta(
      `${loaderData?.name ?? "Talc powders"} and mesothelioma | TalcAndMeso`,
      `What juries, courts and the FDA have said about ${loaderData?.name ?? "talc powders"} and mesothelioma, with where each case stands now.`,
    ),
  component: PowderPage,
});

function PowderPage() {
  const { slug } = Route.useParams();
  const { record } = useRecord();
  const powder = powderBySlug(slug);
  if (!powder) return null;
  const maker = COMPANIES.find((c) => c.id === powder.company);
  const cases = record.filter((r) => powder.record?.includes(r.id));
  const picture = POWDER_PICTURES[powder.kind];
  const next = POWDERS[(POWDERS.indexOf(powder) + 1) % POWDERS.length] ?? powder;

  return (
    <div className="page">
      <article className="mx-auto max-w-4xl px-5 pb-10">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-[0.9375rem] text-muted-foreground"
        >
          <Link to="/" className="underline-offset-4 hover:underline">
            Home
          </Link>
          <ChevronRight className="h-4 w-4" aria-hidden />
          <Link to="/companies" className="underline-offset-4 hover:underline">
            Which company made it?
          </Link>
        </nav>
        <div className="mt-4 grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_17rem]">
          <div>
            <h1 className="text-5xl text-navy-deep md:text-7xl">
              <span style={{ viewTransitionName: `powder-${powder.slug}` }}>{powder.name}</span>
            </h1>
            <p className="mt-5 font-serif text-2xl leading-snug">
              If you used it for years, here's what juries, courts and the FDA have said, and where
              each one stands now.
            </p>
          </div>
          <figure className="max-w-[17rem]">
            <img
              src={picture.src}
              alt={`Made-up example of a ${picture.kind} container`}
              width={800}
              height={800}
              className="aspect-square w-full rounded-2xl object-cover"
            />
            <figcaption className="mt-2 text-[0.9375rem] text-muted-foreground">
              Made-up picture, not the real product
            </figcaption>
          </figure>
        </div>

        <h2 className="mt-12 text-4xl">What the records show</h2>
        <ul className="mt-5 border-t border-dotted border-foreground/70">
          {cases.map((r) => (
            <li key={r.id} className="dotted-b py-6">
              <p className="text-muted-foreground">
                {r.shown} · {r.title}
              </p>
              <p className="mt-1 font-serif text-2xl leading-tight">{r.headline}</p>
              <p className="mt-3">
                <RecordStatus status={r.status} />
              </p>
              <p className="mt-2 text-lg">{r.now}</p>
              <Source {...r.source} />
            </li>
          ))}
          {powder.facts?.map((f) => (
            <li key={f.when} className="dotted-b py-6">
              <p className="text-muted-foreground">{f.when}</p>
              <p className="mt-1 font-serif text-2xl leading-snug">{f.what}</p>
              <p className="mt-2 text-lg">{f.now}</p>
              <Source {...f.source} />
            </li>
          ))}
        </ul>

        <h2 className="mt-12 text-4xl">What this does and doesn't mean</h2>
        <p className="mt-4 text-lg">
          Using it doesn't mean you will get sick, and it doesn't mean your container had asbestos
          in it. You can't tell by looking. If you have mesothelioma, or symptoms that worry you,
          tell your doctor the name of the powder and about how many years you used it.
        </p>

        <h2 className="mt-12 text-4xl">Who answers for it</h2>
        {maker ? (
          <p className="mt-4 text-lg">
            <Link
              to="/companies"
              hash={maker.id}
              className="font-semibold underline underline-offset-4"
            >
              {maker.name}
            </Link>
            : {COMPANY_LABELS[maker.status].toLowerCase()}. {maker.now}
          </p>
        ) : null}
        {powder.who ? <p className="mt-4 text-lg">{powder.who}</p> : null}

        <section className="mt-12 rounded-3xl bg-paper p-7">
          <h2 className="text-3xl">If you or someone you love has mesothelioma</h2>
          <ul className="mt-4 space-y-3 text-lg">
            <li>
              Every state has a time limit for a claim. Some are as short as one year.{" "}
              <Link
                to="/$slug"
                params={{ slug: "legal-rights" }}
                hash="deadlines"
                className="underline underline-offset-4"
              >
                How deadlines work
              </Link>
            </li>
            <li>
              You don't need the old container. Start with what you truly remember: the name, the
              years, and where you used it.
            </li>
            <li>
              Most lawyers who take these cases are paid a share only if you win.{" "}
              <Link
                to="/$slug"
                params={{ slug: "legal-rights" }}
                className="underline underline-offset-4"
              >
                What it costs
              </Link>
            </li>
            <li>
              Writing it down is free, and it stays on your device unless you choose to send it to{" "}
              {SPONSOR_PLAIN}.
            </li>
          </ul>
        </section>
        <p className="mt-8 text-[0.9375rem] text-muted-foreground">
          These are other people's cases, not our sponsor's results. Past results do not predict
          another case.
        </p>
        <NextLink to={`/powders/${next.slug}`} label={next.name} />
      </article>
      <SiteFooter />
    </div>
  );
}

function Source({ name, url }: { name: string; url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-2 inline-flex min-h-11 items-center gap-1.5 underline underline-offset-4"
    >
      {name} <ArrowUpRight className="h-4 w-4" aria-hidden />
    </a>
  );
}
