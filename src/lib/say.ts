import type { HostLine } from "@/lib/studio";
import { speakLive } from "@/lib/speech.functions";
import { playUrl } from "@/lib/voice";

const clips = new Map<string, Promise<string | null>>();
/** After a failure the voices rest for a minute, so nobody sits through one wait per line. */
let restUntil = 0;

/** Fetches a line's sound ahead of time. The last few are kept. */
export function fetchLine({ speaker, text }: HostLine) {
  const key = `${speaker}: ${text}`;
  const hit = clips.get(key);
  if (hit) return hit;
  if (Date.now() < restUntil) return Promise.resolve(null);
  const clip = speakLive({ data: { speaker, text } })
    .then((mp3) => (mp3 ? `data:audio/mpeg;base64,${mp3}` : null))
    .catch(() => null);
  clips.set(key, clip);
  void clip.then((url) => {
    if (url) return;
    clips.delete(key);
    restUntil = Date.now() + 60_000;
  });
  const oldest = clips.keys().next().value;
  if (clips.size > 24 && oldest) clips.delete(oldest);
  return clip;
}

/** Says a line, or holds it on screen long enough to read. Never uses the device's own robotic voice.
 * Resolves false when there was no sound. */
export async function sayLine(line: HostLine, isCurrent: () => boolean): Promise<boolean> {
  const url = await fetchLine(line);
  if (!isCurrent()) return true;
  if (url && (await playUrl(url))) return true;
  if (isCurrent())
    await new Promise((r) => window.setTimeout(r, 1200 + line.text.split(/\s+/).length * 330));
  return false;
}
