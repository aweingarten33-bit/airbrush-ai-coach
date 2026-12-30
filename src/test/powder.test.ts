import { expect, test } from "vitest";

import RECORDED from "@/content/recordings.json";
import LEVELS from "@/content/voice-levels.json";
import { smooth, writeLine } from "@/lib/hand";

test("every recording has its loudness measured, for its whole length", () => {
  for (const { file, seconds } of Object.values(RECORDED)) {
    const name = file.split("/").pop()?.replace(".mp3", "") ?? "";
    const packed = (LEVELS.levels as Record<string, string>)[name];
    expect(packed, `run scripts/voice-levels.py: ${name}`).toBeTruthy();
    expect(atob(packed ?? "").length / LEVELS.rate).toBeGreaterThan(seconds - 1);
  }
});

test("the opening words can be written by hand, every letter of them", () => {
  const letters = [..."What's going on?"].filter((c) => c !== " ");
  for (const c of letters) expect(writeLine(c).strokes.length, c).toBeGreaterThan(0);
  expect(writeLine("What's going on?").width).toBeGreaterThan(writeLine("going on?").width);
});

test("a smoothed stroke is evenly spaced and ends near where it should", () => {
  const points = smooth(
    [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 100 },
    ],
    4,
  );
  const last = points.at(-1);
  expect(Math.hypot((last?.x ?? 0) - 100, (last?.y ?? 0) - 100)).toBeLessThan(5);
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    expect(Math.hypot((a?.x ?? 0) - (b?.x ?? 0), (a?.y ?? 0) - (b?.y ?? 0))).toBeLessThan(4.2);
  }
});
