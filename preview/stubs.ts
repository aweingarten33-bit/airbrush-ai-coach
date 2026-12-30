// Stands in for the server in the preview. Forms are never sent. Questions go to Claude, on the viewer's own account.
import { RECORD } from "@/content/record";
import { sourceText, type Track } from "@/lib/listen";
import {
  answerRules,
  hostLines,
  hostsPrompt,
  passagesFor,
  REPORT_TOPICS,
  reportRules,
  scriptPrompt,
} from "@/lib/prompts";
import { REPORT_FORMATS, type ReportFormat } from "@/lib/studio";
import type { LiveRecord } from "@/lib/updates";
import { stream } from "./claude";

export const useServerFn = <T>(fn: T) => fn;

const why = (error: unknown) => {
  const code = (error as { code?: string } | null)?.code;
  if (code === "rate_limited") return "Too many questions at once. Please wait a moment.";
  if (code === "not_granted") return "This preview needs your OK to ask Claude.";
  return "This preview can't reach Claude here.";
};

export const getUpdates = async (): Promise<LiveRecord> => ({ entries: [], checked: null });
export const getReview = async () => null;
export const decideReview = async () => ({ ok: false });
export const submitCaseReview = async () => ({ status: "draft" as const });
export const speakLive = async () => null;
export const listTrials = async () => ({ ok: false as const });
export const transcribeQuestion = async () => ({ ok: false as const, error: "" });

type Turn = { role: "user" | "assistant"; content: string };
export async function* askGuides({ data }: { data: { question: string; history?: Turn[] } }) {
  const before = (data.history ?? []).map((m) => `${m.role}: ${m.content}`).join("\n");
  try {
    for await (const text of stream(
      answerRules(data.question, data.history, RECORD),
      before
        ? `Previous conversation:\n${before}\n\nNew question: ${data.question}`
        : data.question,
    ))
      yield { type: "text" as const, text };
  } catch (error) {
    yield {
      type: "error" as const,
      error: `${why(error)} Here are the pages that match your question.`,
    };
  }
}

export async function* askHosts({ data }: { data: Parameters<typeof hostsPrompt>[0] }) {
  try {
    const { instructions, input } = hostsPrompt(data, RECORD);
    let said = 0;
    for await (const line of hostLines(stream(instructions, input))) {
      if (said++ === 4) break;
      yield { type: "line" as const, line };
    }
  } catch (error) {
    yield { type: "error" as const, error: why(error) };
  }
}

export async function* research({ data }: { data: { format: ReportFormat; question: string } }) {
  yield { type: "step" as const, label: "Reading the pages", detail: "Finding what fits" };
  const preset = REPORT_FORMATS.find((f) => f.id === data.format);
  const topic = data.format === "custom" ? data.question : REPORT_TOPICS[data.format];
  yield { type: "step" as const, label: "Writing", detail: "Every fact gets a source" };
  try {
    let text = "";
    for await (const piece of stream(
      reportRules(preset?.ask, passagesFor(topic, RECORD, 24)),
      preset ? `Write the ${preset.label} now.` : data.question,
    ))
      text += piece;
    yield { type: "report" as const, text, trials: [] };
  } catch (error) {
    yield { type: "error" as const, error: why(error) };
  }
}

export async function* makeScript({ data }: { data: { title: string; source: Track["source"] } }) {
  try {
    const text = sourceText(data.source, RECORD);
    if (!text) throw new Error("nothing to say");
    const { instructions, input } = scriptPrompt(data.title, text);
    for await (const line of hostLines(stream(instructions, input)))
      yield { type: "line" as const, line };
    yield { type: "done" as const };
  } catch {
    yield { type: "error" as const };
  }
}
