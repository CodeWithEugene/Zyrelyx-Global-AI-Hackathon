import { Hono } from "hono";
import { cors } from "hono/cors";
import { redact } from "./agents.ts";
import { clearCaseChildren, cloneCase, loadCase } from "./store.ts";
import { PACKS } from "./evidence/official.ts";
import { callJson } from "./llm.ts";
import type { Env } from "./env.ts";
import type { CaseParams } from "./workflow.ts";

export { CaseWorkflow } from "./workflow.ts";
export { redact };

const MAX_TEXT = 8000;
const MAX_FILE_BYTES = 900_000;
const FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MCP_VERSIONS = new Set(["2024-11-05", "2025-03-26", "2025-11-25"]);

async function sha(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return [...new Uint8Array(buf)].slice(0, 10).map((b) => b.toString(16).padStart(2, "0")).join("");
}

const lang = (h: string | undefined) => (h ?? "en").split(",")[0]!.split("-")[0]!.toLowerCase().slice(0, 2) || "en";

type RawFile = { mediaType?: unknown; base64?: unknown };
type Input = { text: string; language: string; country: string | null; sample?: boolean; session?: string | null; file?: RawFile };

function normalizeFile(raw: RawFile | undefined): { ok: true; file?: { mediaType: string; base64: string } } | { ok: false; error: string } {
  if (!raw) return { ok: true };
  if (typeof raw !== "object" || typeof raw.mediaType !== "string" || typeof raw.base64 !== "string") {
    return { ok: false, error: "Use a JPEG, PNG, WebP or PDF under about 650 KB." };
  }
  const base64 = raw.base64.replace(/^data:[^;]+;base64,/, "").trim();
  if (!FILE_TYPES.includes(raw.mediaType) || !base64 || base64.length > MAX_FILE_BYTES) {
    return { ok: false, error: "Use a JPEG, PNG, WebP or PDF under about 650 KB." };
  }
  return { ok: true, file: { mediaType: raw.mediaType, base64 } };
}

export async function createCase(env: Env, ip: string, input: Input): Promise<{ id: string } | { error: string; status: 400 | 429 | 503 }> {
  const text = redact((input.text ?? "").slice(0, MAX_TEXT)).trim();
  const parsedFile = normalizeFile(input.file);
  if (!parsedFile.ok) return { error: parsedFile.error, status: 400 };
  const file = parsedFile.file;
  if (!text && !file) return { error: "Paste a message or add a photo or PDF.", status: 400 };

  const rawCountry = typeof input.country === "string" ? input.country.trim().toUpperCase() : "";
  const country = rawCountry && PACKS[rawCountry] ? rawCountry : /^[A-Z]{2}$/.test(rawCountry) ? rawCountry : null;
  const language = /^[a-z]{2}$/.test(input.language) ? input.language : "en";
  const fileDigest = file ? await sha(`${file.mediaType}:${file.base64}`) : "";
  const baseId = await sha(`${text}|${fileDigest}|${language}|${country ?? ""}`);
  const cleanSession = input.sample && typeof input.session === "string" ? input.session.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32) : "";
  const id = cleanSession ? await sha(`${baseId}|${cleanSession}`) : baseId;

  const existing = await env.DB.prepare(`SELECT status FROM cases WHERE id = ?`).bind(id).first<{ status: string }>();
  if (existing && existing.status !== "failed") return { id };

  if (cleanSession && id !== baseId && !existing) {
    const { success: cloneAllowed } = await env.LIMITER.limit({ key: `sample:${ip}` });
    if (!cloneAllowed) return { error: "Too many checks from your network. Wait a minute and try again.", status: 429 };
    const cloned = await cloneCase(env.DB, baseId, id);
    if (cloned) return { id };
  }

  const { success } = await env.LIMITER.limit({ key: ip });
  if (!success) return { error: "Too many checks from your network. Wait a minute and try again.", status: 429 };
  const day = new Date().toISOString().slice(0, 10);
  const usage = await env.DB.prepare(`INSERT INTO daily_usage (day, cases) VALUES (?, 1) ON CONFLICT(day) DO UPDATE SET cases = cases + 1 RETURNING cases`).bind(day).first<{ cases: number }>();
  if ((usage?.cases ?? 0) > Number(env.DAILY_CASE_LIMIT)) return { error: "SecondLook has reached today's limit for the free demo. Try again tomorrow.", status: 503 };

  if (existing?.status === "failed") await clearCaseChildren(env.DB, id);
  const ins = await env.DB.prepare(
    `INSERT INTO cases (id, status, input_text, language, country, record, verdict, explanation, follow_up_at, cost_usd)
     VALUES (?, 'running', ?, ?, ?, NULL, NULL, NULL, NULL, 0)
     ON CONFLICT(id) DO UPDATE SET status = 'running', input_text = excluded.input_text, language = excluded.language,
     country = excluded.country, record = NULL, verdict = NULL, explanation = NULL, follow_up_at = NULL, cost_usd = 0
     WHERE cases.status = 'failed'`,
  ).bind(id, text || "(attachment)", language, country).run();
  if (!ins.meta.changes) return { id };

  const params: CaseParams = { caseId: id, text, language, country, seedBaseId: cleanSession ? baseId : undefined, file };
  await env.CASE_WORKFLOW.create({ id: existing ? `${id}-${Date.now()}` : id, params });
  return { id };
}

const app = new Hono<{ Bindings: Env }>();

app.use("/api/*", cors({ origin: "*", allowMethods: ["GET", "POST", "OPTIONS"], allowHeaders: ["Content-Type", "Accept"] }));
app.use("/mcp", cors({ origin: "*", allowMethods: ["POST", "GET", "DELETE", "OPTIONS"], allowHeaders: ["Content-Type", "Accept", "MCP-Protocol-Version", "Mcp-Session-Id"] }));

app.get("/api/health", (c) => c.json({ ok: true, model: c.env.MODEL }));

app.post("/api/cases", async (c) => {
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  if (!body || typeof body !== "object") return c.json({ error: "Invalid request." }, 400);
  const r = await createCase(c.env, c.req.header("cf-connecting-ip") ?? "local", {
    text: typeof body.text === "string" ? body.text : "",
    language: typeof body.language === "string" ? body.language : lang(c.req.header("accept-language")),
    country: typeof body.country === "string" ? body.country : null,
    sample: body.sample === true,
    session: typeof body.session === "string" ? body.session : null,
    file: body.file as RawFile | undefined,
  });
  return "error" in r ? c.json({ error: r.error }, r.status) : c.json(r, 202);
});

app.get("/api/cases/:id", async (c) => {
  const data = await loadCase(c.env.DB, c.req.param("id"));
  return data ? c.json(data) : c.json({ error: "Case not found." }, 404);
});

app.post("/api/cases/:id/actions/:aid", async (c) => {
  const body = await c.req.json<{ decision?: unknown }>().catch(() => null);
  const decision = typeof body?.decision === "string" ? body.decision : "";
  if (decision !== "approve" && decision !== "reject") return c.json({ error: "decision must be approve or reject" }, 400);
  const r = await c.env.DB.prepare(`UPDATE actions SET status = ?, decided_at = datetime('now') WHERE case_id = ? AND id = ? AND status = 'pending_approval'`)
    .bind(decision === "approve" ? "approved" : "rejected", c.req.param("id"), c.req.param("aid")).run();
  return r.meta.changes ? c.json({ ok: true }) : c.json({ error: "Action not found or already decided." }, 409);
});

app.post("/api/cases/:id/reply", async (c) => {
  const body = await c.req.json<{ text?: unknown }>().catch(() => null);
  const rawText = typeof body?.text === "string" ? body.text : "";
  if (!rawText.trim()) return c.json({ error: "Paste the reply you received." }, 400);
  const id = c.req.param("id");
  const row = await c.env.DB.prepare(`SELECT status, input_text, language, country FROM cases WHERE id = ?`).bind(id).first<{ status: string; input_text: string; language: string | null; country: string | null }>();
  if (row?.status !== "following_up") return c.json({ error: "This case is not waiting for a reply." }, 409);

  const ip = c.req.header("cf-connecting-ip") ?? "local";
  const { success } = await c.env.LIMITER.limit({ key: `reply:${ip}` });
  if (!success) return c.json({ error: "Too many requests from your network. Wait a minute and try again." }, 429);

  const claimed = await c.env.DB.prepare(`UPDATE cases SET follow_up_at = NULL WHERE id = ? AND status = 'following_up' AND follow_up_at IS NOT NULL`).bind(id).run();
  if (!claimed.meta.changes) return c.json({ error: "Reply is already being reviewed." }, 409);

  const cleanReply = redact(rawText.slice(0, MAX_TEXT));
  try {
    const instance = await c.env.CASE_WORKFLOW.get(id);
    await instance.sendEvent({ type: "reply", payload: { text: cleanReply } });
  } catch {
    await c.env.CASE_WORKFLOW.create({
      id: `${id}-fu-${Date.now()}`,
      params: { caseId: id, text: row.input_text, language: row.language ?? "en", country: row.country, replyText: cleanReply },
    });
  }
  return c.json({ ok: true }, 202);
});

app.get("/api/cases/:id/calendar.ics", async (c) => {
  const data = await loadCase(c.env.DB, c.req.param("id"));
  const date = data?.explanation?.deadline ?? data?.record?.deadline;
  if (!data || !date || !/^\d{4}-\d{2}-\d{2}/.test(date)) return c.json({ error: "No deadline on this case." }, 404);
  const d = date.slice(0, 10).replaceAll("-", "");
  const title = `Deadline: ${data.record?.claimedSender ?? "payment"} (checked by SecondLook)`.replace(/[\r\n,;\\]+/g, " ").trim();
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SecondLook//EN", "BEGIN:VEVENT", `UID:${data.id}@secondlook`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART;VALUE=DATE:${d}`, `SUMMARY:${title}`, `DESCRIPTION:https://secondlook.codewitheugene.top/app?case=${data.id}`, "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-P2D", "DESCRIPTION:Deadline in 2 days", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  return c.body(ics, 200, { "content-type": "text/calendar; charset=utf-8", "content-disposition": `attachment; filename="secondlook-${data.id}.ics"` });
});

app.post("/app/share", async (c) => {
  const form = await c.req.formData().catch(() => null);
  if (!form) return c.redirect("/app", 303);
  const text = ["title", "text", "url"].map((k) => form.get(k)).filter((v): v is string => typeof v === "string" && !!v).join("\n");
  const file = form.get("file");
  let encoded: Input["file"];
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_FILE_BYTES * 0.74) {
      return c.redirect(`/app?error=${encodeURIComponent("Open SecondLook once first, or choose the photo inside the app so your browser can resize it.")}`, 303);
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    encoded = { mediaType: file.type, base64: btoa(bin) };
  }
  const r = await createCase(c.env, c.req.header("cf-connecting-ip") ?? "local", { text, language: lang(c.req.header("accept-language")), country: c.req.header("cf-ipcountry") ?? null, file: encoded });
  return "error" in r ? c.redirect(`/app?error=${encodeURIComponent(r.error)}`, 303) : c.redirect(`/app?case=${r.id}`, 303);
});

app.post("/api/ask", async (c) => {
  const body = await c.req.json<{ messages?: { role: string; content: string }[] }>().catch(() => null);
  const msgs = (body?.messages ?? []).filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim() && m.content.length <= 1000).slice(-10);
  if (!msgs.length || msgs.at(-1)!.role !== "user") return c.json({ error: "Ask a question under 1,000 characters." }, 400);
  const { success } = await c.env.LIMITER.limit({ key: `ask:${c.req.header("cf-connecting-ip") ?? "local"}` });
  if (!success) return c.json({ error: "Too many questions at once. Try again in a minute." }, 429);
  const day = `ask:${new Date().toISOString().slice(0, 10)}`;
  const usage = await c.env.DB.prepare(`INSERT INTO daily_usage (day, cases) VALUES (?, 1) ON CONFLICT(day) DO UPDATE SET cases = cases + 1 RETURNING cases`).bind(day).first<{ cases: number }>();
  if ((usage?.cases ?? 0) > Number(c.env.DAILY_CASE_LIMIT) * 2) return c.json({ error: "The guide has reached today's demo limit. Try again tomorrow." }, 503);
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

const TOOL = {
  name: "check_demand",
  description: "Check a message, letter or bill that asks someone for money. Returns a verdict computed from evidence (scam, genuine_incorrect, genuine or unsure), the evidence, a plain explanation and drafted next steps. Nothing is sent.",
  inputSchema: { type: "object", properties: { text: { type: "string", description: "The full message or bill text" }, language: { type: "string", description: "ISO 639-1 language for the explanation, default en" }, country: { type: "string", description: "ISO 3166-1 alpha-2 country of the recipient, optional" } }, required: ["text"] },
};

app.on(["GET", "DELETE"], "/mcp", (c) => c.body(null, 405, { Allow: "POST, OPTIONS" }));

app.post("/mcp", async (c) => {
  const msg = await c.req.json<{ id?: number | string | null; method?: unknown; params?: { protocolVersion?: unknown; name?: unknown; arguments?: Record<string, unknown> } }>().catch(() => null);
  if (!msg || typeof msg.method !== "string") return c.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400);
  if (msg.id === undefined || msg.method.startsWith("notifications/")) return c.body(null, 202);
  const reply = (result: unknown) => c.json({ jsonrpc: "2.0", id: msg.id ?? null, result });
  if (msg.method === "ping") return reply({});
  if (msg.method === "initialize") {
    const requested = typeof msg.params?.protocolVersion === "string" && MCP_VERSIONS.has(msg.params.protocolVersion) ? msg.params.protocolVersion : "2025-11-25";
    return reply({ protocolVersion: requested, capabilities: { tools: {} }, serverInfo: { name: "secondlook", version: "1.0.0" } });
  }
  if (msg.method === "tools/list") return reply({ tools: [TOOL] });
  if (msg.method === "tools/call" && msg.params?.name === TOOL.name) {
    const a = msg.params.arguments && typeof msg.params.arguments === "object" ? msg.params.arguments : {};
    const text = typeof a.text === "string" ? a.text : "";
    const language = typeof a.language === "string" ? a.language : "en";
    const country = typeof a.country === "string" ? a.country.toUpperCase() : null;
    const r = await createCase(c.env, c.req.header("cf-connecting-ip") ?? "mcp", { text, language, country });
    if ("error" in r) return reply({ isError: true, content: [{ type: "text", text: r.error }] });
    for (let i = 0; i < 38; i++) {
      const row = await c.env.DB.prepare(`SELECT status FROM cases WHERE id = ?`).bind(r.id).first<{ status: string }>();
      if (row && ["waiting_approval", "following_up", "done", "failed"].includes(row.status)) {
        const data = await loadCase(c.env.DB, r.id);
        if (data) {
          const { record: _r, input: _i, steps: _s, ...rest } = data;
          return reply({ content: [{ type: "text", text: JSON.stringify({ ...rest, url: `https://secondlook.codewitheugene.top/app?case=${r.id}` }) }] });
        }
      }
      await new Promise((res) => setTimeout(res, 1500));
    }
    return reply({ content: [{ type: "text", text: JSON.stringify({ status: "running", url: `https://secondlook.codewitheugene.top/app?case=${r.id}` }) }] });
  }
  return c.json({ jsonrpc: "2.0", id: msg.id ?? null, error: { code: -32601, message: "Method not found" } });
});

app.all("*", (c) => c.env.ASSETS.fetch(c.req.raw));

export default app;
