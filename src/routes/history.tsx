import { createFileRoute, redirect } from "@tanstack/react-router";

// The history page and the case review form became one: "Tell us what happened".
export const Route = createFileRoute("/history")({
  beforeLoad: () => {
    throw redirect({ to: "/case-review" });
  },
});
