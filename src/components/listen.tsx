import * as Dialog from "@radix-ui/react-dialog";
import { Link } from "@tanstack/react-router";
import {
  ChevronDown,
  Headphones,
  Loader,
  Mic,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { HostsTalk } from "@/components/hosts-talk";
import { VoicePlate } from "@/components/voice-plate";
import { pageFor, type Track } from "@/lib/listen";
import {
  closePodcast,
  goToLine,
  goToTrack,
  joinPodcast,
  pausePodcast,
  playPodcast,
  resumePodcast,
  setSpeed,
  showPlayer,
  usePlayer,
} from "@/lib/player";

/** Turns whatever it sits beside into a podcast. */
export function ListenButton({
  track,
  label = "Listen",
  className = "pill no-print",
  onPlay,
}: {
  track: Track;
  label?: string;
  className?: string;
  onPlay?: (() => void) | undefined;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        onPlay?.();
        playPodcast([track]);
      }}
      className={className}
      aria-label={`${label}: ${track.title}`}
    >
      <Headphones className="h-4 w-4 shrink-0" aria-hidden /> {label}
    </button>
  );
}

const SPEEDS = [
  { rate: 0.85, label: "Slower" },
  { rate: 1, label: "Normal" },
  { rate: 1.2, label: "Faster" },
];

/** The podcast player, on every page. Minimised, it stays as a bar and keeps playing. */
export function PodcastPlayer() {
  const p = usePlayer();
  const current = useRef<HTMLButtonElement>(null);
  const asking = p.status === "asking";
  useEffect(() => {
    if (p.open && !asking)
      current.current?.scrollIntoView({
        block: "nearest",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
  }, [p.line, p.open, asking]);

  const track = p.queue[p.at];
  if (!track) return null;
  const going = p.status === "playing" || p.status === "preparing";
  const page = pageFor(track.source);
  const status = p.error
    ? p.error
    : p.status === "ended"
      ? "That's the end."
      : p.status === "preparing"
        ? p.lines.length <= p.line
          ? "Maya, David and Rose are getting ready…"
          : "One moment…"
        : p.plain
          ? "Reading the page aloud"
          : "";

  return (
    <>
      {p.open ? null : (
        <section aria-label="Podcast player" className="player-bar no-print">
          <button
            type="button"
            onClick={going ? pausePodcast : resumePodcast}
            aria-label={going ? "Pause" : "Play"}
            className="player-round"
          >
            {going ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={() => showPlayer(true)}
            className="min-w-0 flex-1 text-left"
          >
            <span className="block truncate font-semibold">{track.title}</span>
            <span className="block text-sm text-muted-foreground">Open the player</span>
          </button>
          <button type="button" onClick={joinPodcast} className="pill">
            <Mic className="h-4 w-4" /> Join
          </button>
          <button
            type="button"
            onClick={closePodcast}
            aria-label="Stop the podcast"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center"
          >
            <X className="h-5 w-5" />
          </button>
        </section>
      )}

      <Dialog.Root
        open={p.open}
        onOpenChange={(open) => {
          if (open) return;
          // Leaving while talking counts as "carry on without me".
          if (asking) resumePodcast();
          showPlayer(false);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="menu-veil fixed inset-0 z-50" />
          <Dialog.Content aria-describedby={undefined} className="ask-sheet player-sheet">
            <div className="flex items-start justify-between gap-3">
              <p className="kicker pt-2 text-muted-foreground">
                Podcast{p.queue.length > 1 ? ` · part ${p.at + 1} of ${p.queue.length}` : ""}
              </p>
              <Dialog.Close className="pill">
                <ChevronDown className="h-4 w-4" /> Keep playing
              </Dialog.Close>
            </div>
            <Dialog.Title className="mt-2 text-3xl leading-tight text-navy-deep md:text-4xl">
              {track.title}
            </Dialog.Title>

            <VoicePlate className="player-plate" />

            {asking ? (
              <div className="mt-5 rounded-2xl bg-sheet-white p-4 text-center">
                <p className="font-semibold">You have the floor.</p>
                <HostsTalk
                  episodeTitle={track.title}
                  lastLine={p.lines
                    .slice(Math.max(0, p.line - 2), p.line + 1)
                    .map((l) => l.text)
                    .join(" ")}
                  autoListen
                  onFinished={resumePodcast}
                />
              </div>
            ) : (
              <>
                <div
                  className="player-progress mt-5"
                  role="progressbar"
                  aria-label="Progress"
                  aria-valuemin={0}
                  aria-valuemax={p.lines.length}
                  aria-valuenow={Math.min(p.line, p.lines.length)}
                >
                  <span
                    style={{
                      width: `${p.lines.length ? (Math.min(p.line, p.lines.length) / Math.max(p.lines.length, p.writing ? 12 : 1)) * 100 : 0}%`,
                    }}
                  />
                </div>
                <div className="mt-4 flex items-center justify-center gap-5">
                  <button
                    type="button"
                    onClick={() => goToLine(p.line - 1)}
                    aria-label="Back a little"
                    className="player-side"
                  >
                    <SkipBack className="h-6 w-6" />
                  </button>
                  <button
                    type="button"
                    onClick={going ? pausePodcast : resumePodcast}
                    aria-label={going ? "Pause" : "Play"}
                    className="player-round player-big"
                  >
                    {p.status === "preparing" ? (
                      <Loader className="h-7 w-7 motion-safe:animate-spin" />
                    ) : going ? (
                      <Pause className="h-7 w-7" />
                    ) : (
                      <Play className="ml-1 h-7 w-7" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => goToLine(p.line + 1)}
                    aria-label="Skip ahead a little"
                    className="player-side"
                  >
                    <SkipForward className="h-6 w-6" />
                  </button>
                </div>
                <p role="status" className="mt-3 min-h-6 text-center text-muted-foreground">
                  {status}
                </p>
                <button
                  type="button"
                  onClick={joinPodcast}
                  className="pill pill-solid mx-auto mt-2 flex! min-h-13! px-7! text-lg!"
                >
                  <Mic className="h-5 w-5" /> Join and ask
                </button>
              </>
            )}

            <div
              className="player-script mt-5"
              tabIndex={0}
              role="region"
              aria-label="What Maya, David and Rose say"
            >
              {p.lines.map((l, i) => (
                <button
                  key={i}
                  ref={i === p.line ? current : undefined}
                  type="button"
                  onClick={() => goToLine(i)}
                  data-active={i === p.line ? "true" : "false"}
                  className="player-line"
                >
                  <b>{l.speaker}</b> {l.text}
                </button>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Speed">
              {SPEEDS.map((s) => (
                <button
                  key={s.rate}
                  type="button"
                  onClick={() => setSpeed(s.rate)}
                  className="pill"
                  data-active={p.rate === s.rate ? "true" : "false"}
                  aria-pressed={p.rate === s.rate}
                >
                  {s.label}
                </button>
              ))}
            </div>
            {page ? (
              <Link
                to={page.to}
                onClick={() => showPlayer(false)}
                className="mt-3 inline-flex min-h-11 items-center underline underline-offset-4"
              >
                {page.label}
              </Link>
            ) : null}

            {p.queue.length > 1 ? (
              <details className="faq mt-3">
                <summary>
                  All {p.queue.length} parts <ChevronDown className="h-5 w-5" aria-hidden />
                </summary>
                <ol className="pb-3">
                  {p.queue.map((t, i) => (
                    <li key={i}>
                      <button
                        type="button"
                        onClick={() => goToTrack(i)}
                        aria-current={i === p.at}
                        className="nb-row w-full cursor-pointer text-left"
                      >
                        <span className="w-7 shrink-0 text-muted-foreground">{i + 1}</span>{" "}
                        <span className={i === p.at ? "font-semibold" : ""}>{t.title}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </details>
            ) : null}
            <p className="mt-3 text-sm text-muted-foreground">
              AI voices
              {p.plain || p.recording
                ? ""
                : ", and a script written by AI from this site's pages. It can be wrong"}
              . General information, not medical or legal advice.
            </p>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
