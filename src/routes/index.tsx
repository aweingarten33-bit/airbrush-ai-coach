import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Headphones, Search } from "lucide-react";

import { openAsk } from "@/components/ask";
import { Reveal } from "@/components/motion";
import { PowderNames } from "@/components/powder-names";
import { PowderTitle } from "@/components/powder-title";
import { RecordStatus } from "@/components/record-status";
import { meta, SiteFooter } from "@/components/site";
import { SITE_TRACKS } from "@/lib/listen";
import { playPodcast, savedPlace, usePlayer } from "@/lib/player";
import { VoicePlate } from "@/components/voice-plate";
import { useRecord } from "@/lib/use-record";
import { filterRecord } from "@/content/record";

export const Route = createFileRoute("/")({
  head: () =>
    meta(
      "TalcAndMeso | Mesothelioma after talc, explained",
      "Mesothelioma after using talc powder, in plain words: symptoms, treatment, what the science says, and where the court cases stand now.",
    ),
  component: Index,
});

// The first question a person would ask in a room: what's going on?
const DOORS = [
  {
    slug: "symptoms-and-diagnosis",
    title: "I was just diagnosed",
    text: "What it means, and what comes next",
  },
  {
    slug: "family-support",
    title: "I'm caring for someone",
    text: "One appointment at a time",
  },
  {
    slug: "talc-and-mesothelioma",
    title: "I used talc and I'm worried",
    text: "What is known, and what isn't",
  },
  {
    slug: "family-support",
    hash: "loss",
    title: "Someone I love has died",
    text: "What to do, one step at a time",
  },
] as const;

const TITLE_LINES: [string, string] = ["What's", "going on?"];

const FOLLOWED = ["craft", "moore", "ingham"];

function Index() {
  const { record, checked } = useRecord();
  const { open } = usePlayer();
  const followed = filterRecord(record, "verdict").filter((r) => FOLLOWED.includes(r.id));

  return (
    <>
      <section className="hero">
        <PowderTitle text="What's going on?" lines={TITLE_LINES}>
          <p className="mt-4 max-w-2xl text-xl leading-snug md:text-2xl">
            This site is about one thing: mesothelioma after using talc powder. Start wherever you
            are.
          </p>
          <nav aria-label="Where are you right now?" className="doors mt-6 md:mt-10">
            {DOORS.map((d) => (
              <Link
                key={d.title}
                to="/$slug"
                params={{ slug: d.slug }}
                {...("hash" in d ? { hash: d.hash } : {})}
                className="door"
              >
                <span>
                  <span className="door-title">{d.title}</span>
                  <span className="door-text">{d.text}</span>
                </span>
                <ArrowRight className="h-6 w-6" aria-hidden />
              </Link>
            ))}
          </nav>
          <button type="button" onClick={() => openAsk()} className="ask-form ask-hero mt-6">
            <Search className="ml-2 h-5 w-5 shrink-0" aria-hidden /> Search or ask a question
          </button>
        </PowderTitle>
      </section>

      <PowderNames />

      <section className="bg-paper">
        <div className="mx-auto max-w-[82rem] px-5 py-20 md:py-32">
          <Reveal>
            <h2 className="max-w-4xl text-4xl md:text-6xl">
              The headline is rarely the end of the story.
            </h2>
            <p className="mt-4 max-w-2xl text-lg">
              A jury's number is often changed later. The Talc Record follows these cases to where
              they stand now.
            </p>
          </Reveal>
          <ul className="mt-8 border-t border-dotted border-foreground/70">
            {followed.map((r) => (
              <li key={r.id}>
                <Link to="/record" hash={r.id} className="verdict">
                  <span className="verdict-number">
                    <span
                      className={
                        r.status === "reduced" || r.status === "overturned" ? "struck" : ""
                      }
                    >
                      {r.headline}
                    </span>
                  </span>
                  <span className="verdict-now">
                    <span className="block">{r.now}</span>
                    <span className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-base text-muted-foreground">
                      <RecordStatus status={r.status} />
                      <span>
                        {r.title}, {r.shown},{" "}
                        {r.disease === "ovarian"
                          ? "ovarian cancer"
                          : r.disease === "both"
                            ? "both cancers"
                            : "mesothelioma"}
                      </span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6">
            <Link
              to="/record"
              className="inline-block py-3 font-semibold underline underline-offset-4"
            >
              See every case and what happened next
            </Link>
          </p>
          <p className="mt-2 text-muted-foreground">
            Checked {checked}. These are other people's cases, not our sponsor's results. Past
            results do not predict another case.
          </p>
        </div>
      </section>

      <section className="on-dark voices">
        <div className="voices-inner">
          <div>
            <h2 className="text-4xl md:text-6xl">Too tired to read?</h2>
            <p className="mt-4 max-w-xl text-lg md:text-xl">
              Maya, David and Rose, three AI hosts, talk you through any page here. Stop them
              whenever you like and ask something out loud.
            </p>
            <button
              type="button"
              onClick={() => playPodcast(SITE_TRACKS, savedPlace(SITE_TRACKS))}
              className="pill mt-7 min-h-13! bg-background! px-6! text-lg! text-navy-deep!"
            >
              <Headphones className="h-5 w-5" /> Play the whole site
            </button>
          </div>
          <div>
            <div className="voices-plate">{open ? null : <VoicePlate className="h-full" />}</div>
            <p className="text-center text-base opacity-80">
              Real powder does this when a plate hums. Here, each voice has its own pattern.
            </p>
          </div>
        </div>
      </section>
      <SiteFooter />
    </>
  );
}
