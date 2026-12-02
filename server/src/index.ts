import { Hono } from "hono";
import { loadCase } from "./store.ts";
import { PACKS } from "./evidence/official.ts";
import { callJson } from "./llm.ts";
import type { Env } from "./env.ts";
import type { CaseParams } from "./workflow.ts";

export { CaseWorkflow } from "./workflow.ts";

const MAX_TEXT = 8000;
const MAX_FILE_BYTES = 900_000; // base64 of a downsized image or a small PDF; workflow params must stay under 1 MiB
const FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

/** Masks card numbers and anything typed after "PIN" or "OTP" before storage or any model call. */
export function redact(text: string): string {
  return text
    .replace(/\b(?:\d[ -]?){13,19}\b/g, (m) => `•••• ${m.replace(/\D/g, "").slice(-4)}`)
    .replace(/\b(pin|otp|cvv|password)\s*[:=]?\s*\S+/gi, "$1 [hidden]");
}

async function sha(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return [...new Uint8Array(buf)].slice(0, 10).map((b) => b.toString(16).padStart(2, "0")).join("");
}

const lang = (h: string | undefined) => (h ?? "en").split(",")[0]!.split("-")[0]!.toLowerCase().slice(0, 2) || "en";

type Input = { text: string; language: string; country: string | null; file?: { mediaType: string; base64: string } };

async function createCase(env: Env, ip: string, input: Input): Promise<{ id: string } | { error: string; status: 400 | 429 | 503 }> {
  const text = redact((input.text ?? "").slice(0, MAX_TEXT)).trim();
  if (!text && !input.file) return { error: "Paste a message or add a photo or PDF.", status: 400 };
  if (input.file && (!FILE_TYPES.includes(input.file.mediaType) || input.file.base64.length > MAX_FILE_BYTES)) {
    return { error: "Use a JPEG, PNG, WebP or PDF under about 650 KB.", status: 400 };
  }
  const country = input.country && PACKS[input.country] ? input.country : input.country?.match(/^[A-Z]{2}$/) ? input.country : null;
  const language = /^[a-z]{2}$/.test(input.language) ? input.language : "en";
  const id = await sha(`${text}|${input.file?.base64.slice(0, 2000) ?? ""}|${language}`);

  const existing = await env.DB.prepare(`SELECT status FROM cases WHERE id = ?`).bind(id).first<{ status: string }>();
  if (existing && existing.status !== "failed") return { id };

  const { success } = await env.LIMITER.limit({ key: ip });
  if (!success) return { error: "Too many checks from your network. Wait a minute and try again.", status: 429 };
  const day = new Date().toISOString().slice(0, 10);
  const usage = await env.DB.prepare(`INSERT INTO daily_usage (day, cases) VALUES (?, 1) ON CONFLICT(day) DO UPDATE SET cases = cases + 1 RETURNING cases`).bind(day).first<{ cases: number }>();
  if ((usage?.cases ?? 0) > Number(env.DAILY_CASE_LIMIT)) return { error: "SecondLook has reached today's limit for the free demo. Try again tomorrow.", status: 503 };

  await env.DB.prepare(`INSERT OR REPLACE INTO cases (id, status, input_text, language, country) VALUES (?, 'running', ?, ?, ?)`).bind(id, text || "(attachment)", language, country).run();
  const params: CaseParams = { caseId: id, text, language, country, file: input.file };
  // A retried failed case needs a fresh instance id.
  await env.CASE_WORKFLOW.create({ id: existing ? `${id}-${Date.now()}` : id, params });
  return { id };
}

const app = new Hono<{ Bindings: Env }>();

app.get("/api/health", (c) => c.json({ ok: true, model: c.env.MODEL }));

app.post("/api/cases", async (c) => {
  const body = await c.req.json<Partial<Input>>().catch(() => null);
  if (!body) return c.json({ error: "Invalid request." }, 400);
  const r = await createCase(c.env, c.req.header("cf-connecting-ip") ?? "local", {
    text: String(body.text ?? ""), language: String(body.language ?? lang(c.req.header("accept-language"))), country: body.country ?? null, file: body.file,
  });
  return "error" in r ? c.json({ error: r.error }, r.status) : c.json(r, 202);
});

app.get("/api/cases/:id", async (c) => {
  const data = await loadCase(c.env.DB, c.req.param("id"));
  return data ? c.json(data) : c.json({ error: "Case not found." }, 404);
});

// Approving unlocks copy and share in the app. SecondLook itself never sends anything.
app.post("/api/cases/:id/actions/:aid", async (c) => {
  const { decision } = await c.req.json<{ decision: string }>().catch(() => ({ decision: "" }));
  if (decision !== "approve" && decision !== "reject") return c.json({ error: "decision must be approve or reject" }, 400);
  const r = await c.env.DB.prepare(`UPDATE actions SET status = ?, decided_at = datetime('now') WHERE case_id = ? AND id = ? AND status = 'pending_approval'`)
    .bind(decision === "approve" ? "approved" : "rejected", c.req.param("id"), c.req.param("aid")).run();
  return r.meta.changes ? c.json({ ok: true }) : c.json({ error: "Action not found or already decided." }, 409);
});

app.post("/api/cases/:id/reply", async (c) => {
  const { text } = await c.req.json<{ text: string }>().catch(() => ({ text: "" }));
  if (!text?.trim()) return c.json({ error: "Paste the reply you received." }, 400);
  const id = c.req.param("id");
  const row = await c.env.DB.prepare(`SELECT status FROM cases WHERE id = ?`).bind(id).first<{ status: string }>();
  if (row?.status !== "following_up") return c.json({ error: "This case is not waiting for a reply." }, 409);
  const instance = await c.env.CASE_WORKFLOW.get(id);
  await instance.sendEvent({ type: "reply", payload: { text: redact(text.slice(0, MAX_TEXT)) } });
  return c.json({ ok: true }, 202);
});

app.get("/api/cases/:id/calendar.ics", async (c) => {
  const data = await loadCase(c.env.DB, c.req.param("id"));
  const date = data?.explanation?.deadline ?? data?.record?.deadline;
  if (!data || !date || !/^\d{4}-\d{2}-\d{2}/.test(date)) return c.json({ error: "No deadline on this case." }, 404);
  const d = date.slice(0, 10).replaceAll("-", "");
  const title = `Deadline: ${data.record?.claimedSender ?? "payment"} (checked by SecondLook)`.replace(/[,;\\]/g, " ");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SecondLook//EN", "BEGIN:VEVENT", `UID:${data.id}@secondlook`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART;VALUE=DATE:${d}`, `SUMMARY:${title}`, `DESCRIPTION:https://secondlook.codewitheugene.top/app?case=${data.id}`, "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-P2D", "DESCRIPTION:Deadline in 2 days", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  return c.body(ics, 200, { "content-type": "text/calendar; charset=utf-8", "content-disposition": `attachment; filename="secondlook-${data.id}.ics"` });
});

// Web Share Target: the installed app receives shared text, links, images and PDFs here.
app.post("/app/share", async (c) => {
  const form = await c.req.formData().catch(() => null);
  if (!form) return c.redirect("/app", 303);
  const text = ["title", "text", "url"].map((k) => form.get(k)).filter((v): v is string => typeof v === "string" && !!v).join("\n");
  const file = form.get("file");
  let encoded: Input["file"];
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_FILE_BYTES * 0.74) return c.redirect(`/app?error=${encodeURIComponent("That file is too large. Take a screenshot instead.")}`, 303);
    const bytes = new Uint8Array(await file.arrayBuffer());
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    encoded = { mediaType: file.type, base64: btoa(bin) };
  }
  const r = await createCase(c.env, c.req.header("cf-connecting-ip") ?? "local", { text, language: lang(c.req.header("accept-language")), country: c.req.header("cf-ipcountry") ?? null, file: encoded });
  return "error" in r ? c.redirect(`/app?error=${encodeURIComponent(r.error)}`, 303) : c.redirect(`/app?case=${r.id}`, 303);
});

// "Ask SecondLook": the site guide, answering only from the site's own llms-full.txt.
app.post("/api/ask", async (c) => {
  const body = await c.req.json<{ messages?: { role: string; content: string }[] }>().catch(() => null);
  const msgs = (body?.messages ?? []).filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim() && m.content.length <= 1000).slice(-10);
  if (!msgs.length || msgs.at(-1)!.role !== "user") return c.json({ error: "Ask a question under 1,000 characters." }, 400);
  const { success } = await c.env.LIMITER.limit({ key: `ask:${c.req.header("cf-connecting-ip") ?? "local"}` });
  if (!success) return c.json({ error: "Too many questions at once. Try again in a minute." }, 429);
  const site = await (await c.env.ASSETS.fetch(new URL("/llms-full.txt", c.req.url))).text();
  try {
    const { data } = await callJson<{ reply: string }>(c.env, {
      system: `You are the guide on SecondLook's website. Answer questions about SecondLook, spotting scams and what to do after a scam, using ONLY the site text below plus widely accepted safety advice (call your bank, never share codes). If unsure, say so. Reply in the user's language, 2 to 5 short sentences, plain text. Link pages as paths like /how-it-works. To check a specific message, tell them to use /app. Never ask for card numbers, PINs, passwords or codes. Not legal or financial advice.\n\n<site>\n${site}\n</site>`,
      content: [{ type: "text", text: msgs.map((m) => `${m.role === "user" ? "User" : "Guide"}: ${m.content}`).join("\n") }],
      schema: { type: "object", properties: { reply: { type: "string" } }, required: ["reply"], additionalProperties: false },
      maxTokens: 500,
    });
    return c.json({ reply: data.reply });
  } catch {
    return c.json({ error: "The guide hit a problem. Try again." }, 502);
  }
});

// Minimal stateless MCP endpoint (JSON-RPC over HTTP POST) exposing one tool.
const TOOL = {
  name: "check_demand",
  description: "Check a message, letter or bill that asks someone for money. Returns a verdict computed from evidence (scam, genuine but incorrect, genuine or unsure), the evidence, a plain explanation and drafted next steps. Nothing is sent.",
  inputSchema: { type: "object", properties: { text: { type: "string", description: "The full message or bill text" }, language: { type: "string", description: "ISO 639-1 language for the explanation, default en" }, country: { type: "string", description: "ISO 3166-1 alpha-2 country of the recipient, optional" } }, required: ["text"] },
};

app.post("/mcp", async (c) => {
  const msg = await c.req.json<{ id?: number | string; method: string; params?: { name?: string; arguments?: Record<string, string> } }>().catch(() => null);
  if (!msg) return c.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400);
  const reply = (result: unknown) => c.json({ jsonrpc: "2.0", id: msg.id ?? null, result });
  if (msg.method === "initialize") return reply({ protocolVersion: "2025-11-25", capabilities: { tools: {} }, serverInfo: { name: "secondlook", version: "1.0.0" } });
  if (msg.method === "notifications/initialized") return c.body(null, 202);
  if (msg.method === "tools/list") return reply({ tools: [TOOL] });
  if (msg.method === "tools/call" && msg.params?.name === TOOL.name) {
    const a = msg.params.arguments ?? {};
    const r = await createCase(c.env, c.req.header("cf-connecting-ip") ?? "mcp", { text: a.text ?? "", language: a.language ?? "en", country: a.country?.toUpperCase() ?? null });
    if ("error" in r) return reply({ isError: true, content: [{ type: "text", text: r.error }] });
    for (let i = 0; i < 40; i++) {
      const data = await loadCase(c.env.DB, r.id);
      if (data && ["waiting_approval", "following_up", "done", "failed"].includes(data.status)) {
        const { record: _r, input: _i, steps: _s, ...rest } = data;
        return reply({ content: [{ type: "text", text: JSON.stringify({ ...rest, url: `https://secondlook.codewitheugene.top/app?case=${r.id}` }) }] });
      }
      await new Promise((res) => setTimeout(res, 1500));
    }
    return reply({ content: [{ type: "text", text: JSON.stringify({ status: "running", url: `https://secondlook.codewitheugene.top/app?case=${r.id}` }) }] });
  }
  return c.json({ jsonrpc: "2.0", id: msg.id ?? null, error: { code: -32601, message: "Method not found" } });
});

app.all("*", (c) => c.env.ASSETS.fetch(c.req.raw));

export default app;
