export type LlmEnv = { ANTHROPIC_API_KEY: string; MODEL: string };
export type Usage = { tokensIn: number; tokensOut: number; costUsd: number };
export type Block =
  | { type: "text"; text: string }
  | { type: "image"; source: { type: "base64"; media_type: string; data: string } }
  | { type: "document"; source: { type: "base64"; media_type: "application/pdf"; data: string } };

const PRICE_IN = 0.1 / 1e6;
const PRICE_OUT = 0.5 / 1e6;

export class LlmError extends Error {}

export async function callJson<T>(
  env: LlmEnv,
  opts: { system: string; content: Block[]; schema: object; maxTokens: number },
  f: typeof fetch = fetch,
): Promise<{ data: T; usage: Usage }> {
  let maxTokens = opts.maxTokens;
  const total: Usage = { tokensIn: 0, tokensOut: 0, costUsd: 0 };
  const body = () => JSON.stringify({
    model: env.MODEL,
    max_tokens: maxTokens,
    system: opts.system,
    output_config: { effort: "low", format: { type: "json_schema", schema: opts.schema } },
    messages: [{ role: "user", content: opts.content }],
  });
  let last = "";
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 400 * 2 ** attempt + Math.random() * 250));
    const res = await f("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: AbortSignal.timeout(25_000),
      headers: { "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: body(),
    }).catch((e: Error) => ({ ok: false, status: 0, text: async () => e.message }) as Response);
    if (!res.ok) {
      last = `${res.status} ${(await res.text()).slice(0, 200)}`;
      if (res.status === 429 || res.status >= 500 || res.status === 0) continue;
      throw new LlmError(last);
    }
    const msg = (await res.json()) as { content: { type: string; text?: string }[]; stop_reason: string; usage?: { input_tokens?: number; output_tokens?: number } };
    const tokensIn = msg.usage?.input_tokens ?? 0;
    const tokensOut = msg.usage?.output_tokens ?? 0;
    total.tokensIn += tokensIn;
    total.tokensOut += tokensOut;
    total.costUsd += tokensIn * PRICE_IN + tokensOut * PRICE_OUT;
    if (msg.stop_reason === "refusal" || msg.stop_reason === "content_filter") {
      throw new LlmError(`model_${msg.stop_reason}`);
    }
    const text = msg.content.find((c) => c.type === "text")?.text ?? "";
    try {
      return { data: JSON.parse(text) as T, usage: total };
    } catch {
      last = `invalid JSON (stop_reason ${msg.stop_reason})`;
      if (msg.stop_reason === "max_tokens") maxTokens *= 2;
    }
  }
  throw new LlmError(last);
}
