import { createFileRoute, Link } from "@tanstack/react-router";

import { meta, Panel, SiteFooter } from "@/components/site";
import { blank, OPERATOR, SERVICES, SPONSOR } from "@/content/sponsor";

export const Route = createFileRoute("/privacy")({
  head: () =>
    meta(
      "Privacy | TalcAndMeso",
      "What this site keeps, who gets it, and how to have it deleted, in plain words.",
    ),
  component: Privacy,
});

function Privacy() {
  return (
    <Panel>
      <div className="mx-auto max-w-3xl px-5 pb-8 pt-20 md:pt-16 [&_h2]:mt-12 [&_h2]:text-3xl [&_li]:mt-3 [&_li]:text-lg [&_p]:mt-4 [&_p]:text-lg">
        <h1 className="text-5xl text-navy-deep md:text-6xl">Privacy</h1>
        <p className="text-xl!">
          You can read, listen and search here without telling us anything. There are no ad trackers
          and no sign-in.
        </p>

        <h2>What stays on your device</h2>
        <p>
          Your answers in “Tell us what happened”, and your place in the podcasts. We can't see
          them. Anyone else who uses your device could. You can erase your answers at any time on
          that page.
        </p>

        <h2>What you can choose to send</h2>
        <p>
          <b>Your story.</b> Only if you press Send at the end. It goes to {SPONSOR.firm}, the law
          firm that pays for this site, with the name and contact details you give. The firm may
          then phone or email you.
        </p>
        <p>
          <b>A question to the AI helper.</b> The words you type, or a recording if you ask out
          loud, go to an AI service so it can answer. Please leave out names and medical records.
        </p>

        <h2>Who gets what</h2>
        <ul className="list-disc pl-6">
          {SERVICES.map((s) => (
            <li key={s.name}>
              <b>{s.name}.</b> {s.gets}
            </li>
          ))}
        </ul>
        <p>
          The company that hosts the site also sees your internet address, as with any website. We
          don't use it to find out who you are.
        </p>

        <h2>How long we keep it</h2>
        <p>
          Stories sent through this site: {blank(OPERATOR.keepsFor)}. The law firm keeps its own
          copy under its own rules. This site does not save questions to the AI helper.
        </p>

        <h2>See it, fix it or delete it</h2>
        <p>
          Write to {blank(OPERATOR.email)}. We will do it, and pass your request on to the firm.
        </p>

        <h2>Who we are</h2>
        <p>
          {blank(OPERATOR.name)} runs this site.{" "}
          <Link to="/about" hash="funding" className="underline underline-offset-4">
            Who pays for it
          </Link>
          .
        </p>
        <p>
          <Link to="/health-privacy" className="underline underline-offset-4">
            Health information privacy
          </Link>{" "}
          has its own page, because some states ask for one.
        </p>
      </div>
      <SiteFooter />
    </Panel>
  );
}
