import { recordingProblem } from "@/lib/studio";
import { transcribeQuestion } from "@/lib/studio.functions";
import { startRecording } from "@/lib/voice";

/** Its message is shown to the visitor. */
export class NoMic extends Error {}
export type Heard = { ok: true; text: string } | { ok: false; error: string };
export type Hearing = { done: () => Promise<Heard>; cancel: () => void };

/** Listens to one spoken question and turns it into words. Nothing is sent until `done` is called. */
export async function hear(onQuiet: (spoke: boolean) => void): Promise<Hearing> {
  const rec = await startRecording(onQuiet);
  return {
    cancel: rec.cancel,
    async done() {
      const blob = await rec.stop();
      const problem = recordingProblem(blob.size);
      if (problem) return { ok: false, error: problem };
      const form = new FormData();
      form.append("audio", blob, "question");
      return transcribeQuestion({ data: form });
    },
  };
}
