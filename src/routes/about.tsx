import { createFileRoute, Link } from "@tanstack/react-router";

import { ListenButton } from "@/components/listen";
import { ABOUT_TRACK } from "@/lib/listen";
import { meta, Panel, SiteFooter } from "@/components/site";
import { SERVICES, SPONSOR } from "@/content/sponsor";

export const Route = createFileRoute("/about")({
  head: () =>
    meta(
      "About TalcAndMeso and who pays for it",
      "What TalcAndMeso is, how it is funded, how every page is checked, and what happens to your information.",
    ),
  component: About,
});

function About() {
  return (
    <Panel>
      <div className="mx-auto max-w-3xl px-5 pb-8 pt-20 md:pt-16 [&_h2]:mt-14 [&_h2]:text-3xl [&_li]:mt-3 [&_li]:text-lg [&_p]:mt-4 [&_p]:text-lg">
        <h1 className="text-5xl text-navy-deep md:text-6xl">About TalcAndMeso</h1>
        <p className="text-xl!">
          One subject, done properly: mesothelioma after using talc powder. Plain words, original
          sources, and what happened after the headline.
        </p>

        <ListenButton track={ABOUT_TRACK} className="pill no-print mt-6" />

        <h2 id="funding" className="scroll-mt-36">
          Who pays for this site
        </h2>
        <p>
          A lawyer at {SPONSOR.firm} pays for it. That law firm represents people with asbestos
          diseases, and it is paid when a claim succeeds. So it has an interest in this subject, and
          you should know that while you read.
        </p>
        <p>
          You can use everything here without ever contacting them. If you choose to send your story
          at the end of{" "}
          <Link to="/case-review" className="underline underline-offset-4">
            Tell us what happened
          </Link>
          , that firm is who gets it.
        </p>
        <p>
          We don't recommend or rate lawyers. You can choose any lawyer, or none. If you already
          have one, ask them first. For medical answers, start with your doctor or a cancer center.
        </p>

        <h2 id="standards" className="scroll-mt-36">
          How we check facts
        </h2>
        <ul className="list-disc pl-6">
          <li>
            Every guide lists its sources. For medical facts we use cancer agencies, medical
            guidelines and published studies, not law firm websites.
          </li>
          <li>
            The{" "}
            <Link to="/record" className="underline underline-offset-4">
              Talc Record
            </Link>{" "}
            shows where each case stands now, including the ones the companies won.
          </li>
          <li>Where scientists disagree, we say so and give both sides.</li>
          <li>Where we could not confirm something, we say that too.</li>
        </ul>
        <p>
          No doctor has reviewed the medical pages yet. When one does, their name will be on them.
        </p>

        <h2>What the AI does</h2>
        <p>
          The chat, the reports, the podcast voices and the cover pictures are AI. The assistant
          answers from this site's own guides and records, plus ClinicalTrials.gov when you ask
          about trials. It can be wrong, so every answer shows its sources. It will not tell you
          whether you have a case, what it might be worth, or when your deadline is.
        </p>

        <h2>What happens to your information</h2>
        <p>
          What you write in “Tell us what happened” stays on your device unless you send it.
          Questions to the AI helper go to {SERVICES[0].name}, an AI service. There are no ad
          trackers here. The details are on the{" "}
          <Link to="/privacy" className="underline underline-offset-4">
            Privacy page
          </Link>
          .
        </p>
      </div>
      <SiteFooter />
    </Panel>
  );
}
