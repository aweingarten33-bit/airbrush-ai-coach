import { afterEach, beforeEach, expect, test, vi } from "vitest";

const speakLive = vi.hoisted(() => vi.fn());
vi.mock("@/lib/speech.functions", () => ({ speakLive }));

import { startRecording } from "@/lib/voice";

let state = "running";
let level = 128;
beforeEach(() => {
  vi.useFakeTimers();
  state = "running";
  level = 128;
  vi.stubGlobal("navigator", {
    mediaDevices: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) },
  });
  vi.stubGlobal(
    "MediaRecorder",
    class {
      static isTypeSupported = () => true;
      state = "inactive";
      start() {
        this.state = "recording";
      }
      stop() {
        this.state = "inactive";
      }
    },
  );
  vi.stubGlobal(
    "AudioContext",
    class {
      get state() {
        return state;
      }
      resume = async () => undefined;
      close = async () => undefined;
      createAnalyser = () => ({
        fftSize: 1024,
        getByteTimeDomainData: (b: Uint8Array) => b.fill(level),
      });
      createMediaStreamSource = () => ({ connect() {} });
    },
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test("a two second pause does not cut a question in half", async () => {
  const onPause = vi.fn();
  await startRecording(onPause);
  level = 160;
  vi.advanceTimersByTime(3000);
  level = 128;
  vi.advanceTimersByTime(2000);
  expect(onPause).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1000);
  expect(onPause).toHaveBeenCalledExactlyOnceWith(true);
});

test("silence is reported as silence", async () => {
  const onPause = vi.fn();
  await startRecording(onPause);
  vi.advanceTimersByTime(11000);
  expect(onPause).toHaveBeenCalledExactlyOnceWith(false);
});

test("a meter that never starts does not cut anyone off", async () => {
  state = "suspended";
  const onPause = vi.fn();
  await startRecording(onPause);
  vi.advanceTimersByTime(29000);
  expect(onPause).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1500);
  expect(onPause).toHaveBeenCalledExactlyOnceWith(true);
});

test("after one voice failure the next line does not wait on the server", async () => {
  const { fetchLine } = await import("@/lib/say");
  speakLive.mockResolvedValue(null);
  expect(await fetchLine({ speaker: "Maya", text: "One" })).toBeNull();
  expect(await fetchLine({ speaker: "Rose", text: "Two" })).toBeNull();
  expect(speakLive).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(61000);
  speakLive.mockResolvedValue("AAAA");
  expect(await fetchLine({ speaker: "Rose", text: "Two" })).toContain("AAAA");
});
