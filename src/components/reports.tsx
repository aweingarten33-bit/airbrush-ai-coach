import * as Dialog from "@radix-ui/react-dialog";
import { useServerFn } from "@tanstack/react-start";
import { Check, Copy, Loader, Printer, X } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";

import { ListenButton } from "@/components/listen";
import { CitedText } from "@/components/cited";
import { numberCites, stripTags, type Trial } from "@/lib/cite";
import { REPORT_FORMATS, type ReportFormat } from "@/lib/studio";
import { research } from "@/lib/studio.functions";
import { useRecord } from "@/lib/use-record";

type Step = { label: string; detail: string };

/** Pick a format, or describe your own and watch the research assistant work through it. */
export function Reports() {
  const run = useServerFn(research);
  const { record } = useRecord();
  const [question, setQuestion] = useState("");
  const [open, setOpen] = useState(false);
  const [steps, setSteps] = useState<Step[]>([]);
  const [report, setReport] = useState<{ text: string; trials: Trial[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [title, setTitle] = useState("Your report");
  const job = useRef(0);

  async function start(format: ReportFormat, q = "") {
    const mine = ++job.current;
    setTitle(
      q ? q.slice(0, 120) : (REPORT_FORMATS.find((f) => f.id === format)?.label ?? "Your report"),
    );
    setSteps([]);
    setReport(null);
    setError(null);
    setCopied(false);
    setOpen(true);
    try {
      let done = false;
      for await (const event of await run({ data: { format, question: q } })) {
        if (job.current !== mine) return;
        if (event.type === "step")
          setSteps((s) => [...s, { label: event.label, detail: event.detail }]);
        else {
          done = true;
          if (event.type === "report" && numberCites(event.text, event.trials, record).cites.length)
            setReport({ text: event.text, trials: event.trials });
          else if (event.type === "report")
            setError("Our pages don't cover that well enough for a report, so we won't guess.");
          else setError(event.error);
        }
      }
      if (!done && job.current === mine)
        setError("The connection dropped before the report was finished. Please try again.");
    } catch {
      if (job.current === mine)
        setError("The research assistant could not be reached. Please try again in a moment.");
    }
  }

  function describe(e: FormEvent) {
    e.preventDefault();
    if (question.trim().length >= 4) void start("custom", question.trim());
  }

  function close(next: boolean) {
    if (!next) job.current++;
    setOpen(next);
  }

  return (
    <>
      <div className="mt-3 grid gap-2">
        {REPORT_FORMATS.map((f) => (
          <button key={f.id} type="button" onClick={() => void start(f.id)} className="format">
            <b>{f.label}</b>
            <span>{f.blurb}</span>
          </button>
        ))}
      </div>
      <form onSubmit={describe} className="mt-4 rounded-2xl bg-paper p-4">
        <label htmlFor="report-ask" className="font-semibold">
          Or describe your own
        </label>
        <textarea
          id="report-ask"
          rows={3}
          maxLength={400}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Trials recruiting near Philadelphia, and what to ask about them"
          className="field mt-2"
        />
        <button
          type="submit"
          disabled={question.trim().length < 4}
          className="pill pill-solid mt-3 disabled:opacity-50"
        >
          Research this
        </button>
      </form>

      <Dialog.Root open={open} onOpenChange={close}>
        <Dialog.Portal>
          <Dialog.Overlay className="menu-veil fixed inset-0 z-50" />
          <Dialog.Content
            aria-describedby={undefined}
            className="ask-sheet max-w-3xl! p-6! md:p-9!"
          >
            <Dialog.Title className="kicker text-muted-foreground">
              {report ? "Written by AI from this site's sources" : "Working on your report"}
            </Dialog.Title>
            <Dialog.Close
              aria-label="Close report"
              className="masthead-icon-btn absolute right-3 top-3 no-print"
            >
              <X className="h-5 w-5" />
            </Dialog.Close>
            {report ? null : (
              <ol className="mt-4" aria-live="polite">
                {steps.map((s, i) => {
                  const running = i === steps.length - 1 && !error;
                  return (
                    <li key={i} className="step">
                      {error && i === steps.length - 1 ? (
                        <X className="mt-1 h-5 w-5 text-destructive" aria-hidden />
                      ) : running ? (
                        <Loader className="mt-1 h-5 w-5 motion-safe:animate-spin" aria-hidden />
                      ) : (
                        <Check className="mt-1 h-5 w-5 text-primary" aria-hidden />
                      )}
                      <span>
                        <b className="block">{s.label}</b>
                        <span className="text-muted-foreground">{s.detail}</span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}
            {error ? (
              <p
                role="alert"
                className="mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-destructive"
              >
                {error}
              </p>
            ) : null}
            {report ? (
              <div className="mt-4">
                <CitedText
                  text={report.text}
                  trials={report.trials}
                  onNavigate={() => close(false)}
                />
                <div className="no-print mt-8 flex flex-wrap gap-2">
                  <ListenButton
                    track={{ title, source: { kind: "text", text: report.text } }}
                    label="Make it a podcast"
                    onPlay={() => close(false)}
                  />
                  <button type="button" onClick={() => window.print()} className="pill">
                    <Printer className="h-4 w-4" /> Print
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void navigator.clipboard?.writeText(stripTags(report.text)).then(
                        () => setCopied(true),
                        () => undefined,
                      )
                    }
                    className="pill"
                  >
                    <Copy className="h-4 w-4" /> {copied ? "Copied" : "Copy"}
                  </button>
                </div>
                <p className="mt-4 text-sm text-muted-foreground">
                  AI can be wrong. Tap a number to check its source. This is general information,
                  not medical or legal advice.
                </p>
              </div>
            ) : null}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
