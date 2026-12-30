import "../src/styles.css";

import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { createRoot } from "react-dom/client";

import { routeTree } from "../src/routeTree.gen";

// The page already has its <html>, so the site's own shell is left out.
routeTree.options.shellComponent = undefined;

const router = createRouter({
  routeTree,
  context: { queryClient: new QueryClient() },
  history: createMemoryHistory({ initialEntries: ["/"] }),
  scrollRestoration: true,
  defaultPreload: "intent",
  defaultViewTransition: true,
});

const root = document.getElementById("root");
if (root) createRoot(root).render(<RouterProvider router={router} />);
