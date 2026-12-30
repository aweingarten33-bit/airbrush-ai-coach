// Browser audio shared by the podcast player and the spoken questions: one audio element that a tap
// unlocks (phones refuse sound that does not start from a tap), and the microphone.

let audio: HTMLAudioElement | null = null;
let unlocked = false;
let rate = 1;

/** How fast everyone speaks. Applies at once to a line already playing. */
export function setVoiceRate(next: number) {
  rate = next;
  if (audio) audio.playbackRate = next;
}

export function sharedAudio() {
  audio ??= new Audio();
  return audio;
}

function silentClip() {
  const samples = 2205; // 0.1 s at 22.05 kHz, 16-bit mono
  const view = new DataView(new ArrayBuffer(44 + samples * 2));
  const text = (at: number, s: string) =>
    [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + samples * 2, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, 22050, true);
  view.setUint32(28, 44100, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, samples * 2, true);
  return URL.createObjectURL(new Blob([view.buffer], { type: "audio/wav" }));
}

/** Call inside a tap or click, before anything asynchronous, so later speech is allowed to play. */
export function unlockAudio() {
  if (typeof window === "undefined" || unlocked) return;
  unlocked = true;
  const a = sharedAudio();
  a.src = silentClip();
  void a.play().catch(() => undefined);
}

export function stopVoice() {
  audio?.pause();
}

/** Plays a clip on the shared element, from a given second. Resolves false when the browser refuses to play it. */
export function playUrl(url: string, from = 0, onTime?: (seconds: number) => void) {
  return new Promise<boolean>((resolve) => {
    const a = sharedAudio();
    a.onloadedmetadata = () => {
      if (from) a.currentTime = from;
    };
    a.ontimeupdate = onTime ? () => a.currentTime >= from && onTime(a.currentTime) : null;
    a.onended = () => resolve(true);
    a.onerror = () => resolve(false);
    a.src = url;
    a.defaultPlaybackRate = rate;
    a.playbackRate = rate;
    void a.play().catch(() => resolve(false));
  });
}

/** How loud the visitor is right now, 0 to 1, while the microphone is on. */
export const mic = { level: 0 };

export type Recording = { stop: () => Promise<Blob>; cancel: () => void };

/** Starts the microphone. `onPause` fires once the speaker has gone quiet, or after 30 seconds, and says if anyone spoke. */
export async function startRecording(onPause: (heard: boolean) => void): Promise<Recording> {
  if (
    typeof navigator === "undefined" ||
    !navigator.mediaDevices?.getUserMedia ||
    typeof MediaRecorder === "undefined"
  ) {
    throw new Error("Microphone not supported");
  }
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mimeType = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find((t) =>
    MediaRecorder.isTypeSupported(t),
  );
  const rec = new MediaRecorder(stream, mimeType ? { mimeType } : {});
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data);
  };

  let ctx: AudioContext | null = null;
  let meter = 0;
  let heard = false;
  let metered = false;
  const cap = window.setTimeout(() => onPause(heard || !metered), 30000);
  try {
    ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const buf = new Uint8Array(analyser.fftSize);
    let quietMs = 0;
    let totalMs = 0;
    meter = window.setInterval(() => {
      // Some phones start the meter paused. Until it runs it reads as silence, so it must not count.
      if (ctx?.state !== "running") {
        void ctx?.resume().catch(() => undefined);
        return;
      }
      metered = true;
      analyser.getByteTimeDomainData(buf);
      let sum = 0;
      for (const v of buf) sum += ((v - 128) / 128) ** 2;
      const volume = Math.sqrt(sum / buf.length);
      mic.level = Math.min(1, volume * 6);
      const loud = volume > 0.03;
      totalMs += 150;
      if (loud) {
        heard = true;
        quietMs = 0;
      } else quietMs += 150;
      if ((heard && quietMs >= 2550) || (!heard && totalMs >= 10000)) {
        window.clearInterval(meter);
        onPause(heard);
      }
    }, 150);
  } catch {
    // No level meter on this device: the visitor taps to send, or the 30 second cap ends it.
  }

  const cleanup = () => {
    window.clearTimeout(cap);
    window.clearInterval(meter);
    mic.level = 0;
    stream.getTracks().forEach((t) => t.stop());
    void ctx?.close().catch(() => undefined);
    ctx = null;
  };
  const blob = () => new Blob(chunks, { type: rec.mimeType || mimeType || "audio/webm" });
  rec.start();

  return {
    stop: () =>
      new Promise<Blob>((resolve) => {
        if (rec.state === "inactive") {
          cleanup();
          resolve(blob());
          return;
        }
        rec.onstop = () => {
          cleanup();
          resolve(blob());
        };
        rec.stop();
      }),
    cancel: () => {
      rec.onstop = null;
      if (rec.state !== "inactive") rec.stop();
      cleanup();
    },
  };
}
