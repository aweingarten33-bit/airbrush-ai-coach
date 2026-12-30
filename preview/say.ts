import type { HostLine } from "../src/lib/studio";
import { tool } from "./claude";

const VOICE = { Maya: "airy", David: "rounded", Rose: "glassy" };

export const fetchLine = async (_: HostLine) => null;

/** Says a live line in a Claude voice. The real site uses the same Kokoro voices as the recordings. */
export async function sayLine(line: HostLine, isCurrent: () => boolean): Promise<boolean> {
  const t = tool("tts");
  if (t) {
    const watch = window.setInterval(() => {
      if (!isCurrent()) t.stop();
    }, 60);
    try {
      await t.speak(line.text, { voice: VOICE[line.speaker], language: "en" });
      return true;
    } catch {
      if (!isCurrent()) return true;
    } finally {
      window.clearInterval(watch);
    }
  }
  const until = Date.now() + 1200 + line.text.split(/\s+/).length * 330;
  while (isCurrent() && Date.now() < until) await new Promise((r) => window.setTimeout(r, 100));
  return false;
}
