import { createFileRoute } from "@tanstack/react-router";
import { Headphones, Play } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { meta, SiteFooter } from "@/components/site";
import { EPISODE_TRACKS, SITE_TRACKS, type Track } from "@/lib/listen";
import { cuePodcast, playPodcast, savedPlace } from "@/lib/player";

export const Route = createFileRoute("/podcast")({
  head: () =>
    meta(
      "Listen to the whole site | TalcAndMeso",
      "Three AI hosts talk through every page. Stop them any time and ask a question out loud.",
    ),
  validateSearch: (search): { episode?: string } => {
    const episode = search["episode"];
    return typeof episode === "string" ? { episode } : {};
  },
  component: PodcastPage,
});

function Row({ track, onPlay }: { track: Track; onPlay: () => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={onPlay}
        className="flex min-h-14 w-full cursor-pointer items-center gap-4 border-b border-dotted border-foreground/60 py-3 text-left"
      >
        <Play className="h-5 w-5 shrink-0" aria-hidden />
        <span className="font-serif text-xl leading-snug">{track.title}</span>
      </button>
    </li>
  );
}

function PodcastPage() {
  const { episode } = Route.useSearch();
  const [place, setPlace] = useState(0);
  const [topic, setTopic] = useState("");
  useEffect(() => {
    setPlace(savedPlace(SITE_TRACKS));
    const linked = EPISODE_TRACKS.find(
      (t) => t.source.kind === "episode" && t.source.id === episode,
    );
    if (linked) cuePodcast(linked);
  }, [episode]);

  function make(e: FormEvent) {
    e.preventDefault();
    const t = topic.trim();
    if (t.length > 1) playPodcast([{ title: t, source: { kind: "topic", topic: t } }]);
  }

  return (
    <div className="page">
      <div className="mx-auto max-w-3xl px-5 pb-16">
        <h1 className="hero-title">Listen</h1>
        <p className="mt-5 text-xl leading-snug">
          Maya, David and Rose are three AI hosts. They'll talk you through any page here. Stop them
          whenever you like and ask something out loud.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => playPodcast(SITE_TRACKS, place)}
            className="pill pill-solid min-h-14! px-7! text-lg!"
          >
            <Headphones className="h-5 w-5" />{" "}
            {place ? "Carry on listening" : "Play the whole site"}
          </button>
          {place ? (
            <button
              type="button"
              onClick={() => playPodcast(SITE_TRACKS)}
              className="pill min-h-14!"
            >
              Start from the beginning
            </button>
          ) : null}
        </div>
        {place ? (
          <p className="mt-3 text-muted-foreground">
            You stopped at “{SITE_TRACKS[place]?.title}”.
          </p>
        ) : null}

        <form onSubmit={make} className="mt-12 rounded-3xl bg-paper p-6">
          <label htmlFor="topic" className="font-serif text-2xl">
            Make one about anything here
          </label>
          <input
            id="topic"
            value={topic}
            maxLength={200}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="What to ask at the first appointment"
            className="field mt-3"
          />
          <button
            type="submit"
            disabled={topic.trim().length < 2}
            className="pill pill-solid mt-3 disabled:opacity-50"
          >
            Make my podcast
          </button>
        </form>

        <h2 className="mt-14 text-3xl">Short episodes</h2>
        <ul className="mt-3">
          {EPISODE_TRACKS.map((t) => (
            <Row key={t.title} track={t} onPlay={() => playPodcast([t])} />
          ))}
        </ul>
        <h2 className="mt-14 text-3xl">Every page, in order</h2>
        <ul className="mt-3">
          {SITE_TRACKS.map((t, i) => (
            <Row key={t.title} track={t} onPlay={() => playPodcast(SITE_TRACKS, i)} />
          ))}
        </ul>
      </div>
      <SiteFooter />
    </div>
  );
}
