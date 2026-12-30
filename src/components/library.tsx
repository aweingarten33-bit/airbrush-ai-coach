import { Link } from "@tanstack/react-router";

import { ArticleCard } from "@/components/guide";
import { filterGuides, GUIDE_LIST, TOPICS } from "@/content/guides";
import { NAV } from "@/content/reference";

/** The guide library, by topic. */
export function Library({ topic, q }: { topic?: string; q?: string }) {
  const guides = filterGuides(GUIDE_LIST, topic, q);
  const active = TOPICS.find((t) => t.id === topic);
  return (
    <section aria-label="Guides" className="mx-auto max-w-6xl pb-16">
      <div className="px-5">
        <h1 className="hero-title">
          {NAV.find((t) => t.topic === topic)?.label ?? "All the guides"}
        </h1>
        {active ? <p className="mt-4 max-w-2xl text-xl leading-snug">{active.blurb}</p> : null}
        <nav aria-label="Topics" className="mt-6 flex flex-wrap gap-2">
          <Link to="/guides" className="pill" data-active={active ? "false" : "true"}>
            Everything
          </Link>
          {NAV.map((t) => (
            <Link
              key={t.topic}
              to="/guides"
              search={{ topic: t.topic }}
              className="pill"
              data-active={topic === t.topic ? "true" : "false"}
            >
              {t.label}
            </Link>
          ))}
        </nav>
      </div>
      {guides.length ? (
        <div className="photo-grid mt-6">
          {guides.map((g) => (
            <ArticleCard key={g.slug} guide={g} />
          ))}
        </div>
      ) : (
        <p className="px-5 py-20 font-serif text-2xl">
          No guide matches that. Try Search or Ask below.
        </p>
      )}
    </section>
  );
}
