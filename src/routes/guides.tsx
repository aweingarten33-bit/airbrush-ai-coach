import { createFileRoute } from "@tanstack/react-router";

import { Library } from "@/components/library";
import { meta, SiteFooter } from "@/components/site";

export const Route = createFileRoute("/guides")({
  validateSearch: (s: Record<string, unknown>): { q?: string; topic?: string } => {
    const q = s["q"];
    const topic = s["topic"];
    return {
      ...(typeof q === "string" && q ? { q } : {}),
      ...(typeof topic === "string" && topic ? { topic } : {}),
    };
  },
  head: () =>
    meta(
      "All Guides | TalcAndMeso",
      "Every TalcAndMeso guide on talc, asbestos, mesothelioma, treatment, legal rights and family support, searchable by topic.",
    ),
  component: Guides,
});

function Guides() {
  const { q, topic } = Route.useSearch();
  return (
    <>
      <div className="page">
        <Library {...(topic ? { topic } : {})} {...(q ? { q } : {})} />
      </div>
      <SiteFooter />
    </>
  );
}
