import { createFileRoute, notFound } from "@tanstack/react-router";

import { Article } from "@/components/guide";
import { meta, Panel, SiteFooter } from "@/components/site";
import { guideBySlug } from "@/content/guides";

export const Route = createFileRoute("/$slug")({
  loader: ({ params }) => {
    const guide = guideBySlug(params.slug);
    if (!guide) throw notFound();
    return { title: guide.title, dek: guide.dek };
  },
  head: ({ loaderData }) =>
    loaderData
      ? meta(`${loaderData.title} | TalcAndMeso`, loaderData.dek)
      : {
          meta: [{ title: "Page not found | TalcAndMeso" }, { name: "robots", content: "noindex" }],
        },
  component: Page,
  notFoundComponent: Missing,
  errorComponent: Missing,
});

function Missing() {
  return (
    <Panel>
      <div className="grid gap-4 px-5 py-40 md:grid-cols-[8rem_1fr]">
        <p className="font-serif text-3xl">404</p>
        <h1 className="text-3xl">The page you're looking for doesn't exist.</h1>
      </div>
    </Panel>
  );
}

function Page() {
  const { slug } = Route.useParams();
  const guide = guideBySlug(slug);
  if (!guide) return <Missing />;
  return (
    <Panel>
      <Article key={slug} guide={guide} />
      <SiteFooter />
    </Panel>
  );
}
