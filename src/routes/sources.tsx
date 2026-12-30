import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Search, X } from "lucide-react";
import { useState } from "react";

import { meta, Panel, SiteFooter } from "@/components/site";
import { GUIDE_LIST } from "@/content/guides";
import { SOURCES, type SourceId } from "@/content/sources";

export const Route = createFileRoute("/sources")({
  head: () =>
    meta(
      "Sources | TalcAndMeso",
      "Every outside source cited in the TalcAndMeso guides, from the American Cancer Society to the federal court docket, with the guides that use it.",
    ),
  component: Sources,
});

const entries = (Object.keys(SOURCES) as SourceId[])
  .map((id) => ({ id, ...SOURCES[id], guides: GUIDE_LIST.filter((g) => g.sources.includes(id)) }))
  .sort((a, b) => a.publisher.localeCompare(b.publisher));

function Sources() {
  const [q, setQ] = useState("");
  const [expanded, setExpanded] = useState<SourceId | null>("acs");
  const needle = q.trim().toLowerCase();
  const shown = entries.filter(
    (e) => !needle || `${e.publisher} ${e.title} ${e.note}`.toLowerCase().includes(needle),
  );
  const letters = [...new Set(shown.map((e) => e.publisher.charAt(0).toUpperCase()))];

  return (
    <Panel>
      <div className="mx-auto max-w-4xl px-5 pb-32 pt-20 md:pt-16">
        <h1 className="mb-8 text-5xl text-navy-deep md:text-6xl">Every source we cite</h1>
        <label className="flex max-w-md items-center gap-2 border-b border-dotted border-foreground/30 pb-2 text-lg text-muted-foreground focus-within:text-foreground">
          <Search className="h-4 w-4 shrink-0" />
          <span className="sr-only">Search in sources</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search in Sources"
            className="min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
          />
        </label>

        {shown.length === 0 ? <p className="mt-10 text-lg">No source matches “{q}”.</p> : null}

        {letters.map((letter) => (
          <section key={letter} className="mt-8 grid grid-cols-[2rem_minmax(0,1fr)] gap-x-2">
            <h2 className="pt-1 font-sans text-xs tracking-widest text-muted-foreground">
              {letter}
            </h2>
            <ul>
              {shown
                .filter((e) => e.publisher.charAt(0).toUpperCase() === letter)
                .map((e) => {
                  const isOpen = expanded === e.id;
                  return (
                    <li key={e.id} className="py-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setExpanded(isOpen ? null : e.id)}
                          className={`text-left text-xl leading-tight transition-colors md:text-2xl ${isOpen ? "font-medium text-foreground" : "text-foreground/75 hover:text-foreground"}`}
                        >
                          {e.publisher}
                        </button>
                        {isOpen ? (
                          <button
                            type="button"
                            onClick={() => setExpanded(null)}
                            aria-label="Collapse source"
                            className="text-foreground/60 hover:text-foreground"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        ) : null}
                      </div>
                      {isOpen ? (
                        <div className="mt-3 mb-5 max-w-xl space-y-2.5 border-b border-dotted border-foreground/35 pb-5">
                          <a
                            href={e.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm font-medium underline underline-offset-4"
                          >
                            Open the source <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                          <p className="font-serif text-lg leading-snug">{e.title}</p>
                          <p className="text-sm leading-relaxed text-muted-foreground">{e.note}</p>
                          {e.guides.length > 0 ? (
                            <div className="pt-1">
                              <p className="text-sm text-muted-foreground">Cited in</p>
                              <div className="mt-1.5 flex flex-wrap gap-2">
                                {e.guides.map((g) => (
                                  <Link
                                    key={g.slug}
                                    to="/$slug"
                                    params={{ slug: g.slug }}
                                    className="inline-flex items-center gap-1 text-sm underline underline-offset-4"
                                  >
                                    {g.title} <ArrowRight className="h-3.5 w-3.5" />
                                  </Link>
                                ))}
                              </div>
                            </div>
                          ) : null}
                        </div>
                      ) : null}
                    </li>
                  );
                })}
            </ul>
          </section>
        ))}
      </div>
      <SiteFooter />
    </Panel>
  );
}
