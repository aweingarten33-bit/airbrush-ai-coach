import { createFileRoute, redirect } from "@tanstack/react-router";

// The old Studio page. Its podcasts are on Listen.
export const Route = createFileRoute("/studio")({
  beforeLoad: () => {
    throw redirect({ to: "/podcast" });
  },
});
