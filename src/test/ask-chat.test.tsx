import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const said = vi.hoisted(() => ({ text: "" }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (f: unknown) => f }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a href="/">{children}</a>,
}));
vi.mock("@/lib/use-record", async () => {
  const { RECORD } = await import("@/content/record");
  return { useRecord: () => ({ record: RECORD }) };
});
vi.mock("@/lib/studio.functions", () => ({
  askGuides: async function* () {
    yield { type: "text", text: said.text };
  },
  research: async function* () {},
}));
vi.mock("@/components/hosts-talk", () => ({ HostsTalk: () => null }));
vi.mock("@/components/listen", () => ({ ListenButton: () => null }));

import { AskChat } from "@/components/ask-chat";

Element.prototype.scrollIntoView = () => undefined; // jsdom has none

async function ask(question: string) {
  render(<AskChat />);
  const box = screen.getByPlaceholderText("Search or ask a question");
  fireEvent.change(box, { target: { value: question } });
  fireEvent.submit(box.closest("form")!);
}

describe("the ask box", () => {
  afterEach(cleanup);

  it("never shows an answer that names no real page", async () => {
    said.text = "Vitamin C cures it. [made-up#page]";
    await ask("What treatment helps?");
    await waitFor(() => expect(screen.getByText(/I won't guess/)).toBeTruthy());
    expect(screen.queryByText(/Vitamin C/)).toBeNull();
  });

  it("shows an answer that names one", async () => {
    said.text = "There is a time limit. [legal-rights#deadlines]";
    await ask("How long do I have?");
    await waitFor(() => expect(screen.getByText(/There is a time limit/)).toBeTruthy());
  });
});
