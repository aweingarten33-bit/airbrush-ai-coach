import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { getUpdates } from "@/lib/record.functions";
import { AskSheet } from "@/components/ask";
import { PodcastPlayer } from "@/components/listen";
import { Dock, Masthead } from "@/components/site";

function NotFoundComponent() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-20">
      <h1 className="text-5xl">We can't find that page</h1>
      <p className="mt-4 text-lg">It may have moved. The search at the top can help you find it.</p>
      <Link to="/" className="pill mt-6">
        Go to the first page
      </Link>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "TalcAndMeso" },
      {
        name: "description",
        content: "Mesothelioma after using talc powder, explained in plain language with sources.",
      },
      { name: "author", content: "TalcAndMeso" },
      { property: "og:title", content: "TalcAndMeso" },
      {
        property: "og:description",
        content: "Mesothelioma after using talc powder, explained in plain language with sources.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  // Approved updates to the Talc Record, shared by every page. Never blocks the site: it falls back to an empty list.
  loader: () => getUpdates().catch(() => ({ entries: [], checked: null })),
  staleTime: 5 * 60_000,
  preloadStaleTime: 5 * 60_000,
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <a href="#main" className="skip-link">
        Skip to the page
      </a>
      <Masthead />
      <main id="main" tabIndex={-1} className="min-h-screen outline-none">
        <Outlet />
      </main>
      <Dock />
      <AskSheet />
      <PodcastPlayer />
    </QueryClientProvider>
  );
}
