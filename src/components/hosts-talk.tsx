import { useServerFn } from "@tanstack/react-start";
import { Check, Mic } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import { CrisisLine } from "@/components/crisis";
import { inCrisis } from "@/lib/crisis";
import { hear, NoMic, type Hearing } from "@/lib/hear";
import { pausePodcast } from "@/lib/player";
import { fetchLine, sayLine } from "@/lib/say";
import { SERVICES } from "@/content/sponsor";
import type { HostLine } from "@/lib/studio";
import { askHosts } from "@/lib/studio.functions";
import { stopVoice, unlockAudio } from "@/lib/voice";

type Phase = "idle" | "listening" | "hearing" | "thinking" | "speaking" | "more";

const STATUS: Record<Phase, string> = {
  idle: "Tap the microphone and ask out loud.",
  listening: "Listening. Tap when you're done, or just stop talking.",
  hearing: "Got it…",
  thinking: "They're thinking about it…",
  speaking: "They're answering. Tap the microphone to cut in.",
  more: "Anything else? Tap the microphone. If not, the podcast carries on in a few seconds.",
};

const PREVIEW = import.meta.env["VITE_PREVIEW"] === "1";
const AGREED = "talcandmeso.voice-ok";
const agreed = () => {
  try {
    return localStorage.getItem(AGREED) === "yes";
  } catch {
    return false;
  }
};

/** Talk to the hosts: speak a question, they answer aloud. Typing stays as a fallback. */
export function HostsTalk({
  episodeTitle,
  lastLine = "",
  autoListen = false,
  onFinished,
}: {
  episodeTitle: string;
  lastLine?: string;
  autoListen?: boolean;
  onFinished?: () => void;
}) {
  const askServer = useServerFn(askHosts);
  const inputId = useId();
  const [phase, setPhase] = useState<Phase>("idle");
  const [asked, setAsked] = useState("");
  const [reply, setReply] = useState<HostLine[]>([]);
  const [replyIdx, setReplyIdx] = useState(-1);
  const [error, setError] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const recRef = useRef<Hearing | null>(null);
  const [mayListen, setMayListen] = useState(agreed);
  const run = useRef(0);
  const past = useRef<{ question: string; answer: string }[]>([]);
  const finishedRef = useRef(onFinished);
  finishedRef.current = onFinished;

  /** Nothing more to say: a stopped podcast carries on by itself soon after. */
  const rest = () => setPhase(finishedRef.current ? "more" : "idle");

  async function ask(question: string, mine: number) {
    setAsked(question);
    setReply([]);
    setPhase("thinking");
    try {
      const lines: HostLine[] = [];
      let writing = true;
      let failed: string | null = null;
      let voices: Promise<unknown> = Promise.resolve();
      const receive = async () => {
        for await (const event of await askServer({
          data: {
            question: question.slice(0, 500),
            episodeTitle,
            lastLine: lastLine.slice(0, 1500),
            history: past.current.slice(-4),
          },
        })) {
          if (run.current !== mine) return;
          if (event.type === "error") failed = event.error;
          else {
            lines.push(event.line);
            setReply([...lines]);
            // One at a time, so the first line is not slowed down by the ones after it.
            voices = voices.then(() => (run.current === mine ? fetchLine(event.line) : null));
          }
        }
      };
      const received = receive()
        .catch(() => {
          failed = "The hosts are unavailable right now. Please try again in a moment.";
        })
        .finally(() => {
          writing = false;
        });
      // They start on the first line while the rest is still being written.
      for (let i = 0; run.current === mine;) {
        const line = lines[i];
        if (line) {
          setPhase("speaking");
          setReplyIdx(i++);
          const spoken = await sayLine(line, () => run.current === mine);
          if (!spoken && run.current === mine)
            setError("The sound is off right now, so here is the answer in words.");
        } else if (writing) await new Promise((r) => window.setTimeout(r, 60));
        else break;
      }
      await received;
      if (run.current !== mine) return;
      if (failed) setError(failed);
      if (!lines.length) {
        rest();
        return;
      }
      past.current.push({
        question: question.slice(0, 500),
        answer: lines
          .map((l) => l.text)
          .join(" ")
          .slice(0, 2000),
      });
      setReplyIdx(-1);
      rest();
    } catch {
      if (run.current !== mine) return;
      setError("The hosts are unavailable right now. Please try again in a moment.");
      rest();
    }
  }

  async function send() {
    const rec = recRef.current;
    if (!rec) return;
    recRef.current = null;
    const mine = run.current;
    setPhase("hearing");
    try {
      const res = await rec.done();
      if (run.current !== mine) return;
      if (!res.ok) {
        setError(res.error);
        rest();
        return;
      }
      await ask(res.text, mine);
    } catch {
      if (run.current !== mine) return;
      setError("We could not hear that. Please try again, or type your question.");
      rest();
    }
  }
  const sendRef = useRef(send);
  sendRef.current = send;

  async function listen() {
    unlockAudio();
    if (!onFinished) pausePodcast();
    stopVoice();
    setError(null);
    const mine = ++run.current;
    try {
      const rec = await hear((spoke) => {
        if (spoke) return void sendRef.current();
        recRef.current?.cancel();
        recRef.current = null;
        setError("We didn't hear anything, so nothing was sent.");
        rest();
      });
      if (run.current !== mine) {
        rec.cancel();
        return;
      }
      recRef.current = rec;
      setPhase("listening");
    } catch (why) {
      if (run.current !== mine) return;
      setError(
        why instanceof NoMic
          ? why.message
          : "Your microphone is not available here. Allow it in your browser settings, or type your question below.",
      );
      setPhase("idle");
    }
  }

  // Time to think of another question before the podcast carries on. Typing holds it.
  useEffect(() => {
    if (phase !== "more" || typed) return;
    const t = window.setTimeout(() => finishedRef.current?.(), 8000);
    return () => window.clearTimeout(t);
  }, [phase, typed]);

  // Opened from a tap on Join: start listening straight away.
  useEffect(() => {
    if (autoListen && mayListen) void listen();
    return () => {
      run.current++;
      recRef.current?.cancel();
      recRef.current = null;
      stopVoice();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onType(e: FormEvent) {
    e.preventDefault();
    const q = typed.trim();
    if (q.length < 2 || phase === "hearing") return;
    recRef.current?.cancel();
    recRef.current = null;
    stopVoice();
    unlockAudio();
    setTyped("");
    setError(null);
    void ask(q, ++run.current);
  }

  function agree() {
    try {
      localStorage.setItem(AGREED, "yes");
    } catch {
      // Storage is off: they will be asked again next time.
    }
    setMayListen(true);
    void listen();
  }

  return (
    <div className="talk">
      {mayListen ? (
        <>
          <button
            type="button"
            onClick={() => (phase === "listening" ? void send() : void listen())}
            disabled={phase === "hearing"}
            aria-label={phase === "listening" ? "I'm done talking" : "Start talking"}
            data-state={phase}
            className="talk-mic"
          >
            {phase === "listening" ? <Check className="h-7 w-7" /> : <Mic className="h-6 w-6" />}
          </button>
          <p className="mt-3 font-medium" aria-live="polite">
            {STATUS[phase]}
          </p>
        </>
      ) : (
        <div className="text-left">
          <p>
            Maya, David and Rose are AI, not people. When you stop talking, your recording goes to{" "}
            {PREVIEW ? "Claude, on your own account" : `${SERVICES[0].name}, an AI service`}, to be
            answered. We don't keep it. Please leave out names.
          </p>
          <button type="button" onClick={agree} className="pill pill-solid mt-3">
            <Mic className="h-4 w-4" /> OK, let me talk
          </button>
        </div>
      )}
      {inCrisis(`${asked} ${typed}`) ? <CrisisLine /> : null}
      {asked ? <p className="mt-3 text-left text-sm font-semibold">You asked: {asked}</p> : null}
      {reply.map((line, i) => (
        <div
          key={line.text}
          className={`mt-2 rounded-lg p-3 text-left ${i === replyIdx ? "bg-highlight/55" : "bg-sheet-white"}`}
        >
          <p className="text-xs font-bold uppercase tracking-wider">{line.speaker}</p>
          <p className="mt-1 font-serif text-base leading-snug">{line.text}</p>
        </div>
      ))}
      {error ? (
        <p role="alert" className="mt-3 text-left text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <form onSubmit={onType} className="ask-form">
        <label htmlFor={inputId} className="sr-only">
          Type your question for the hosts
        </label>
        <input
          id={inputId}
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          placeholder="Or type it instead"
          className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          disabled={phase === "hearing" || typed.trim().length < 2}
          className="pill pill-solid text-xs!"
        >
          Ask
        </button>
      </form>
      {onFinished ? (
        <button type="button" onClick={onFinished} className="pill mt-3">
          Back to the podcast
        </button>
      ) : null}
    </div>
  );
}
