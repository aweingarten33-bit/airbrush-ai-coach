// Every AI call on the site goes through here. It runs on Cloudflare Workers AI's free plan: when the day's free
// share is used up, calls are refused instead of billed. Never add a payment card to that account.
// AI_BASE_URL can point at any other service with OpenAI-style chat completions.
const account = () =>
  `https://api.cloudflare.com/client/v4/accounts/${process.env["CLOUDFLARE_ACCOUNT_ID"] ?? ""}/ai`;
const base = () => (process.env["AI_BASE_URL"] ?? `${account()}/v1`).replace(/\/$/, "");
const headers = () => ({
  authorization: `Bearer ${process.env["AI_API_KEY"] ?? ""}`,
  "content-type": "application/json",
});

/** The AI service refused or could not be reached. Visitors get a plain message; the reason goes to the log. */
export class AiError extends Error {}
/** The free share for today is gone. It comes back at midnight UTC. */
export class AiSpent extends AiError {}

/** Midnight UTC in the hour New York sees: 7 p.m. in winter, 8 p.m. in summer. */
export function backAt(now = new Date()) {
  const midnight = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1),
  );
  const hour = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    timeZone: "America/New_York",
  }).format(midnight);
  return `${hour.replace("AM", "a.m.").replace("PM", "p.m.")} Eastern time`;
}

export const sorry = (error: unknown, otherwise: string) =>
  error instanceof AiSpent
    ? `The AI helper has finished for today. It will be back after ${backAt()}.`
    : otherwise;

async function call(url: string, init: RequestInit) {
  const res = await fetch(url, init).catch((e: unknown) => {
    throw new AiError(`AI service unreachable: ${String(e)}`);
  });
  if (!res.ok) {
    const why = (await res.text()).slice(0, 300);
    if (res.status === 429 && /3036|daily free allocation/i.test(why)) throw new AiSpent(why);
    throw new AiError(`AI service answered ${res.status}: ${why}`);
  }
  return res;
}

type Request = { instructions: string; input: string; maxTokens?: number };

/** Streams the answer as pieces of text. */
export async function* streamText({ instructions, input, maxTokens = 1200 }: Request) {
  const res = await call(`${base()}/chat/completions`, {
    method: "POST",
    headers: headers(),
    signal: AbortSignal.timeout(120_000),
    body: JSON.stringify({
      model: process.env["AI_MODEL"] ?? "@cf/openai/gpt-oss-120b",
      messages: [
        { role: "system", content: instructions },
        { role: "user", content: input },
      ],
      reasoning_effort: "low",
      max_tokens: maxTokens, // one runaway answer must not eat the day's free share
      stream: true,
    }),
  });
  if (!res.body) throw new AiError("AI service sent nothing");
  let buffer = "";
  let finished = false;
  const body = res.body.pipeThrough(new TextDecoderStream()) as unknown as AsyncIterable<string>;
  for await (const piece of body) {
    buffer += piece;
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (!data) continue;
      if (data === "[DONE]") {
        finished = true;
        continue;
      }
      const event = JSON.parse(data) as {
        error?: unknown;
        choices?: { delta?: { content?: string | null }; finish_reason?: string | null }[];
      };
      if (event.error) throw new AiError(`AI answer failed: ${data.slice(0, 300)}`);
      const choice = event.choices?.[0];
      if (choice?.delta?.content) yield choice.delta.content;
      if (choice?.finish_reason) finished = true;
    }
  }
  if (!finished) throw new AiError("AI answer was cut off");
}

export async function writeText(request: Request) {
  let text = "";
  for await (const piece of streamText(request)) text += piece;
  return text;
}

/** Turns a recorded question into text with Whisper, on the same free plan. The recording is not kept. */
export async function transcribe(audio: Blob) {
  const res = await call(`${account()}/run/@cf/openai/whisper-large-v3-turbo`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      audio: Buffer.from(await audio.arrayBuffer()).toString("base64"),
      language: "en",
      // Names no company or product: a hint can put words in someone's mouth.
      initial_prompt: "A question about talc, asbestos and mesothelioma.",
    }),
    signal: AbortSignal.timeout(60_000),
  });
  const reply = (await res.json()) as { result?: { text?: string } };
  return (reply.result?.text ?? "").trim();
}
