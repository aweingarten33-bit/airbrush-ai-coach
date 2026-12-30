import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, ChevronDown, Mic, Send } from "lucide-react";
import {
  useDeferredValue,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";

import type { AskMode } from "@/components/ask";
import { CitedText } from "@/components/cited";
import { CrisisLine } from "@/components/crisis";
import { ListenButton } from "@/components/listen";
import { HostsTalk } from "@/components/hosts-talk";
import { Reports } from "@/components/reports";
import { numberCites } from "@/lib/cite";
import { inCrisis } from "@/lib/crisis";
import { searchLibrary } from "@/lib/library";
import { useRecord } from "@/lib/use-record";
import { askGuides } from "@/lib/studio.functions";
import { unlockAudio } from "@/lib/voice";

type ChatMessage = { role: "user" | "assistant"; content: string };

export const SUGGESTED_QUESTIONS = [
  "What should I ask my doctor first?",
  "What should I tell my doctor about talc?",
  "Is the big talc settlement for mesothelioma?",
];
/** Shown instead of any answer that names no page it came from. */
const NOT_FOUND = "I couldn't find that in our guides, so I won't guess. These pages come closest.";

// One conversation, kept while the box is opened and closed.
let messages: ChatMessage[] = [];
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
function setMessages(next: ChatMessage[]) {
  messages = next;
  listeners.forEach((l) => l());
}
const NO_MESSAGES: ChatMessage[] = [];

/** Pages on the site that fit the words so far. */
function Matches({
  query,
  mode = "ask",
  onNavigate,
}: {
  query: string;
  mode?: AskMode;
  onNavigate?: (() => void) | undefined;
}) {
  const { record } = useRecord();
  const hits = useMemo(
    () =>
      mode === "powder"
        ? searchLibrary(query, 40, record)
            .filter((p) => p.kind === "powder")
            .slice(0, 5)
        : searchLibrary(query, 5, record),
    [query, record, mode],
  );
  if (query.trim().length < 2) return null;
  return (
    <>
      <p role="status" className={hits.length ? "sr-only" : "mt-4 text-muted-foreground"}>
        {hits.length
          ? `${hits.length} matching pages`
          : mode === "powder"
            ? "We don't have a page on that name. That doesn't rule anything out. Write down the name you remember, and look for “talc” in the ingredients."
            : "No page matches those words."}
      </p>
      <ul className="mt-2">
        {hits.map((h) => (
          <li key={h.id}>
            <Link
              to={h.path}
              {...(h.hash ? { hash: h.hash } : {})}
              onClick={() => onNavigate?.()}
              className="nb-row"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-medium leading-snug">{h.title}</span>
                <span className="block text-sm text-muted-foreground">{h.context}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

/** The chat over the whole site. Every answer carries numbered sources that open the passage they came from. */
export function AskChat({ onNavigate, mode = "ask" }: { onNavigate?: () => void; mode?: AskMode }) {
  const runAsk = useServerFn(askGuides);
  const { record } = useRecord();
  const thread = useSyncExternalStore(
    subscribe,
    () => messages,
    () => NO_MESSAGES,
  );
  const inputId = useId();
  const [input, setInput] = useState("");
  const typed = useDeferredValue(input);
  const crisis = inCrisis(input) || thread.some((m) => m.role === "user" && inCrisis(m.content));
  const [error, setError] = useState<string | null>(null);
  const [talking, setTalking] = useState(false);
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  async function send(text: string) {
    const q = text.trim();
    if (q.length < 2 || busy) return;
    setError(null);
    setBusy(true);
    const history = messages
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
    const before: ChatMessage[] = [...messages, { role: "user", content: q }];
    setMessages(before);
    setInput("");
    let answer = "";
    let failed = false;
    const sourced = (text: string) => numberCites(text, [], record).cites.length > 0;
    try {
      for await (const event of await runAsk({ data: { question: q, history } })) {
        if (event.type === "error") {
          failed = true;
          setError(event.error);
        } else {
          answer += event.text;
          // A source tag still being written is held back until it is whole.
          const shown = answer.replace(/\[[^\]]*$/, "");
          // Nothing appears until the answer has named a real page.
          if (sourced(shown)) setMessages([...before, { role: "assistant", content: shown }]);
        }
      }
      if (!failed && !sourced(answer))
        setMessages([...before, { role: "assistant", content: NOT_FOUND }]);
    } catch {
      setError("The AI helper could not be reached. Here are the pages that match.");
    }
    setBusy(false);
  }

  useEffect(() => {
    if (thread.length) end.current?.scrollIntoView({ block: "nearest" });
  }, [thread.length, busy]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (mode === "ask") void send(input);
  }

  return (
    <div className="ask-chat">
      {mode === "powder" ? (
        <>
          <h2 className="text-3xl">What powder did you use?</h2>
          <p className="mt-2 text-muted-foreground">
            Type the name you remember from the container.
          </p>
        </>
      ) : thread.length === 0 ? (
        <>
          <h2 className="text-3xl">What would you like to know?</h2>
          <p className="mt-2 text-muted-foreground">
            Type a word to find a page, or send a question to our AI helper.
          </p>
          <div className={typed.trim().length > 1 ? "hidden" : "mt-5 grid gap-2"}>
            {SUGGESTED_QUESTIONS.map((q) => (
              <button key={q} type="button" onClick={() => void send(q)} className="ask-suggestion">
                {q}
              </button>
            ))}
            <details className="faq">
              <summary>
                Or get a one-page report to print <ChevronDown className="h-5 w-5" aria-hidden />
              </summary>
              <Reports />
            </details>
          </div>
        </>
      ) : (
        <div className="ask-thread space-y-3 overflow-y-auto pr-1" aria-live="polite">
          {thread.map((m, i) => (
            <div key={i} className={m.role === "user" ? "ask-bubble-user" : "ask-bubble"}>
              {m.role === "user" ? (
                m.content
              ) : m.content === NOT_FOUND ? (
                <>
                  <p>{NOT_FOUND}</p>
                  <Matches query={thread[i - 1]?.content ?? ""} onNavigate={onNavigate} />
                </>
              ) : (
                <>
                  <CitedText text={m.content} onNavigate={onNavigate} />
                  {busy && i === thread.length - 1 ? null : (
                    <ListenButton
                      track={{
                        title: thread[i - 1]?.content.slice(0, 120) ?? "Your answer",
                        source: { kind: "text", text: m.content },
                      }}
                      label="Talk me through it"
                      className="mt-3 inline-flex min-h-11 items-center gap-2 underline underline-offset-4"
                      onPlay={onNavigate}
                    />
                  )}
                </>
              )}
            </div>
          ))}
          {busy && thread.at(-1)?.role === "user" ? (
            <p className="px-1 text-muted-foreground">Reading the pages…</p>
          ) : null}
          <div ref={end} />
        </div>
      )}

      {crisis ? <CrisisLine /> : null}
      {error ? (
        <div className="mt-3 rounded-xl bg-paper px-4 py-3">
          <p role="alert">{error}</p>
          {/* The pages are always there, whatever the AI is doing. */}
          <Matches query={thread.at(-1)?.content ?? ""} onNavigate={onNavigate} />
        </div>
      ) : null}

      {talking ? (
        <div className="mt-4 rounded-2xl bg-paper p-4">
          <HostsTalk episodeTitle="the TalcAndMeso guides" autoListen />
          <button
            type="button"
            onClick={() => setTalking(false)}
            className="mt-3 min-h-11 underline underline-offset-4"
          >
            Back to typing
          </button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="ask-form">
          <label className="sr-only" htmlFor={inputId}>
            Search or ask a question about talc and mesothelioma
          </label>
          <input
            id={inputId}
            value={input}
            maxLength={500}
            onChange={(e) => setInput(e.target.value)}
            placeholder={mode === "powder" ? "Name on the container" : "Search or ask a question"}
            className="min-h-11 min-w-0 flex-1 bg-transparent text-[1.0625rem] outline-none placeholder:text-muted-foreground"
          />
          {mode === "powder" ? null : (
            <>
              <button
                type="button"
                onClick={() => {
                  unlockAudio();
                  setTalking(true);
                }}
                aria-label="Ask out loud"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-paper"
              >
                <Mic className="h-5 w-5" />
              </button>
              <button
                type="submit"
                disabled={busy || input.trim().length < 2}
                aria-label="Send question"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-40"
              >
                <Send className="h-5 w-5" />
              </button>
            </>
          )}
        </form>
      )}
      {talking ? null : <Matches query={typed} mode={mode} onNavigate={onNavigate} />}
      {mode === "powder" ? null : (
        <p className="mt-3 text-sm text-muted-foreground">
          Answers come from a computer, not a doctor or a lawyer, and it can be wrong. What you send
          goes to an AI service, so please leave out names and medical records.{" "}
          <Link
            to="/privacy"
            onClick={() => onNavigate?.()}
            className="underline underline-offset-4"
          >
            Privacy
          </Link>
        </p>
      )}
    </div>
  );
}
