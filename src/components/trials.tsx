import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight } from "lucide-react";
import { useState, type FormEvent } from "react";

import { listTrials } from "@/lib/studio.functions";

/** Recruiting trials, read from ClinicalTrials.gov when the page is opened. Nobody has to keep this list up to date. */
export function RecruitingNow() {
  const run = useServerFn(listTrials);
  const [typed, setTyped] = useState("");
  const [place, setPlace] = useState("");
  const q = useQuery({
    queryKey: ["trials", place],
    queryFn: () => run({ data: { place } }),
    staleTime: 3_600_000,
    retry: false,
  });
  const trials = q.data?.ok ? q.data.trials : null;
  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setPlace(typed.trim());
  }
  return (
    <section id="recruiting" className="no-print mt-14 scroll-mt-36">
      <h2 className="text-3xl">Trials recruiting now</h2>
      <p className="mt-2">
        Read live from ClinicalTrials.gov. Your care team has to confirm whether one fits.
      </p>
      <form onSubmit={onSubmit} className="ask-form">
        <label htmlFor="trial-place" className="sr-only">
          City or state
        </label>
        <input
          id="trial-place"
          value={typed}
          maxLength={60}
          onChange={(e) => setTyped(e.target.value)}
          placeholder="City or state"
          className="min-h-11 min-w-0 flex-1 bg-transparent text-[1.0625rem] outline-none placeholder:text-muted-foreground"
        />
        <button type="submit" className="pill pill-solid">
          Find
        </button>
      </form>
      <div aria-live="polite" className="mt-3">
        {q.isPending ? <p className="text-muted-foreground">Checking…</p> : null}
        {!q.isPending && !trials ? (
          <p>
            The list didn't load. You can search it yourself at{" "}
            <a
              href="https://clinicaltrials.gov/search?cond=mesothelioma&aggFilters=status:rec"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              ClinicalTrials.gov
            </a>
            .
          </p>
        ) : null}
        {trials?.length === 0 ? (
          <p>
            No recruiting mesothelioma trials came back{place ? ` for ${place}` : ""}. Try a nearby
            city or state.
          </p>
        ) : null}
        <ul>
          {trials?.map((t) => (
            <li key={t.id} className="dotted-b">
              <a
                href={`https://clinicaltrials.gov/study/${t.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start justify-between gap-4 py-4"
              >
                <span>
                  <span className="block font-semibold group-hover:underline">{t.title}</span>
                  <span className="mt-1 block text-muted-foreground">
                    {[t.phase, t.places].filter(Boolean).join(" · ")}
                  </span>
                </span>
                <ArrowUpRight className="mt-1 h-5 w-5 shrink-0" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
