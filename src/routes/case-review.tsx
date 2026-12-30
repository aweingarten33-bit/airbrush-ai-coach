import { createFileRoute } from "@tanstack/react-router";

import { meta, SiteFooter } from "@/components/site";
import { StoryForm } from "@/components/story-form";

export const Route = createFileRoute("/case-review")({
  head: () =>
    meta(
      "Tell us what happened | TalcAndMeso",
      "Six short questions about the powder, the diagnosis and the papers. Keep it, print it for your doctor, or send it to a lawyer for free.",
    ),
  component: () => (
    <>
      <div className="page mx-auto max-w-2xl px-5 pb-16">
        <StoryForm />
      </div>
      <SiteFooter />
    </>
  ),
});
