import RECORDED from "@/content/recordings.json";
import type { HostLine } from "@/lib/studio";

export type Recording = {
  file: string;
  /** When each line starts, in seconds. */
  starts: number[];
  seconds: number;
  /** Matches the words that were recorded. Edited words no longer match, and are spoken live until re-recorded. */
  words: string;
};

export function fingerprint(lines: HostLine[]) {
  let h = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(
    lines.map((l) => `${l.speaker}: ${l.text}`).join("\n"),
  ))
    h = Math.imul(h ^ byte, 0x01000193) >>> 0;
  return h.toString(16).padStart(8, "0");
}

export function recordingFor(key: string, lines: HostLine[]): Recording | null {
  const found = (RECORDED as Record<string, Recording>)[key];
  return found && found.words === fingerprint(lines) ? found : null;
}

const loaded = new Map<string, Promise<string>>();

/** The whole file as a local address: phones can only jump around inside a file they already hold. */
export function loadRecording(rec: Recording) {
  const hit = loaded.get(rec.file);
  if (hit) return hit;
  const url = fetch(import.meta.env.BASE_URL + rec.file.slice(1)).then(async (r) => {
    if (!r.ok) throw new Error("Recording missing");
    return URL.createObjectURL(await r.blob());
  });
  url.catch(() => loaded.delete(rec.file));
  loaded.set(rec.file, url);
  if (loaded.size > 4) {
    const oldest = loaded.entries().next().value;
    if (oldest) {
      loaded.delete(oldest[0]);
      void oldest[1].then(URL.revokeObjectURL, () => undefined);
    }
  }
  return url;
}
