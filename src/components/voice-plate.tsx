import { useEffect, useRef, useState } from "react";

import { getPlayer } from "@/lib/player";
import type { Sound } from "@/lib/plate";
import { HOSTS } from "@/lib/studio";
import { mic, sharedAudio } from "@/lib/voice";

let levels: { rate: number; levels: Record<string, Uint8Array> } | null = null;

async function loadLevels() {
  if (levels) return;
  const file = (await import("@/content/voice-levels.json")).default;
  levels = {
    rate: file.rate,
    levels: Object.fromEntries(
      Object.entries(file.levels).map(([name, packed]) => [
        name,
        Uint8Array.from(atob(packed), (c) => c.charCodeAt(0)),
      ]),
    ),
  };
}

/** A line spoken live has no measured volume, so it gets the rhythm of ordinary speech. */
const speech = (now: number) => 0.35 + 0.3 * Math.sin(now * 9) * Math.sin(now * 2.3);

/** Who is making a sound right now, and how loud. */
export function hearNow(): Sound {
  const p = getPlayer();
  const speaker = p.lines[p.line]?.speaker;
  const voice = Math.max(0, HOSTS.indexOf(speaker ?? HOSTS[0]));
  if (p.status === "asking") {
    const a = sharedAudio();
    // While a host answers out loud, the host's figure; otherwise the visitor's own voice.
    return a.paused || a.ended
      ? { level: mic.level, voice: HOSTS.length }
      : { level: speech(a.currentTime), voice };
  }
  if (p.status !== "playing") return { level: 0, voice };
  const name = p.recording?.file.split("/").pop()?.replace(".mp3", "");
  const track = p.line >= p.lead && name ? levels?.levels[name] : undefined;
  const now = sharedAudio().currentTime;
  if (track && levels) return { level: (track[Math.floor(now * levels.rate)] ?? 0) / 255, voice };
  return { level: speech(now), voice };
}

/** White powder that dances into a different figure for each voice. Decoration: it says nothing the words don't. */
export function VoicePlate({ className = "" }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const surface = canvas.current;
    if (!surface || typeof IntersectionObserver === "undefined") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop: (() => void) | undefined;
    let gone = false;
    const off = () => setOn(false);
    surface.addEventListener("webglcontextlost", off);
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        near.disconnect();
        void Promise.all([import("@/lib/plate"), loadLevels()])
          .then(([{ startPlate }]) => {
            if (gone) return;
            stop = startPlate(surface, hearNow);
            setOn(true);
          })
          .catch(off);
      },
      { rootMargin: "300px" },
    );
    near.observe(surface);
    return () => {
      gone = true;
      near.disconnect();
      surface.removeEventListener("webglcontextlost", off);
      stop?.();
    };
  }, []);

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className={`plate ${className}`}
      style={{ opacity: on ? 1 : 0 }}
    />
  );
}
