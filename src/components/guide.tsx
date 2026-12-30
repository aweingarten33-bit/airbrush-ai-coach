import { Clip } from "@/components/clip";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, ChevronDown, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

import { ListenButton } from "@/components/listen";
import { NextLink } from "@/components/site";
import { guideTrack } from "@/lib/listen";
import { RecruitingNow } from "@/components/trials";
import { Explained } from "@/components/words";
import { guideBySlug, type Guide } from "@/content/guides";
import { NAV, nextPage, REFERENCE, hasStoryButton } from "@/content/reference";
import { SPONSOR_PLAIN } from "@/content/sponsor";
import { SOURCES } from "@/content/sources";
import { firstMentions } from "@/content/words";

/** One guide in a list: its photograph, title and what it covers. */
export function ArticleCard({ guide, priority = false }: { guide: Guide; priority?: boolean }) {
  return (
    <Link to="/$slug" params={{ slug: guide.slug }} className="photo-card">
      <div className="photo-card-media">
        <img src={guide.image} alt="" loading={priority ? "eager" : "lazy"} />
      </div>
      <span className="launcher-label mt-4">
        {guide.label} · {guide.minutes} min read
      </span>
      <span className="launcher-title">{guide.title}</span>
      <span className="launcher-excerpt">{guide.dek}</span>
    </Link>
  );
}

/** Which section the reader is in, for the contents list. */
function useCurrentSection(ids: string) {
  const [current, setCurrent] = useState("");
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)),
      { rootMargin: "-20% 0px -65% 0px" },
    );
    ids.split(" ").forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);
  return current;
}

export function Article({ guide }: { guide: Guide }) {
  const ref = REFERENCE[guide.slug];
  const hash = useRouterState({ select: (s) => s.location.hash });
  const topic = NAV.find((t) => t.topic === guide.topic);
  const place =
    topic && topic.slugs.length > 1
      ? `Guide ${topic.slugs.indexOf(guide.slug) + 1} of ${topic.slugs.length}`
      : "";
  const contents = [
    ...guide.sections.map((s) => ({ id: s.id, title: s.title })),
    ...(ref?.faqs.length ? [{ id: "questions", title: "Common questions" }] : []),
    { id: "sources", title: "Sources" },
  ];
  const current = useCurrentSection(contents.map((c) => c.id).join(" "));
  const words = firstMentions(guide.sections.flatMap((s) => s.paragraphs));
  const path = `/${guide.slug}`;
  const next = nextPage(path);
  const found = (id: string) => (hash === id ? { "data-found": "true" } : {});

  return (
    <article>
      <header className="mx-auto max-w-5xl px-5 pt-20 md:pt-14">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-[0.9375rem] text-muted-foreground"
        >
          <Link to="/" className="underline-offset-4 hover:underline">
            Home
          </Link>
          <ChevronRight className="h-4 w-4" aria-hidden />
          <Link
            to="/guides"
            search={{ topic: guide.topic }}
            className="underline-offset-4 hover:underline"
          >
            {topic?.label}
          </Link>
          {place ? <span>· {place}</span> : null}
        </nav>
        <h1 className="mt-4 max-w-4xl text-5xl text-navy-deep md:text-7xl">{guide.title}</h1>
        <p className="mt-5 max-w-3xl font-serif text-2xl leading-snug">{guide.dek}</p>
        <p className="mt-5 text-[0.9375rem] text-muted-foreground">
          {guide.minutes} min read ·{" "}
          <a href="#sources" className="underline underline-offset-4">
            {guide.sources.length} sources
          </a>{" "}
          · Updated December 29, 2026 · General information, not medical or legal advice
        </p>
        <ListenButton
          track={guideTrack(guide.slug)}
          label="Listen and ask questions"
          className="pill pill-solid no-print mt-6"
        />
      </header>

      {ref ? (
        <dl className="mx-auto mt-9 grid max-w-5xl gap-px overflow-hidden px-5 sm:grid-cols-2 lg:grid-cols-4">
          {ref.facts.map((f) => (
            <div
              key={f.label}
              className="bg-paper p-5 first:rounded-t-2xl last:rounded-b-2xl sm:rounded-none! lg:first:rounded-l-2xl! lg:last:rounded-r-2xl!"
            >
              <dt className="text-[0.9375rem] text-muted-foreground">{f.label}</dt>
              <dd className="mt-1 font-serif text-xl leading-snug">{f.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      <figure className="mx-auto mt-6 max-w-5xl px-5">
        <img
          src={guide.image}
          alt={guide.imageAlt}
          width={1152}
          height={864}
          fetchPriority="high"
          className={`w-full rounded-2xl bg-paper object-cover ${guide.drawing ? "mx-auto aspect-[4/3] max-w-2xl" : "aspect-[16/8]"}`}
        />
        <figcaption className={`mt-3 text-lg ${guide.drawing ? "mx-auto max-w-2xl" : ""}`}>
          {guide.caption}
        </figcaption>
      </figure>

      <div className="mx-auto mt-10 grid max-w-5xl gap-12 px-5 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <nav aria-label="On this page" className="toc no-print lg:sticky lg:top-32 lg:self-start">
          <p className="mb-2 font-semibold">On this page</p>
          {contents.map((c) => (
            <a key={c.id} href={`#${c.id}`} data-active={current === c.id ? "true" : "false"}>
              {c.title}
            </a>
          ))}
        </nav>

        <div className="article-body min-w-0 max-w-[42rem]">
          {ref ? (
            <aside className="mb-12 border-l-4 border-primary pl-6">
              <p className="kicker font-sans! text-base! font-semibold">The short version</p>
              <ul className="mt-3 space-y-3 font-serif text-xl leading-snug">
                {ref.keyPoints.map((k) => (
                  <li key={k}>{k}</li>
                ))}
              </ul>
            </aside>
          ) : null}

          {guide.sections.map((s) => (
            <section key={s.id} id={s.id} className="mb-12 scroll-mt-36" {...found(s.id)}>
              <h2 className="mb-4 text-3xl">{s.title}</h2>
              {s.paragraphs.map((p) => (
                <p key={p} className="mb-5">
                  <Explained text={p} words={words.get(p)} />
                </p>
              ))}
              {s.picture ? (
                <figure className="my-8">
                  <img
                    src={s.picture.src}
                    alt={s.picture.alt}
                    width={s.picture.width}
                    height={s.picture.height}
                    loading="lazy"
                    className="w-full rounded-2xl bg-white"
                  />
                  <figcaption className="mt-3 text-lg">
                    {s.picture.caption}
                    <a
                      href={s.picture.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 block text-[0.9375rem] text-muted-foreground underline underline-offset-4"
                    >
                      {s.picture.credit}
                    </a>
                  </figcaption>
                </figure>
              ) : null}
              {s.clip ? <Clip clip={s.clip} /> : null}
              {s.bullets ? (
                <ul className="mb-5">
                  {s.bullets.map((b) => (
                    <li key={b} className="dotted-b py-3 font-serif text-xl leading-snug">
                      {b}
                    </li>
                  ))}
                </ul>
              ) : null}
              {s.quote ? (
                <blockquote className="my-10 font-serif text-3xl leading-[1.12] text-navy-deep md:text-[2.5rem]">
                  {s.quote}
                </blockquote>
              ) : null}
              {s.takeaway ? <p className="rounded-2xl bg-paper p-5">{s.takeaway}</p> : null}
            </section>
          ))}

          {guide.slug === "treatment" ? <RecruitingNow /> : null}

          {ref?.faqs.length ? (
            <section id="questions" className="mt-14 scroll-mt-36">
              <h2 className="mb-2 text-3xl">Common questions</h2>
              {ref.faqs.map((f, i) => (
                <details
                  key={f.q}
                  id={`faq-${i + 1}`}
                  open={hash === `faq-${i + 1}` || i === 0}
                  className="faq scroll-mt-36"
                  {...found(`faq-${i + 1}`)}
                >
                  <summary>
                    {f.q} <ChevronDown className="h-5 w-5" aria-hidden />
                  </summary>
                  <p className="pb-5">{f.a}</p>
                </details>
              ))}
            </section>
          ) : null}

          <section id="sources" className="mt-16 scroll-mt-36">
            <h2 className="mb-2 text-3xl">Sources</h2>
            <ol>
              {guide.sources.map((id) => {
                const src = SOURCES[id];
                return (
                  <li key={id} className="dotted-b">
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-start justify-between gap-4 py-4"
                    >
                      <span>
                        <span className="block font-semibold group-hover:underline">
                          {src.publisher}: {src.title}
                        </span>
                        <span className="mt-1 block text-muted-foreground">{src.note}</span>
                      </span>
                      <ArrowUpRight className="mt-1 h-5 w-5 shrink-0" aria-hidden />
                    </a>
                  </li>
                );
              })}
            </ol>
          </section>

          {hasStoryButton(path) ? null : (
            <p className="no-print mt-12 text-lg">
              Want to write it all down? You can{" "}
              <Link to="/case-review" className="underline underline-offset-4">
                tell us what happened
              </Link>{" "}
              and print it for your doctor. If you choose to send it, it goes to {SPONSOR_PLAIN}.
            </p>
          )}
          <NextLink
            to={next.path}
            label={next.label ?? guideBySlug(next.path.slice(1))?.title ?? ""}
          />
        </div>
      </div>
    </article>
  );
}
