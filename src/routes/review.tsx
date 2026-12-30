import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, Check, X } from "lucide-react";
import { useEffect, useState } from "react";

import { RecordStatus } from "@/components/record-status";
import { decideReview, getReview, type ReviewItem } from "@/lib/record.functions";

// Opened from the owner's email. The secret sits after the #, so it never reaches a server log.
export const Route = createFileRoute("/review")({
  head: () => ({
    meta: [
      { title: "Review an update | TalcAndMeso" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
  component: Review,
});

const SAID = {
  live: "This is live on the site.",
  skipped: "This is not on the site.",
  pending: "Waiting for you. It is not on the site yet.",
} as const;

function Review() {
  const load = useServerFn(getReview);
  const decide = useServerFn(decideReview);
  const [key, setKey] = useState<{ id: string; token: string } | null>(null);
  const [item, setItem] = useState<ReviewItem | undefined>(undefined);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const [id = "", token = ""] = window.location.hash.slice(1).split(".");
    if (!/^[a-z0-9-]{1,100}$/.test(id) || !/^[a-f0-9]{64}$/.test(token)) {
      setItem(null);
      return;
    }
    setKey({ id, token });
    load({ data: { id, token } }).then(setItem, () =>
      setProblem("This could not be loaded. Please open the link again in a moment."),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function choose(state: "live" | "skipped") {
    if (!key || !item) return;
    setBusy(true);
    setProblem("");
    try {
      const res = await decide({ data: { ...key, state } });
      if (res.ok) setItem({ ...item, state });
      else setProblem("That did not save. Please try again.");
    } catch {
      setProblem("That did not save. Please try again.");
    }
    setBusy(false);
  }

  return (
    <div className="page mx-auto max-w-2xl px-5 pb-32">
      <h1 className="text-4xl text-navy-deep md:text-5xl">Review an update</h1>
      {item === undefined && !problem ? <p className="mt-5">Loading…</p> : null}
      {item === null ? (
        <p className="mt-5 text-lg">That link isn't valid. Open it straight from the email.</p>
      ) : null}
      {item ? (
        <>
          <p role="status" className="mt-4 text-lg font-semibold">
            {SAID[item.state]}
          </p>
          <div className="mt-5 rounded-3xl bg-sheet-white p-6 shadow-card">
            <p className="text-muted-foreground">{item.entry.shown}</p>
            <h2 className="mt-1 text-3xl">{item.entry.title}</h2>
            <p className="mt-1 text-lg">{item.entry.headline}</p>
            <div className="mt-4">
              <RecordStatus status={item.entry.status} />
            </div>
            <p className="mt-2 text-lg">{item.entry.now}</p>
            <a
              href={item.entry.source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4"
            >
              Read the source: {item.entry.source.name} <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            {item.state !== "live" ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void choose("live")}
                className="pill pill-solid"
              >
                <Check className="h-4 w-4" /> Approve
              </button>
            ) : null}
            {item.state !== "skipped" ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void choose("skipped")}
                className="pill"
              >
                <X className="h-4 w-4" /> {item.state === "live" ? "Take it down" : "Skip"}
              </button>
            ) : null}
          </div>
        </>
      ) : null}
      {problem ? (
        <p role="alert" className="mt-4 text-destructive">
          {problem}
        </p>
      ) : null}
    </div>
  );
}
