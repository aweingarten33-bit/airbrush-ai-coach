import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { ListenButton } from "@/components/listen";
import { RECORD_TRACK } from "@/lib/listen";
import { RecordStatus } from "@/components/record-status";
import { meta, NextLink, SiteFooter } from "@/components/site";
import { useRecord } from "@/lib/use-record";
import { filterRecord, KIND_LABELS, type RecordKind } from "@/content/record";

const KINDS = Object.keys(KIND_LABELS) as RecordKind[];

export const Route = createFileRoute("/record")({
  validateSearch: (s: Record<string, unknown>): { kind?: RecordKind } => {
    const kind = KINDS.find((k) => k === s["kind"]);
    return kind ? { kind } : {};
  },
  head: () =>
    meta(
      "The Talc Record | Big talc cases and what happened next | TalcAndMeso",
      "Talc verdicts, court rulings, studies and FDA action, each with its date, its source and where it stands now.",
    ),
  component: RecordPage,
});

function RecordPage() {
  const { record, checked, automatic } = useRecord();
  const { kind } = Route.useSearch();
  const hash = useRouterState({ select: (s) => s.location.hash });
  return (
    <div className="page">
      <div className="mx-auto max-w-6xl px-5 pb-10">
        <h1 className="hero-title">The Talc Record</h1>
        <p className="mt-5 max-w-2xl text-xl leading-snug">
          What was announced, and where it stands now. Verdicts that were cut, cases the company
          won, and studies still in dispute are all here.
        </p>
        <p className="mt-3 text-muted-foreground">
          {automatic ? "Last checked automatically" : "Checked"} {checked}. Compiled mostly from
          news reports; court records may be newer. These are reports about other people, not
          results our sponsor is claiming. Past results do not predict another case.
        </p>
        <ListenButton
          track={RECORD_TRACK}
          label="Listen to the Talc Record"
          className="pill pill-solid no-print mt-6"
        />
        <nav aria-label="Filter the record" className="mt-7 flex flex-wrap gap-2">
          <Link to="/record" className="pill" data-active={kind ? "false" : "true"}>
            Everything
          </Link>
          {KINDS.map((k) => (
            <Link
              key={k}
              to="/record"
              search={{ kind: k }}
              className="pill"
              data-active={kind === k ? "true" : "false"}
            >
              {KIND_LABELS[k]}
            </Link>
          ))}
        </nav>
        <ol className="mt-8 border-t border-dotted border-foreground/70">
          {filterRecord(record, kind).map((r) => (
            <li
              key={r.id}
              id={r.id}
              className="record-row"
              {...(hash === r.id ? { "data-found": "true" } : {})}
            >
              <p className="text-muted-foreground">{r.shown}</p>
              <div>
                <h2 className="text-3xl">{r.title}</h2>
                <p className="mt-1 text-lg">{r.headline}</p>
                <p className="mt-1 text-muted-foreground">
                  {r.disease === "both"
                    ? "Mesothelioma and ovarian cancer"
                    : r.disease === "ovarian"
                      ? "Ovarian cancer"
                      : "Mesothelioma"}
                </p>
              </div>
              <div>
                <RecordStatus status={r.status} />
                <p className="mt-2">{r.now}</p>
                <ListenButton
                  track={{ title: r.title, source: { kind: "entry", id: r.id } }}
                  className="no-print mr-5 inline-flex min-h-11 items-center gap-1.5 underline underline-offset-4"
                />
                <a
                  href={r.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex min-h-11 items-center gap-1.5 underline underline-offset-4"
                >
                  {r.source.name} <ArrowUpRight className="h-4 w-4" aria-hidden />
                </a>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="mx-auto max-w-6xl px-5 pb-6">
        <NextLink to="/family-support" label="Family Support" />
      </div>
      <SiteFooter />
    </div>
  );
}
