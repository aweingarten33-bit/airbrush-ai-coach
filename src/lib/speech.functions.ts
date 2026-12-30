import { createServerFn } from "@tanstack/react-start";
import { limitTo } from "@/lib/rate-limit";
import { z } from "zod";

import { HOST_VOICES, HOSTS } from "@/lib/studio";

/**
 * Speaks one live line in the hosts' own voices, from our Kokoro server (github.com/remsky/Kokoro-FastAPI).
 * Returns null when there is no voice, and the words stay on screen instead.
 */
export const speakLive = createServerFn({ method: "POST" })
  .middleware([limitTo(60)])
  .inputValidator((raw: unknown) =>
    z.object({ speaker: z.enum(HOSTS), text: z.string().trim().min(1).max(600) }).parse(raw),
  )
  .handler(async ({ data }): Promise<string | null> => {
    const base = process.env["VOICE_SERVER_URL"];
    if (!base) return null;
    try {
      const res = await fetch(`${base.replace(/\/$/, "")}/v1/audio/speech`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          model: "kokoro",
          voice: HOST_VOICES[data.speaker],
          input: data.text,
          response_format: "mp3",
          speed: 0.96,
        }),
        signal: AbortSignal.timeout(8_000),
      });
      if (!res.ok) throw new Error(`Voice server answered ${res.status}`);
      return Buffer.from(await res.arrayBuffer()).toString("base64");
    } catch (error) {
      console.error("speakLive failed", error);
      return null;
    }
  });
