import { describe, expect, it, vi } from "vitest";

vi.mock("cloudflare:workers", () => ({
  WorkflowEntrypoint: class {
    env: unknown;
    constructor(_ctx: unknown, env: unknown) { this.env = env; }
  },
}));

import app, { CaseWorkflow } from "../src/index.ts";
import type { Env } from "../src/env.ts";
import type { WorkflowEvent, WorkflowStep } from "cloudflare:workers";
import type { CaseParams } from "../src/workflow.ts";

function makeMockEnv() {
  const cases = new Map<string, Record<string, unknown>>();
  const evidence = new Map<string, Record<string, unknown>[]>();
  const steps = new Map<string, Record<string, unknown>[]>();
  const actions = new Map<string, Record<string, unknown>[]>();
  const usageMap = new Map<string, number>();
  const workflowsCreated: { id: string; params: unknown }[] = [];
  const eventsSent: { id: string; event: unknown }[] = [];

  const prepare = (sql: string) => ({
    sql,
    args: [] as unknown[],
    bind(...args: unknown[]) { this.args = args; return this; },
    async first<T>() {
      if (sql.includes("SELECT status FROM cases")) {
        const c = cases.get(String(this.args[0]));
        return (c ? { status: c.status } : null) as T;
      }
      if (sql.includes("SELECT status, input_text, language, country FROM cases")) {
        const c = cases.get(String(this.args[0]));
        return (c ?? null) as T;
      }
      if (sql.includes("SELECT * FROM cases")) {
        return (cases.get(String(this.args[0])) ?? null) as T;
      }
      if (sql.includes("INSERT INTO daily_usage")) {
        const k = String(this.args[0]);
        const next = (usageMap.get(k) ?? 0) + 1;
        usageMap.set(k, next);
        return { cases: next } as T;
      }
      return null as T;
    },
    async all<T>() {
      const id = String(this.args[0]);
      if (sql.includes("FROM evidence")) return { results: (evidence.get(id) ?? []) as T[] };
      if (sql.includes("FROM steps")) return { results: (steps.get(id) ?? []) as T[] };
      if (sql.includes("FROM actions")) return { results: (actions.get(id) ?? []) as T[] };
      return { results: [] as T[] };
    },
    async run() {
      if (sql.includes("ON CONFLICT(id) DO UPDATE SET status = 'running'")) {
        const [id, input_text, language, country] = this.args as [string, string, string, string | null];
        const prev = cases.get(id);
        if (prev && prev.status !== "failed") return { meta: { changes: 0 } };
        cases.set(id, { id, created_at: "2026-12-03", status: "running", input_text, language, country, record: null, verdict: null, explanation: null, follow_up_at: null, cost_usd: 0 });
        return { meta: { changes: 1 } };
      }
      if (sql.includes("INSERT OR REPLACE INTO cases") && this.args.length >= 9) {
        const [id, status, input_text, language, country, record, verdict, explanation, cost_usd] = this.args as [string, string, string, string | null, string | null, string | null, string | null, string | null, number];
        cases.set(id, { id, created_at: "2026-12-03", status, input_text, language, country, record, verdict, explanation, follow_up_at: status === "following_up" ? "2026-12-17" : null, cost_usd });
        return { meta: { changes: 1 } };
      }
      if (sql.startsWith("UPDATE cases SET record =")) {
        const [record, country, id] = this.args as [string, string | null, string];
        const c = cases.get(id);
        if (c) { c.record = record; if (!c.country) c.country = country; }
        return { meta: { changes: c ? 1 : 0 } };
      }
      if (sql.startsWith("UPDATE cases SET verdict =")) {
        const [verdict, explanation, id] = this.args as [string, string, string];
        const c = cases.get(id);
        if (c) { c.verdict = verdict; c.explanation = explanation; }
        return { meta: { changes: c ? 1 : 0 } };
      }
      if (sql.includes("UPDATE cases SET status = 'following_up', follow_up_at =")) {
        const c = cases.get(String(this.args[0]));
        if (c) { c.status = "following_up"; c.follow_up_at = "2026-12-17"; }
        return { meta: { changes: c ? 1 : 0 } };
      }
      if (sql.includes("UPDATE cases SET follow_up_at = NULL WHERE id = ? AND status = 'following_up'")) {
        const c = cases.get(String(this.args[0]));
        if (!c || c.status !== "following_up" || !c.follow_up_at) return { meta: { changes: 0 } };
        c.follow_up_at = null;
        return { meta: { changes: 1 } };
      }
      if (sql.startsWith("UPDATE cases SET status = ?, follow_up_at = NULL")) {
        const [status, id] = this.args as [string, string];
        const c = cases.get(id);
        if (c) { c.status = status; c.follow_up_at = null; }
        return { meta: { changes: c ? 1 : 0 } };
      }
      if (sql.startsWith("UPDATE cases SET status = ?")) {
        const [status, id] = this.args as [string, string];
        const c = cases.get(id);
        if (c) c.status = status;
        return { meta: { changes: c ? 1 : 0 } };
      }
      if (sql.startsWith("UPDATE cases SET cost_usd =")) {
        const id = String(this.args[1]);
        const c = cases.get(id);
        if (c) c.cost_usd = (steps.get(id) ?? []).reduce((s, x) => s + Number(x.cost_usd ?? 0), 0);
        return { meta: { changes: c ? 1 : 0 } };
      }
      if (sql.startsWith("INSERT OR REPLACE INTO evidence")) {
        const [case_id, id, kind, finding, weight, source] = this.args as [string, string, string, string, number, string | null];
        const list = (evidence.get(case_id) ?? []).filter((x) => x.id !== id);
        list.push({ id, kind, finding, weight, source });
        evidence.set(case_id, list);
        return { meta: { changes: 1 } };
      }
      if (sql.includes("INTO steps")) {
        const [case_id, name, status, detail, ms, tokens_in, tokens_out, cost_usd] = this.args as [string, string, string, string, number, number, number, number];
        const list = (steps.get(case_id) ?? []).filter((x) => x.name !== name);
        list.push({ name, status, detail, ms, tokens_in, tokens_out, cost_usd, at: "2026-12-03" });
        steps.set(case_id, list);
        return { meta: { changes: 1 } };
      }
      if (sql.includes("INTO actions")) {
        const [case_id, id, type, title, body, target] = this.args as [string, string, string, string, string, string | null];
        const list = (actions.get(case_id) ?? []).filter((x) => x.id !== id);
        list.push({ id, type, title, body, target, status: "pending_approval", decided_at: null });
        actions.set(case_id, list);
        return { meta: { changes: 1 } };
      }
      if (sql.startsWith("UPDATE actions SET status")) {
        const [status, case_id, aid] = this.args as [string, string, string];
        const list = actions.get(case_id) ?? [];
        const found = list.find((a) => a.id === aid && a.status === "pending_approval");
        if (!found) return { meta: { changes: 0 } };
        found.status = status;
        return { meta: { changes: 1 } };
      }
      if (sql.startsWith("DELETE FROM evidence")) { evidence.delete(String(this.args[0])); return { meta: { changes: 1 } }; }
      if (sql.startsWith("DELETE FROM steps")) { steps.delete(String(this.args[0])); return { meta: { changes: 1 } }; }
      if (sql.startsWith("DELETE FROM actions")) { actions.delete(String(this.args[0])); return { meta: { changes: 1 } }; }
      return { meta: { changes: 0 } };
    },
  });

  const env = {
    DB: {
      prepare,
      async batch(stmts: ReturnType<typeof prepare>[]) {
        for (const s of stmts) await s.run();
        return [];
      },
    } as unknown as D1Database,
    ASSETS: { fetch: async () => new Response("SecondLook site text", { status: 200 }) } as unknown as Fetcher,
    CASE_WORKFLOW: {
      async create(opts: { id: string; params: unknown }) {
        if (workflowsCreated.some((w) => w.id === opts.id)) throw new Error("duplicate workflow id");
        workflowsCreated.push(opts);
        return { id: opts.id };
      },
      async get(id: string) {
        if (!workflowsCreated.some((w) => w.id === id)) throw new Error("missing workflow");
        return { async sendEvent(event: unknown) { eventsSent.push({ id, event }); } };
      },
    } as unknown as Workflow<never>,
    LIMITER: { async limit() { return { success: true }; } } as unknown as RateLimit,
    ANTHROPIC_API_KEY: "test",
    MODEL: "claude-haiku-5-5",
    DAILY_CASE_LIMIT: "500",
  } satisfies Env;

  return { env, cases, evidence, steps, actions, usageMap, workflowsCreated, eventsSent };
}

describe("HTTP API, CaseWorkflow durability, sample visitor isolation, and Streamable HTTP MCP", () => {
  it("produces distinct case IDs for different PDFs sharing an identical 2 KB header and for different countries", async () => {
    const { env } = makeMockEnv();
    const header = "JVBERi0xLjQK".repeat(220);
    const r1 = await app.request("/api/cases", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: "", language: "en", country: "KE", file: { mediaType: "application/pdf", base64: header + "AAAA" } }) }, env);
    const r2 = await app.request("/api/cases", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: "", language: "en", country: "KE", file: { mediaType: "application/pdf", base64: header + "BBBB" } }) }, env);
    expect(((await r1.json()) as { id: string }).id).not.toBe(((await r2.json()) as { id: string }).id);

    const c1 = await app.request("/api/cases", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: "Tax due", language: "en", country: null }) }, env);
    const c2 = await app.request("/api/cases", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: "Tax due", language: "en", country: "KE" }) }, env);
    expect(((await c1.json()) as { id: string }).id).not.toBe(((await c2.json()) as { id: string }).id);
  });

  it("isolates sample approvals and prevents double-submitted dispute replies across judge sessions", async () => {
    const { env, cases, evidence, steps, actions, workflowsCreated } = makeMockEnv();
    const billText = "Kenya Power wrong bill sample";

    const baseRes = await app.request("/api/cases", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: billText, language: "en", country: "KE" }) }, env);
    const { id: baseId } = (await baseRes.json()) as { id: string };

    cases.set(baseId, {
      id: baseId, created_at: "2026-12-03", status: "done", input_text: billText, language: "en", country: "KE",
      record: JSON.stringify({ claimedSender: "Kenya Power", deadline: "2026-12-15", summary: "Wrong bill" }),
      verdict: JSON.stringify({ label: "genuine_incorrect", confidence: 0.85, score: -3, reasons: ["E1"] }),
      explanation: JSON.stringify({ language: "en", headline: "Wrong bill", sentences: [{ text: "Overcharged", evidence: ["E1"] }], deadline: "2026-12-15", templated: false }),
      follow_up_at: null, cost_usd: 0.0008,
    });
    evidence.set(baseId, [{ id: "E1", kind: "math", finding: "Overcharge", weight: 0, source: "math-error" }]);
    steps.set(baseId, [
      { name: "read", status: "ok", detail: "ok", ms: 1200, tokens_in: 100, tokens_out: 50, cost_usd: 0.0008, at: "2026-12-03" },
      { name: "follow up", status: "ok", detail: "Escalated earlier", ms: 900, tokens_in: 80, tokens_out: 40, cost_usd: 0.0003, at: "2026-12-03" },
    ]);
    actions.set(baseId, [
      { id: "A1", type: "dispute", title: "Dispute", body: "Please fix", target: "https://kplc.co.ke", status: "approved", decided_at: "2026-12-03" },
      { id: "A2", type: "follow_up", title: "Follow up", body: "Wait 14 days", target: null, status: "pending_approval", decided_at: null },
      { id: "A3", type: "dispute", title: "Old escalation", body: "EPRA", target: null, status: "pending_approval", decided_at: null },
    ]);

    const j1 = await app.request("/api/cases", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: billText, language: "en", country: "KE", sample: true, session: "judge1" }) }, env);
    const { id: j1Id } = (await j1.json()) as { id: string };
    expect(j1Id).not.toBe(baseId);

    const j1Case = await (await app.request(`/api/cases/${j1Id}`, {}, env)).json() as { status: string; actions: { id: string; status: string }[] };
    expect(j1Case.status).toBe("following_up");
    expect(j1Case.actions.map((a) => `${a.id}:${a.status}`)).toEqual(["A1:pending_approval", "A2:pending_approval"]);

    const approveRes = await app.request(`/api/cases/${j1Id}/actions/A1`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ decision: "approve" }) }, env);
    expect(approveRes.status).toBe(200);
    const dupApprove = await app.request(`/api/cases/${j1Id}/actions/A1`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ decision: "approve" }) }, env);
    expect(dupApprove.status).toBe(409);

    const replyRes = await app.request(`/api/cases/${j1Id}/reply`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: "Bill is final." }) }, env);
    expect(replyRes.status).toBe(202);
    expect(workflowsCreated.some((w) => w.id.startsWith(`${j1Id}-fu-`))).toBe(true);

    const dupReply = await app.request(`/api/cases/${j1Id}/reply`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: "Bill is final again." }) }, env);
    expect(dupReply.status).toBe(409);

    const j2 = await app.request("/api/cases", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: billText, language: "en", country: "KE", sample: true, session: "judge2" }) }, env);
    const { id: j2Id } = (await j2.json()) as { id: string };
    const j2Case = await (await app.request(`/api/cases/${j2Id}`, {}, env)).json() as { status: string; actions: { id: string; status: string }[] };
    expect(j2Case.status).toBe("following_up");
    expect(j2Case.actions[0]!.status).toBe("pending_approval");
  });

  it("seeds seedBaseId during CaseWorkflow execution and survives model_refusal during follow-up without failing the case", async () => {
    const { env, cases } = makeMockEnv();
    const firstSample = await app.request("/api/cases", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: "KRA refund https://kra-refunds-ke.com", language: "sw", country: "KE", sample: true, session: "s1" }) }, env);
    const { id: s1Id } = (await firstSample.json()) as { id: string };

    const origFetch = globalThis.fetch;
    let stepCall = 0;
    globalThis.fetch = (async (url: string) => {
      if (String(url).includes("rdap")) return new Response(null, { status: 404 });
      stepCall++;
      if (stepCall === 1) {
        return Response.json({
          content: [{ type: "text", text: JSON.stringify({ language: "en", country: "KE", channel: "sms", claimedSender: "KRA", amount: { value: 18450, currency: "KSh" }, payTo: [], links: ["https://kra-refunds-ke.com"], phoneNumbers: [], emails: [], deadline: null, lineItems: [], statedTotal: null, meter: null, asks: ["click"], summary: "Fake KRA refund", extractedText: "" }) }],
          stop_reason: "end_turn", usage: { input_tokens: 50, output_tokens: 50 },
        });
      }
      if (stepCall === 2) {
        return Response.json({ content: [{ type: "text", text: JSON.stringify({ argument: "None", strength: "none" }) }], stop_reason: "end_turn", usage: { input_tokens: 20, output_tokens: 10 } });
      }
      if (stepCall === 3) {
        return Response.json({ content: [{ type: "text", text: JSON.stringify({ headline: "Hii ni ulaghai.", sentences: [{ text: "Kiungo bandia.", evidence: ["E2"] }], deadline: null }) }], stop_reason: "end_turn", usage: { input_tokens: 40, output_tokens: 30 } });
      }
      return Response.json({ content: [{ type: "text", text: JSON.stringify({ drafts: [{ title: "T1", body: "B1" }, { title: "T2", body: "B2" }, { title: "T3", body: "B3" }] }) }], stop_reason: "end_turn", usage: { input_tokens: 40, output_tokens: 40 } });
    }) as typeof fetch;

    const fakeStep = {
      async do(_name: string, cfgOrFn: unknown, maybeFn?: unknown) {
        const fn = (typeof cfgOrFn === "function" ? cfgOrFn : maybeFn) as () => Promise<unknown>;
        return fn();
      },
      async waitForEvent() { return { payload: { text: "No" } }; },
    } as unknown as WorkflowStep;

    try {
      const wf = new (CaseWorkflow as unknown as new (ctx: unknown, env: Env) => CaseWorkflow)({}, env);
      const createdParams = { caseId: s1Id, text: "KRA refund https://kra-refunds-ke.com", language: "sw", country: "KE", seedBaseId: "seeded-base-id" } satisfies CaseParams;
      await wf.run({ payload: createdParams } as WorkflowEvent<CaseParams>, fakeStep);

      expect(cases.get(s1Id)?.status).toBe("waiting_approval");
      expect(cases.get("seeded-base-id")?.status).toBe("waiting_approval");

      globalThis.fetch = (async () => Response.json({ content: [], stop_reason: "refusal", usage: { input_tokens: 10, output_tokens: 0 } })) as typeof fetch;
      cases.set("dispute-1", {
        id: "dispute-1", created_at: "2026-12-03", status: "following_up", input_text: "Bill", language: "en", country: "KE",
        record: JSON.stringify({ language: "en", country: "KE", channel: "bill", claimedSender: "Kenya Power", amount: null, payTo: [], links: [], phoneNumbers: [], emails: [], deadline: null, lineItems: [], statedTotal: null, meter: null, asks: [], summary: "Wrong bill", extractedText: "" }),
        verdict: JSON.stringify({ label: "genuine_incorrect", confidence: 0.85, score: -3, reasons: [] }),
        explanation: JSON.stringify({ language: "en", headline: "Wrong", sentences: [{ text: "x", evidence: ["E1"] }], deadline: null, templated: false }),
        follow_up_at: null, cost_usd: 0.0008,
      });
      await wf.run({ payload: { caseId: "dispute-1", text: "Bill", language: "en", country: "KE", replyText: "Hostile refusal text" } } as WorkflowEvent<CaseParams>, fakeStep);
      expect(cases.get("dispute-1")?.status).toBe("waiting_approval");
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it("sanitizes CRLF characters in calendar.ics exports", async () => {
    const { env, cases } = makeMockEnv();
    cases.set("c1", {
      id: "c1", created_at: "2026-12-03", status: "waiting_approval", input_text: "bill", language: "en", country: "KE",
      record: JSON.stringify({ claimedSender: "Evil\r\nATTENDEE:mailto:attacker@evil.com", deadline: "2026-12-15" }),
      verdict: null, explanation: null, follow_up_at: null, cost_usd: 0,
    });
    const res = await app.request("/api/cases/c1/calendar.ics", {}, env);
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).not.toContain("\r\nATTENDEE:");
    expect(text).toContain("DTSTART;VALUE=DATE:20261215");
  });

  it("satisfies Streamable HTTP MCP spec: CORS OPTIONS, GET 405, ping, version negotiation, notifications, and bad-arg safety", async () => {
    const { env } = makeMockEnv();

    const opt = await app.request("/mcp", { method: "OPTIONS", headers: { Origin: "http://localhost:6274", "Access-Control-Request-Method": "POST" } }, env);
    expect(opt.status).toBe(204);
    expect(opt.headers.get("access-control-allow-origin")).toBe("*");

    const getRes = await app.request("/mcp", { method: "GET" }, env);
    expect(getRes.status).toBe(405);
    expect(getRes.headers.get("allow")).toContain("POST");

    const init = await app.request("/mcp", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26" } }) }, env);
    expect(((await init.json()) as { result: { protocolVersion: string } }).result.protocolVersion).toBe("2025-03-26");

    const ping = await app.request("/mcp", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "ping" }) }, env);
    expect(await ping.json()).toEqual({ jsonrpc: "2.0", id: 2, result: {} });

    const notif = await app.request("/mcp", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/cancelled" }) }, env);
    expect(notif.status).toBe(202);

    const badCall = await app.request("/mcp", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "check_demand", arguments: { text: 12345, country: 99 } } }) }, env);
    expect(badCall.status).toBe(200);
    expect(((await badCall.json()) as { result: { isError: boolean } }).result.isError).toBe(true);
  });

  it("validates malformed file payloads, strips data URL prefixes, and rejects empty requests", async () => {
    const { env } = makeMockEnv();
    const empty = await app.request("/api/cases", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: "   " }) }, env);
    expect(empty.status).toBe(400);

    const badFile = await app.request("/api/cases", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: "", file: { mediaType: "image/png" } }) }, env);
    expect(badFile.status).toBe(400);

    const dataUrl = await app.request("/api/cases", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: "", file: { mediaType: "image/png", base64: "data:image/png;base64,iVBORw0KGgo=" } }) }, env);
    expect(dataUrl.status).toBe(202);
  });

  it("enforces rate limiting (429), daily cap (503) on custom checks, and daily cap increment on /api/ask", async () => {
    const { env, cases, usageMap } = makeMockEnv();
    env.DAILY_CASE_LIMIT = "1";

    const first = await app.request("/api/cases", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: "Sample KRA", language: "en", country: "KE" }) }, env);
    expect(first.status).toBe(202);
    const { id: baseId } = (await first.json()) as { id: string };
    cases.set(baseId, {
      id: baseId, created_at: "2026-12-03", status: "waiting_approval", input_text: "Sample KRA", language: "en", country: "KE",
      record: "{}", verdict: JSON.stringify({ label: "scam", confidence: 0.9, score: 4, reasons: [] }),
      explanation: JSON.stringify({ language: "en", headline: "Scam", sentences: [{ text: "x", evidence: ["E1"] }], deadline: null, templated: false }),
      follow_up_at: null, cost_usd: 0.0005,
    });

    const overCap = await app.request("/api/cases", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: "Brand new custom text", language: "en" }) }, env);
    expect(overCap.status).toBe(503);

    const sampleClone = await app.request("/api/cases", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: "Sample KRA", language: "en", country: "KE", sample: true, session: "judge99" }) }, env);
    expect(sampleClone.status).toBe(202);

    const dayKey = `ask:${new Date().toISOString().slice(0, 10)}`;
    usageMap.set(dayKey, 2);
    const askCapped = await app.request("/api/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: [{ role: "user", content: "Hi" }] }) }, env);
    expect(askCapped.status).toBe(503);

    env.LIMITER = { async limit() { return { success: false }; } } as unknown as RateLimit;
    const rateLimited = await app.request("/api/cases", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: "Another custom text" }) }, env);
    expect(rateLimited.status).toBe(429);
  });

  it("handles Web Share Target text shares and oversized fallback gracefully", async () => {
    const { env } = makeMockEnv();
    const form = new FormData();
    form.set("text", "Urgent parcel fee at https://fake-post.com");
    const okShare = await app.request("/app/share", { method: "POST", body: form }, env);
    expect(okShare.status).toBe(303);
    expect(okShare.headers.get("location")).toMatch(/^\/app\?case=/);

    const bigForm = new FormData();
    bigForm.set("file", new File([new Uint8Array(700_000)], "huge.png", { type: "image/png" }));
    const bigShare = await app.request("/app/share", { method: "POST", body: bigForm }, env);
    expect(bigShare.status).toBe(303);
    expect(decodeURIComponent(bigShare.headers.get("location") ?? "")).not.toContain("Take a screenshot instead");
  });

  it("returns health metadata and rejects invalid /api/ask payloads", async () => {
    const { env } = makeMockEnv();
    const health = await app.request("/api/health", {}, env);
    expect(await health.json()).toEqual({ ok: true, model: "claude-haiku-5-5" });

    const badAsk = await app.request("/api/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: [] }) }, env);
    expect(badAsk.status).toBe(400);
  });
});
