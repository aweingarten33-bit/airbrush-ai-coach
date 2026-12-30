import { useSyncExternalStore } from "react";

import { PODCAST_EPISODES } from "@/content/studio";
import { NOTICE, SCRIPTS } from "@/content/scripts";
import { chunk, readAloud, sourceText, trackKey, type Track } from "@/lib/listen";
import { loadRecording, recordingFor, type Recording } from "@/lib/recordings";
import { fetchLine, sayLine } from "@/lib/say";
import type { HostLine } from "@/lib/studio";
import { makeScript } from "@/lib/studio.functions";
import { mergeRecord } from "@/lib/updates";
import { playUrl, setVoiceRate, stopVoice, unlockAudio } from "@/lib/voice";

/** One podcast player for the whole site. It lives outside React, so it keeps going while people browse. */
export type PlayerState = {
  queue: Track[];
  at: number;
  lines: HostLine[];
  line: number;
  /** The script is still arriving. */
  writing: boolean;
  /** The page is being read out because no conversation could be written. */
  plain: boolean;
  status: "idle" | "preparing" | "playing" | "paused" | "asking" | "ended";
  open: boolean;
  /** The page's recording, when there is one, and how many lines come before it. */
  recording: Recording | null;
  lead: number;
  rate: number;
  error: string | null;
};

const START: PlayerState = {
  queue: [],
  at: 0,
  lines: [],
  line: 0,
  writing: false,
  plain: false,
  status: "idle",
  open: false,
  recording: null,
  lead: 0,
  rate: 1,
  error: null,
};
let state = START;
const listeners = new Set<() => void>();
const set = (patch: Partial<PlayerState>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
export const usePlayer = () =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => START,
  );
export const getPlayer = () => state;

const PLACE_KEY = "talcandmeso.podcast";

let speaking = 0; // Changes whenever playback is interrupted, so an old loop knows to stop.
let script = 0; // The same, for the script being written.
const scripts = new Map<string, { lines: HostLine[]; plain: boolean }>();

/** A conversation written ahead of time for this page, if it has one. */
function written(track: Track) {
  const s = track.source;
  const lines =
    s.kind === "episode"
      ? PODCAST_EPISODES.find((e) => e.id === s.id)?.transcript
      : SCRIPTS[trackKey(track)];
  return lines && { lines, plain: false };
}

async function write(track: Track, intro: boolean) {
  const mine = ++script;
  const key = trackKey(track);
  const lead = intro ? NOTICE : [];
  const s = track.source;
  const ready = written(track) ?? scripts.get(key);
  if (ready)
    return set({
      lines: [...lead, ...ready.lines],
      plain: ready.plain,
      writing: false,
      recording: recordingFor(key, ready.lines),
      lead: lead.length,
    });

  set({ lines: lead, plain: false, writing: true, recording: null });
  const lines: HostLine[] = [];
  let whole = false;
  try {
    for await (const event of await makeScript({
      data: { title: track.title.slice(0, 200), source: s },
    })) {
      if (mine !== script) return;
      if (event.type === "line") {
        lines.push(
          ...chunk(event.line.text).map((text) => ({ speaker: event.line.speaker, text })),
        );
        set({ lines: [...lead, ...lines] });
      } else if (event.type === "done") whole = true;
    }
  } catch {
    // Handled below: a page can always be read out.
  }
  if (mine !== script) return;
  if (whole && lines.length) scripts.set(key, { lines, plain: false });
  if (lines.length) return set({ writing: false });
  const text = sourceText(s, mergeRecord([]));
  set(
    text
      ? { lines: [...lead, ...readAloud(text)], plain: true, writing: false }
      : {
          writing: false,
          error:
            "The site has nothing on that yet, so there is nothing true to say. Try other words.",
        },
  );
}

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

/** Plays the page's recording from the current line, moving the words along with it. */
async function playRecording(rec: Recording, mine: number) {
  const url = await loadRecording(rec).catch(() => null);
  if (mine !== speaking) return;
  const next = state.queue[state.at + 1];
  const after = next && written(next);
  const then = after && recordingFor(trackKey(next), after.lines);
  if (then) void loadRecording(then).catch(() => undefined);
  if (url) set({ status: "playing" });
  const played =
    url &&
    (await playUrl(url, rec.starts[state.line - state.lead] ?? 0, (now) => {
      if (mine !== speaking) return;
      const line = state.lead + Math.max(0, rec.starts.filter((s) => s <= now + 0.05).length - 1);
      if (line !== state.line) set({ line });
    }));
  if (mine === speaking) set(played ? { line: state.lines.length } : { recording: null });
}

async function say(line: HostLine, next: HostLine | undefined, mine: number) {
  const intro = NOTICE[0] === line ? recordingFor("notice", NOTICE) : null;
  const clip = intro && (await loadRecording(intro).catch(() => null));
  if (mine !== speaking) return;
  if (clip) {
    set({ status: "playing" });
    if (await playUrl(clip)) return;
  }
  await fetchLine(line);
  if (mine !== speaking) return;
  if (next && !state.recording) void fetchLine(next);
  set({ status: "playing" });
  await sayLine(line, () => mine === speaking);
}

async function run() {
  const mine = ++speaking;
  stopVoice();
  set({ status: "preparing" });
  while (mine === speaking) {
    const line = state.lines[state.line];
    if (line && state.recording && state.line >= state.lead) {
      await playRecording(state.recording, mine);
    } else if (line) {
      await say(line, state.lines[state.line + 1], mine);
      if (mine === speaking) set({ line: state.line + 1 });
    } else if (state.writing) {
      if (state.status !== "preparing") set({ status: "preparing" });
      await wait(200);
    } else if (!state.error && state.at + 1 < state.queue.length) {
      await wait(600);
      if (mine === speaking) load(state.at + 1, false);
    } else {
      set({ status: "ended" });
      return;
    }
  }
}

function load(at: number, intro: boolean) {
  const track = state.queue[at];
  if (!track) return;
  set({ at, line: 0, error: null });
  if (state.queue.length > 1) {
    try {
      localStorage.setItem(PLACE_KEY, trackKey(track));
    } catch {
      // Storage is off: the place is simply not remembered.
    }
  }
  if ("mediaSession" in navigator && typeof MediaMetadata !== "undefined")
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: "Maya, David and Rose (AI voices)",
      album: "TalcAndMeso",
    });
  void write(track, intro);
}

function controls() {
  if (!("mediaSession" in navigator)) return;
  const on = (action: MediaSessionAction, run: () => void) => {
    try {
      navigator.mediaSession.setActionHandler(action, run);
    } catch {
      // Not every browser knows every button.
    }
  };
  on("play", resumePodcast);
  on("pause", pausePodcast);
  on("nexttrack", () => goToTrack(state.at + 1));
  on("previoustrack", () => goToTrack(state.at - 1));
}

/** Call straight from a tap: phones only allow sound that starts there. */
export function playPodcast(queue: Track[], at = 0) {
  unlockAudio();
  controls();
  set({ queue, open: true });
  load(at, true);
  void run();
}

/** Opened from a link, where sound is not allowed yet: shows the episode and waits for Play. */
export function cuePodcast(track: Track) {
  speaking++;
  set({ queue: [track], open: true, status: "paused" });
  load(0, true);
}

export function pausePodcast() {
  if (state.status !== "playing" && state.status !== "preparing") return;
  speaking++;
  stopVoice();
  set({ status: "paused" });
}
export function resumePodcast() {
  unlockAudio();
  if (state.status === "ended") set({ line: 0 });
  void run();
}
export function joinPodcast() {
  unlockAudio();
  speaking++;
  stopVoice();
  set({ status: "asking", open: true });
}
export function goToLine(line: number) {
  unlockAudio();
  set({ line: Math.max(0, Math.min(line, state.lines.length - 1)) });
  void run();
}
export function goToTrack(at: number) {
  if (!state.queue[at]) return;
  unlockAudio();
  load(at, false);
  void run();
}
export function closePodcast() {
  speaking++;
  script++;
  stopVoice();
  set({ ...START, rate: state.rate });
}
export const showPlayer = (open: boolean) => set({ open });
export function setSpeed(rate: number) {
  setVoiceRate(rate);
  set({ rate });
}
/** Where a whole-site listener stopped last time. */
export function savedPlace(queue: Track[]): number {
  try {
    return Math.max(
      0,
      queue.findIndex((t) => trackKey(t) === localStorage.getItem(PLACE_KEY)),
    );
  } catch {
    return 0;
  }
}
