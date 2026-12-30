import { createFileRoute, Link } from "@tanstack/react-router";

import { meta, Panel, SiteFooter } from "@/components/site";
import { blank, OPERATOR, SERVICES, SPONSOR } from "@/content/sponsor";

export const Route = createFileRoute("/health-privacy")({
  head: () =>
    meta(
      "Health information privacy | TalcAndMeso",
      "What happens to health details you choose to share on this site.",
    ),
  component: HealthPrivacy,
});

function HealthPrivacy() {
  return (
    <Panel>
      <div className="mx-auto max-w-3xl px-5 pb-8 pt-20 md:pt-16 [&_h2]:mt-12 [&_h2]:text-3xl [&_li]:mt-3 [&_li]:text-lg [&_p]:mt-4 [&_p]:text-lg">
        <h1 className="text-5xl text-navy-deep md:text-6xl">Health information privacy</h1>
        <p className="text-xl!">
          This page is only about health details, such as a diagnosis or the powders you used.
        </p>

        <h2>What we collect, and why</h2>
        <ul className="list-disc pl-6">
          <li>
            Health details in a story you send. We use them for one thing: passing your story to{" "}
            {SPONSOR.firm} so the firm can answer you.
          </li>
          <li>
            Health details in a question to the AI helper. They are used to answer that question.
            This site does not save them.
          </li>
        </ul>
        <p>It all comes from you. We don't get health information about you from anyone else.</p>

        <h2>Who we share it with</h2>
        <ul className="list-disc pl-6">
          <li>
            <b>{SPONSOR.firm}</b>, the law firm that pays for this site, if you tick the box and
            press Send.
          </li>
          {SERVICES.filter((s) => s.name !== "YouTube").map((s) => (
            <li key={s.name}>
              <b>{s.name}.</b> {s.gets}
            </li>
          ))}
        </ul>
        <p>We don't use it for ads.</p>

        <h2>Your choices</h2>
        <p>
          You can ask what we have, get a copy, take back your permission, or have it deleted. Write
          to {blank(OPERATOR.email)}. If we say no, you can ask us to look again, and you can
          complain to your state's attorney general.
        </p>
        <p>
          We keep stories sent through this site: {blank(OPERATOR.keepsFor)}.{" "}
          <Link to="/privacy" className="underline underline-offset-4">
            The general privacy page
          </Link>
        </p>
      </div>
      <SiteFooter />
    </Panel>
  );
}
