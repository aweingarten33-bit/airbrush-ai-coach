import type { Heard, Hearing } from "../src/lib/hear";
import { tool } from "./claude";

export type { Heard, Hearing };
/** Its message is shown to the visitor. */
export class NoMic extends Error {}

let words = "";
let live = "";
let changed = () => {};
let ended = () => {};
let wired = false;

/** Claude's own dictation, where the real site records and sends the sound. */
export async function hear(onQuiet: (spoke: boolean) => void): Promise<Hearing> {
  tool("tts")?.stop();
  const d = tool("dictation");
  if (!d)
    throw new NoMic(
      "This preview can't use a microphone in this app. On a computer, open it in Chrome. Here, type your question or use the microphone on your keyboard.",
    );
  words = live = "";
  const started = d.start(); // straight from the tap, before anything is awaited
  if (!wired) {
    wired = true;
    d.onPartial(({ text }) => {
      live = text;
      changed();
    });
    d.onFinal(({ text }) => {
      words = `${words} ${text}`.trim();
      live = "";
      changed();
    });
    d.onState(({ state }) => state === "idle" && ended());
  }
  let over = false;
  const finish = () => {
    if (over) return;
    over = true;
    window.clearTimeout(timer);
    onQuiet(Boolean(words || live));
  };
  let timer = window.setTimeout(finish, 12_000);
  changed = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(finish, 1800);
  };
  await started;
  ended = finish;
  const stop = async () => {
    over = true;
    window.clearTimeout(timer);
    changed = () => {};
    ended = () => {};
    await d.stop().catch(() => undefined);
  };
  return {
    cancel: () => void stop(),
    async done(): Promise<Heard> {
      // The last words can land while it stops.
      const late = new Promise((r) => window.setTimeout(r, 250));
      await stop();
      await late;
      const text = `${words} ${live}`.trim();
      return text.length > 1
        ? { ok: true, text }
        : { ok: false, error: "We did not catch that. Tap the microphone and try again." };
    },
  };
}
