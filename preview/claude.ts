// In the preview, Claude stands in for the site's own AI, ears and voice, on the viewer's own Claude account.
// The real site never uses any of this.
type Sample = (
  input: string,
  opts?: {
    onText?: (e: { text: string; delta: string }) => void;
    modelTier?: string;
    cache?: boolean;
  },
) => Promise<{ text: string }>;
type Dictation = {
  start: () => Promise<void>;
  stop: () => Promise<void>;
  onPartial: (f: (e: { text: string }) => void) => void;
  onFinal: (f: (e: { text: string }) => void) => void;
  onState: (f: (e: { state: string; reason?: string }) => void) => void;
};
type Tts = {
  speak: (
    text: string,
    opts?: { voice?: string; language?: string; rate?: number },
  ) => Promise<void>;
  stop: () => void;
};
type Downloads = { save: (f: { filename: string; data: Blob }) => Promise<void> };
type Tools = { sample: Sample; dictation: Dictation; tts: Tts; downloads: Downloads };

const has: Partial<Tools> = {};
const host = (window as unknown as { claude?: { use: (name: string) => Promise<unknown> } }).claude;
export const ready = Object.fromEntries(
  (["sample", "dictation", "tts", "downloads"] as const).map((name) => [
    name,
    (host?.use(name) ?? Promise.resolve(null))
      .then((tool) => {
        if (tool) has[name] = tool as never;
      })
      .catch(() => undefined),
  ]),
) as Record<keyof Tools, Promise<void>>;

/** Asked for by a tap, so the tool must already be here. Null means this app does not offer it. */
export const tool = <K extends keyof Tools>(name: K): Tools[K] | null => has[name] ?? null;

/** Streams an answer in pieces, as the real AI does. */
export async function* stream(instructions: string, input: string) {
  await Promise.race([ready.sample, new Promise((r) => setTimeout(r, 4000))]);
  const sample = tool("sample");
  if (!sample) throw new Error("no AI here");
  const pieces: string[] = [];
  let wake = () => {};
  let over = false;
  let failed: unknown = null;
  let seen = "";
  const done = sample(`${instructions}\n\n---\n${input}`, {
    cache: false,
    onText: ({ text }) => {
      if (text.startsWith("Thinking")) return;
      if (text.startsWith(seen)) pieces.push(text.slice(seen.length));
      seen = text;
      wake();
    },
  })
    .then(({ text }) => {
      if (text.startsWith(seen)) pieces.push(text.slice(seen.length));
      else if (!seen) pieces.push(text);
    })
    .catch((e: unknown) => {
      failed = e;
    })
    .finally(() => {
      over = true;
      wake();
    });
  while (!over || pieces.length) {
    const piece = pieces.shift();
    if (piece) yield piece;
    else if (!over) await new Promise<void>((r) => (wake = r));
  }
  await done;
  if (failed) throw failed;
}
