import * as Dialog from "@radix-ui/react-dialog";
import * as Nav from "@radix-ui/react-navigation-menu";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import { useState, type ReactNode } from "react";

import { openAsk } from "@/components/ask";
import { guideBySlug } from "@/content/guides";
import { NAV, hasStoryButton } from "@/content/reference";
import { DISCLOSURE, SPONSOR, SPONSOR_PLAIN } from "@/content/sponsor";

export const SITE_NAME = "TalcAndMeso";

/** The name set as three readable words: Talc, and, Meso. */
export function WordmarkText() {
  return (
    <>
      Talc<span className="wordmark-and">and</span>Meso
    </>
  );
}

export function meta(title: string, description: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(SPONSOR.approved ? [] : [{ name: "robots", content: "noindex, nofollow" }]),
    ],
  };
}

/** Real people to talk to, and none of them sell anything. */
function Helpline() {
  return (
    <p>
      Talk to a person, free, day or night: American Cancer Society{" "}
      <a
        href="tel:+18002272345"
        className="inline-block whitespace-nowrap py-3 font-semibold underline underline-offset-4"
      >
        1-800-227-2345
      </a>
    </p>
  );
}

function TopicLinks({ topic, onPick }: { topic: (typeof NAV)[number]; onPick?: () => void }) {
  const pick = onPick ? { onClick: onPick } : {};
  return (
    <>
      {topic.slugs.map((slug) => (
        <Link key={slug} to="/$slug" params={{ slug }} {...pick}>
          {guideBySlug(slug)?.title}
        </Link>
      ))}
      {topic.extra?.map((x) => (
        <Link key={x.to} to={x.to} {...pick}>
          {x.label}
        </Link>
      ))}
    </>
  );
}

export function Masthead() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="masthead">
      <p className="sponsor-strip on-dark">
        {SPONSOR.approved ? "" : "Preview. "}Paid for by a law firm.{" "}
        <Link to="/about" hash="funding" className="underline underline-offset-2">
          How this works
        </Link>
      </p>
      <div className="masthead-bar">
        <Link to="/" className="wordmark" aria-label={`${SITE_NAME} home`}>
          <WordmarkText />
        </Link>

        <Nav.Root className="topnav" aria-label="Topics" delayDuration={80}>
          <Nav.List className="topnav-list">
            {NAV.map((t) => (
              <Nav.Item key={t.topic} className="relative">
                <Nav.Trigger className="topnav-trigger">
                  {t.label} <ChevronDown className="h-4 w-4" aria-hidden />
                </Nav.Trigger>
                <Nav.Content className="topnav-panel">
                  <TopicLinks topic={t} />
                </Nav.Content>
              </Nav.Item>
            ))}
            <Nav.Item>
              <Link to="/podcast" className="topnav-trigger">
                Listen
              </Link>
            </Nav.Item>
          </Nav.List>
        </Nav.Root>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="ask-open"
            aria-label="Search or ask a question"
            onClick={() => openAsk()}
          >
            <Search className="h-4 w-4 shrink-0" aria-hidden />
            <span>
              <span className="sm:hidden">Search</span>
              <span className="max-sm:hidden">Search or ask</span>
              <span className="max-xl:hidden"> a question</span>
            </span>
          </button>
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger className="pill lg:hidden!">
              <Menu className="h-4 w-4" /> Menu
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="menu-veil fixed inset-0 z-50" />
              <Dialog.Content aria-describedby={undefined} className="menu-panel">
                <div className="flex items-center justify-between">
                  <Dialog.Title className="kicker text-muted-foreground">Menu</Dialog.Title>
                  <Dialog.Close className="pill">
                    <X className="h-4 w-4" /> Close
                  </Dialog.Close>
                </div>
                <nav aria-label="Main">
                  {NAV.map((t, i) => (
                    <details
                      key={t.topic}
                      className="menu-group menu-row"
                      style={{ animationDelay: `${i * 35}ms` }}
                    >
                      <summary>
                        {t.label} <ChevronDown className="h-5 w-5" aria-hidden />
                      </summary>
                      <div className="py-1">
                        <TopicLinks topic={t} onPick={close} />
                      </div>
                    </details>
                  ))}
                  <Link to="/podcast" onClick={close} className="menu-plain">
                    Listen
                  </Link>
                </nav>
                <div className="mt-auto grid gap-3 pt-6">
                  <Link to="/case-review" onClick={close} className="cta">
                    Tell us what happened
                  </Link>
                  <p>Yours to keep and print. You can also send it to {SPONSOR_PLAIN}.</p>
                  <Helpline />
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}

/** One button, and only on the home page and the pages about claims. Medical pages end with a quiet link instead. */
export function Dock() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  if (!hasStoryButton(path)) return null;
  return (
    <nav aria-label="Next step" className="dock">
      <div className="dock-row">
        <Link to="/case-review" className="cta">
          Tell us what happened
        </Link>
      </div>
    </nav>
  );
}

/** How every other page ends: one way on, as plain words. */
export function NextLink({ to, label }: { to: string; label: string }) {
  return (
    <p className="no-print mt-10 text-xl">
      Next:{" "}
      <Link to={to} className="font-semibold underline underline-offset-4">
        {label}
      </Link>
    </p>
  );
}

/** The sheet that grows over the page behind it, as SAPIENS opens its articles. */
export function Panel({ children }: { children: ReactNode }) {
  return (
    <div>
      <Link
        to="/"
        className="panel-backdrop"
        aria-label="Close and go to the home page"
        tabIndex={-1}
      />
      <div className="panel">
        <Link to="/" className="pill absolute right-3 top-3 z-10">
          <X className="h-4 w-4" /> Close
        </Link>
        {children}
      </div>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="mx-auto max-w-6xl px-5 pb-32 pt-14">
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {NAV.map((t) => (
          <div key={t.topic} className="footer-col">
            <p className="font-semibold">{t.label}</p>
            <div className="mt-2 grid text-muted-foreground [&>a]:py-1.5 [&>a:hover]:underline">
              <TopicLinks topic={t} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-10 border-t border-dotted border-foreground/60 pt-5">
        <Helpline />
      </div>
      <nav
        aria-label="About this site"
        className="mt-4 flex flex-wrap gap-x-6 gap-y-1 [&>a]:py-2 [&>a]:underline [&>a]:underline-offset-4"
      >
        <Link to="/about">About and who pays</Link>
        <Link to="/privacy">Privacy</Link>
        <Link to="/health-privacy">Health information privacy</Link>
        <Link to="/sources">Sources</Link>
      </nav>
      <p className="mt-4 max-w-3xl text-[0.9375rem] leading-relaxed text-muted-foreground">
        {DISCLOSURE}
      </p>
      <p className="mt-3 max-w-3xl text-[0.9375rem] leading-relaxed text-muted-foreground">
        Brand names belong to their owners. We use them only to say which product we mean. No
        company named here endorses this site or has any tie to it.
      </p>
    </footer>
  );
}
