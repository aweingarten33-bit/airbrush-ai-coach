// Writes every script for tools/record-voices.py. Run with: bunx vitest run --config tools/export.config.ts --root .
import { writeFileSync } from "node:fs";
import { test } from "vitest";
import { NOTICE, SCRIPTS } from "@/content/scripts";
import { PODCAST_EPISODES } from "@/content/studio";
import { fingerprint } from "@/lib/recordings";

test("export", () => {
  const all: Record<string, { speaker: string; text: string }[]> = { notice: NOTICE, ...SCRIPTS };
  for (const e of PODCAST_EPISODES)
    all[`episode:${e.id}`] = e.transcript.map(({ speaker, text }) => ({ speaker, text }));
  writeFileSync(
    "tools/scripts.json",
    JSON.stringify(
      Object.entries(all).map(([key, lines]) => ({
        key,
        lines,
        words: fingerprint(lines as never),
      })),
    ),
  );
});
