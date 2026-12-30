import { useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowRight, Check, Download, Printer } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

import { SPONSOR } from "@/content/sponsor";
import { CONSENT_WORDS, formProblems } from "@/lib/case-review";
import { submitCaseReview } from "@/lib/case-review.functions";
import {
  DIAGNOSED,
  EMPTY_STORY,
  HAVE,
  hasHistory,
  type Have,
  HISTORY_KEY,
  historyText,
  papersFor,
  parseHistory,
  type Story,
  storyParts,
  WHO,
  YES_NO,
} from "@/lib/history";
import { saveFile } from "@/lib/save-file";
import { pdfCanShow, storyPdf } from "@/lib/story-pdf";

const QUESTIONS = 6;
const REVIEW = QUESTIONS;
const SEND = QUESTIONS + 1;

function Choices({
  name,
  options,
  value,
  onPick,
}: {
  name: string;
  options: readonly string[];
  value: string;
  onPick: (v: string) => void;
}) {
  return (
    <div className="mt-5 grid gap-2">
      {options.map((o) => (
        <label key={o} className="choice">
          <input type="radio" name={name} checked={value === o} onChange={() => onPick(o)} /> {o}
        </label>
      ))}
    </div>
  );
}

/**
 * One question at a time, all of them optional, kept on the visitor's own device.
 * It never suggests a brand, a product or a year: prompting can plant false memories.
 */
export function StoryForm() {
  const [h, setH] = useState<Story>(EMPTY_STORY);
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const [said, setSaid] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    try {
      const saved = parseHistory(localStorage.getItem(HISTORY_KEY));
      setH(saved);
      if (hasHistory(saved)) setSaid("Your answers from last time are still here.");
    } catch {
      // Storage is off: the page still works until it is closed.
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      if (hasHistory(h)) localStorage.setItem(HISTORY_KEY, JSON.stringify(h));
      else localStorage.removeItem(HISTORY_KEY);
    } catch {
      // As above.
    }
  }, [h, ready]);
  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [step]);

  const set = (patch: Partial<Story>) => setH((v) => ({ ...v, ...patch }));
  function go(to: number) {
    moved.current = true;
    setSaid("");
    setStep(to);
  }
  function erase() {
    if (!window.confirm("Erase everything you wrote here?")) return;
    setH(EMPTY_STORY);
    go(0);
    setSaid("Erased.");
  }

  const title = (text: string) => (
    <h1
      ref={heading}
      tabIndex={-1}
      className="mt-3 text-4xl text-navy-deep outline-none md:text-5xl"
    >
      {text}
    </h1>
  );
  const area = (id: "powders" | "other" | "people", label: string, rows = 6) => (
    <textarea
      id={id}
      aria-label={label}
      rows={rows}
      maxLength={2500}
      value={h[id]}
      onChange={(e) => set({ [id]: e.target.value })}
      className="field mt-4"
    />
  );
  const about = (id: "told" | "died", label: string) => (
    <label className="mt-5 block text-lg">
      {label}
      <input
        value={h[id]}
        maxLength={80}
        onChange={(e) => set({ [id]: e.target.value })}
        className="field mt-1"
      />
      <span className="mt-1 block text-base text-muted-foreground">
        A month and year is enough.
      </span>
    </label>
  );

  const questions: ReactNode[] = [
    <>
      {title("Who is this about?")}
      <Choices name="who" options={WHO} value={h.who} onPick={(who) => set({ who })} />
    </>,
    <>
      {title("Has a doctor said it is mesothelioma?")}
      <Choices
        name="diagnosed"
        options={DIAGNOSED}
        value={h.diagnosed}
        onPick={(diagnosed) => set({ diagnosed })}
      />
      {h.diagnosed === "Yes" ? about("told", "About when did they say so?") : null}
      {h.who === "Someone who has died" ? about("died", "About when did they die?") : null}
    </>,
    <>
      {title("What powders were used, and about when?")}
      <p className="mt-3 text-lg">
        Use your own words. It can help to picture a bathroom or bedroom you knew well. If you don't
        know the name, say what it looked like.
      </p>
      {area("powders", "Powders used, and about when", 8)}
    </>,
    <>
      {title("Any other contact with asbestos?")}
      <p className="mt-3 text-lg">
        Some jobs, military service, old buildings, or a family member's work clothes. Doctors ask
        about this too.
      </p>
      <Choices
        name="contact"
        options={YES_NO}
        value={h.contact}
        onPick={(contact) => set({ contact })}
      />
      {h.contact && h.contact !== "No" ? (
        <>
          <p className="mt-5 text-lg">What do you remember?</p>
          {area("other", "Other contact with asbestos", 4)}
        </>
      ) : null}
    </>,
    <>
      {title("Who else remembers?")}
      <p className="mt-3 text-lg">
        Someone who saw the powder being used. A first name and how they know is enough.
      </p>
      {area("people", "Who else remembers", 4)}
    </>,
    <>
      {title("Which papers do you have?")}
      <p className="mt-3 text-lg">It is fine to have none.</p>
      <ul className="mt-5 grid gap-3">
        {papersFor(h).map((p) => (
          <li key={p.id} className="rounded-2xl bg-paper p-4">
            <fieldset>
              <legend className="font-semibold">{p.ask}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {(Object.keys(HAVE) as Have[]).map((k) => (
                  <label key={k} className="choice-small">
                    <input
                      type="radio"
                      name={p.id}
                      checked={h.papers[p.id] === k}
                      onChange={() => set({ papers: { ...h.papers, [p.id]: k } })}
                    />{" "}
                    {HAVE[k]}
                  </label>
                ))}
              </div>
              {h.papers[p.id] === "get" || h.papers[p.id] === "unsure" ? (
                <p className="mt-2 text-muted-foreground">{p.missing}</p>
              ) : null}
            </fieldset>
          </li>
        ))}
      </ul>
    </>,
  ];

  if (step === SEND) return <Send story={h} back={() => go(hasHistory(h) ? REVIEW : 0)} />;

  if (step === REVIEW)
    return (
      <section>
        <button type="button" onClick={() => go(REVIEW - 1)} className="form-back">
          <ArrowLeft className="h-5 w-5" aria-hidden /> Back
        </button>
        {title("Here is what you wrote")}
        <Answers story={h} onChange={go} />
        {hasHistory(h) ? (
          <Save story={h} />
        ) : (
          <p className="mt-6 text-lg">Nothing yet. You can go back, or just ask to be contacted.</p>
        )}
        <div className="mt-10 rounded-3xl bg-paper p-6">
          <h2 className="text-2xl">Want a lawyer to look at it?</h2>
          <p className="mt-2 text-lg">
            You can send this to {SPONSOR.firm}, the law firm that pays for this site. It's free,
            and you don't have to hire them.
          </p>
          <button type="button" onClick={() => go(SEND)} className="cta mt-5">
            Send it to the law firm
          </button>
          <p className="mt-4">
            Time limits can be as short as one year. Filling this in does not stop the clock.
          </p>
        </div>
        <button type="button" onClick={erase} className="form-link mt-6">
          Erase my answers
        </button>
      </section>
    );

  return (
    <section>
      {step === 0 ? (
        <>
          <p className="text-lg">
            Six short questions. Skip any of them. Your answers stay on this device, and you can
            print them for your doctor. Nothing goes to a law firm unless you send it at the end.
          </p>
          {said ? (
            <p role="status" className="mt-3 text-muted-foreground">
              {said}
            </p>
          ) : null}
        </>
      ) : (
        <button type="button" onClick={() => go(step - 1)} className="form-back">
          <ArrowLeft className="h-5 w-5" aria-hidden /> Back
        </button>
      )}
      <p className="mt-6 text-muted-foreground">
        {step + 1} of {QUESTIONS}
      </p>
      {questions[step]}
      <div className="mt-8 flex flex-wrap items-center gap-5">
        <button type="button" disabled={!ready} onClick={() => go(step + 1)} className="cta">
          {step === QUESTIONS - 1 ? "See my answers" : "Next question"}{" "}
          <ArrowRight className="h-5 w-5" aria-hidden />
        </button>
        <button type="button" onClick={() => go(step + 1)} className="form-link">
          Skip
        </button>
      </div>
      {step === 0 ? (
        <button type="button" onClick={() => go(SEND)} className="form-link mt-8">
          I'd rather just have someone contact me
        </button>
      ) : null}
      <p className="mt-10 border-t border-dotted border-foreground/60 pt-4 text-muted-foreground">
        Write only what you truly remember. If there is ever a lawsuit, notes like these may have to
        be shared with the other side. Anyone else who uses this device could see them.
        {hasHistory(h) ? (
          <>
            {" "}
            <button type="button" onClick={erase} className="underline underline-offset-4">
              Erase my answers
            </button>
          </>
        ) : null}
      </p>
    </section>
  );
}

const STEP_OF: Record<string, number> = {
  "Who this is about": 0,
  "Has a doctor said it is mesothelioma?": 1,
  "Powders used, and about when": 2,
  "Any other contact with asbestos": 3,
  "Who else remembers": 4,
  "Papers I have": 5,
  "Papers I can get": 5,
};

function Answers({ story, onChange }: { story: Story; onChange: (step: number) => void }) {
  return (
    <dl className="mt-6">
      {storyParts(story).map((p) => (
        <div key={p.title} className="dotted-b py-4">
          <dt className="flex items-baseline justify-between gap-3 font-semibold">
            {p.title}
            <button
              type="button"
              onClick={() => onChange(STEP_OF[p.title] ?? 0)}
              aria-label={`Change: ${p.title}`}
              className="no-print min-h-11 font-normal underline underline-offset-4"
            >
              Change
            </button>
          </dt>
          <dd className="whitespace-pre-line text-lg">{p.text}</dd>
        </div>
      ))}
    </dl>
  );
}

function Save({ story }: { story: Story }) {
  const [said, setSaid] = useState("");
  async function pdf() {
    if (!pdfCanShow(story)) {
      setSaid("Some letters here can't go in a PDF made this way. Please use Print instead.");
      return;
    }
    setSaid("Making your PDF…");
    try {
      const how = await saveFile(await storyPdf(story));
      setSaid(how === "saved" ? "Saved. Look in your downloads." : "");
    } catch {
      setSaid("The PDF could not be saved here. Please try Print.");
    }
  }
  return (
    <div className="no-print mt-6">
      <div className="flex flex-wrap items-center gap-5">
        <button
          type="button"
          onClick={() => void pdf()}
          className="pill pill-solid min-h-13! text-lg!"
        >
          <Download className="h-5 w-5" aria-hidden /> Save as PDF
        </button>
        <button type="button" onClick={() => window.print()} className="form-link">
          <Printer className="h-5 w-5" aria-hidden /> Print
        </button>
      </div>
      <p role="status" className="mt-2 min-h-6 text-muted-foreground">
        {said}
      </p>
    </div>
  );
}

const FOR = {
  Me: "myself",
  "Someone I care for": "family_member",
  "Someone who has died": "loved_one_passed",
} as const;

/** Contact details are asked for only here, after someone has chosen to send. */
function Send({ story, back }: { story: Story; back: () => void }) {
  const submit = useServerFn(submitCaseReview);
  const [v, setV] = useState({ fullName: "", phone: "", email: "", bestTime: "", usState: "" });
  const [trap, setTrap] = useState("");
  const [consent, setConsent] = useState(false);
  const [problems, setProblems] = useState<ReturnType<typeof formProblems>>([]);
  const top = useRef<HTMLHeadingElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const mutation = useMutation({ mutationFn: submit });
  const status = mutation.isError ? "failed" : mutation.data?.status;

  useEffect(() => {
    top.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [status]);
  useEffect(() => {
    if (problems.length) summary.current?.focus();
  }, [problems]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found = formProblems({ ...v, consent });
    setProblems(found);
    if (found.length) return;
    mutation.mutate({
      data: {
        ...v,
        contactFor: FOR[story.who as keyof typeof FOR] ?? "myself",
        diagnosis:
          story.diagnosed === "Yes"
            ? "mesothelioma"
            : story.diagnosed === "No"
              ? "other"
              : "unsure",
        talcHistory: historyText(story),
        consent: true,
        trap,
      },
    });
  }

  const call = (
    <a href={SPONSOR.phoneHref} className="font-semibold underline underline-offset-4">
      {SPONSOR.phone}
    </a>
  );
  const clock =
    "Until you sign an agreement they are not your lawyer, and time limits keep running.";

  if (status)
    return (
      <section>
        {status === "sent" ? <Check className="h-10 w-10 text-primary" aria-hidden /> : null}
        <h1
          ref={top}
          tabIndex={-1}
          className="mt-4 text-4xl text-navy-deep outline-none md:text-5xl"
        >
          {status === "sent"
            ? `Sent to ${SPONSOR.firm}`
            : status === "saved"
              ? "We have it, but we could not pass it on yet"
              : status === "draft"
                ? "Not sent. This is a preview"
                : "Not sent"}
        </h1>
        <p className="mt-4 text-lg">
          {status === "sent" ? (
            <>Someone from the firm will contact you. If you'd rather not wait, call {call}.</>
          ) : status === "saved" ? (
            <>Please call the firm on {call} so you don't lose time.</>
          ) : status === "draft" ? (
            "Nothing left this device. On the real site this goes to the law firm."
          ) : (
            <>Something went wrong. Please try again, or call the firm on {call}.</>
          )}
        </p>
        {status === "draft" ? null : <p className="mt-4 text-lg">{clock}</p>}
        <p className="mt-4 text-lg">Your own copy is still on this device.</p>
        <button
          type="button"
          onClick={() => (status === "sent" ? back() : mutation.reset())}
          className="pill mt-6"
        >
          {status === "sent" ? "See my copy" : "Go back"}
        </button>
      </section>
    );

  const field = (
    id: "fullName" | "phone" | "email" | "bestTime" | "usState",
    label: string,
    props: Record<string, string>,
    note?: string,
  ) => {
    const problem = problems.find((p) => p.field === id);
    return (
      <div>
        <label htmlFor={id} className="font-semibold">
          {label} {note ? <span className="font-normal text-muted-foreground">{note}</span> : null}
        </label>
        <input
          id={id}
          value={v[id]}
          onChange={(e) => setV((old) => ({ ...old, [id]: e.target.value }))}
          aria-invalid={problem ? true : undefined}
          aria-describedby={problem ? `${id}-problem` : undefined}
          className="field mt-1.5"
          {...props}
        />
        {problem ? (
          <p id={`${id}-problem`} className="mt-1 font-semibold text-destructive">
            {problem.message}
          </p>
        ) : null}
      </div>
    );
  };

  return (
    <section>
      <button type="button" onClick={back} className="form-back">
        <ArrowLeft className="h-5 w-5" aria-hidden /> Back
      </button>
      <h1 ref={top} tabIndex={-1} className="mt-3 text-4xl text-navy-deep outline-none md:text-5xl">
        How can they reach you?
      </h1>
      <p className="mt-4 text-lg">
        This goes to <b>{SPONSOR.firm}</b>, the law firm that pays for this site. Someone from the
        firm may call or email you. It's free, and you don't have to hire them. You can choose any
        lawyer.
      </p>
      {problems.length ? (
        <div
          ref={summary}
          tabIndex={-1}
          role="alert"
          className="mt-6 rounded-2xl bg-destructive/10 px-4 py-3 outline-none"
        >
          <p className="font-semibold text-destructive">Before this can be sent:</p>
          <ul className="mt-1">
            {problems.map((p) => (
              <li key={p.field}>
                <a
                  href={`#${p.field}`}
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById(p.field)?.focus();
                  }}
                  className="underline underline-offset-4"
                >
                  {p.message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <form method="post" onSubmit={onSubmit} noValidate className="mt-8 space-y-6">
        {field("fullName", "Your name", { autoComplete: "name" })}
        <div className="grid gap-6 sm:grid-cols-2">
          {field("phone", "Phone", { type: "tel", autoComplete: "tel" }, "or email")}
          {field("email", "Email", { type: "email", autoComplete: "email" }, "or phone")}
        </div>
        {field("bestTime", "A good time", {}, "(optional)")}
        {field(
          "usState",
          "State",
          { autoComplete: "address-level1" },
          "(optional; time limits depend on it)",
        )}
        <div className="hidden" aria-hidden>
          <label htmlFor="company">Company</label>
          <input
            id="company"
            tabIndex={-1}
            autoComplete="off"
            value={trap}
            onChange={(e) => setTrap(e.target.value)}
          />
        </div>
        <label className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
          <input
            id="consent"
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-1 h-6 w-6 accent-primary"
          />
          <span>{CONSENT_WORDS}</span>
        </label>
        <p>
          Sending this does not make them your lawyer, and it does not stop any time limit. If time
          may be short, call {call}, or call any lawyer.
        </p>
        <button type="submit" disabled={mutation.isPending} className="cta w-full sm:w-auto">
          {mutation.isPending ? "Sending…" : `Send to ${SPONSOR.firm}`}
        </button>
      </form>
      <p className="mt-6 text-muted-foreground">
        Attorney advertising. Responsible attorney: {SPONSOR.attorney}. Lawyers in these cases are
        usually paid a share of what is recovered, and no fee if nothing is. Ask how case costs are
        handled.{" "}
        <Link to="/privacy" className="underline underline-offset-4">
          Privacy
        </Link>{" "}
        ·{" "}
        <Link to="/health-privacy" className="underline underline-offset-4">
          Health information privacy
        </Link>
      </p>
    </section>
  );
}
