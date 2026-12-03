import type { ActionDraft, DemandRecord, Evidence, Explanation, Verdict } from "./schema.ts";
import type { Usage } from "./llm.ts";

export type CaseRow = {
  id: string; created_at: string; status: string; input_text: string; language: string | null; country: string | null;
  record: string | null; verdict: string | null; explanation: string | null; follow_up_at: string | null; cost_usd: number;
};

export async function logStep(db: D1Database, caseId: string, name: string, status: "ok" | "failed" | "skipped", detail: string, ms: number, usage?: Usage) {
  await db.batch([
    db.prepare(
      `INSERT INTO steps (case_id, name, status, detail, ms, tokens_in, tokens_out, cost_usd) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (case_id, name) DO UPDATE SET status = excluded.status, detail = excluded.detail, ms = excluded.ms,
       tokens_in = excluded.tokens_in, tokens_out = excluded.tokens_out, cost_usd = excluded.cost_usd, at = datetime('now')`,
    ).bind(caseId, name, status, detail.slice(0, 500), Math.max(0, Math.round(ms)), usage?.tokensIn ?? 0, usage?.tokensOut ?? 0, usage?.costUsd ?? 0),
    db.prepare(`UPDATE cases SET cost_usd = (SELECT COALESCE(SUM(cost_usd), 0) FROM steps WHERE case_id = ?) WHERE id = ?`).bind(caseId, caseId),
  ]);
}

export const setStatus = (db: D1Database, id: string, status: string) => db.prepare(`UPDATE cases SET status = ? WHERE id = ?`).bind(status, id).run();

export const saveRecord = (db: D1Database, id: string, r: DemandRecord) =>
  db.prepare(`UPDATE cases SET record = ?, country = COALESCE(country, ?) WHERE id = ?`).bind(JSON.stringify(r), r.country, id).run();

export async function saveEvidence(db: D1Database, id: string, evidence: Evidence[]) {
  if (!evidence.length) return;
  await db.batch(evidence.map((e) =>
    db.prepare(`INSERT OR REPLACE INTO evidence (case_id, id, kind, finding, weight, source) VALUES (?, ?, ?, ?, ?, ?)`)
      .bind(id, e.id, e.kind, e.finding, e.mathError ? 0 : e.weight, e.source ?? (e.mathError ? "math-error" : null))));
}

export const saveVerdict = (db: D1Database, id: string, v: Verdict, ex: Explanation) =>
  db.prepare(`UPDATE cases SET verdict = ?, explanation = ? WHERE id = ?`).bind(JSON.stringify(v), JSON.stringify(ex), id).run();

export async function saveActions(db: D1Database, id: string, actions: ActionDraft[]) {
  if (!actions.length) return;
  await db.batch(actions.map((a) =>
    db.prepare(`INSERT OR IGNORE INTO actions (case_id, id, type, title, body, target) VALUES (?, ?, ?, ?, ?, ?)`).bind(id, a.id, a.type, a.title, a.body, a.target)));
}

export async function clearCaseChildren(db: D1Database, id: string) {
  await db.batch([
    db.prepare(`DELETE FROM evidence WHERE case_id = ?`).bind(id),
    db.prepare(`DELETE FROM steps WHERE case_id = ?`).bind(id),
    db.prepare(`DELETE FROM actions WHERE case_id = ?`).bind(id),
  ]);
}

export async function cloneCase(db: D1Database, sourceId: string, targetId: string): Promise<boolean> {
  const row = await db.prepare(`SELECT * FROM cases WHERE id = ?`).bind(sourceId).first<CaseRow>();
  if (!row || !["waiting_approval", "following_up", "done"].includes(row.status) || !row.verdict || !row.explanation) return false;
  const [evRes, stRes, acRes] = await Promise.all([
    db.prepare(`SELECT id, kind, finding, weight, source FROM evidence WHERE case_id = ? ORDER BY CAST(SUBSTR(id, 2) AS INTEGER)`).bind(sourceId).all<{ id: string; kind: string; finding: string; weight: number; source: string | null }>(),
    db.prepare(`SELECT name, status, detail, ms, tokens_in, tokens_out, cost_usd FROM steps WHERE case_id = ? ORDER BY at, rowid`).bind(sourceId).all<{ name: string; status: string; detail: string; ms: number; tokens_in: number; tokens_out: number; cost_usd: number }>(),
    db.prepare(`SELECT id, type, title, body, target FROM actions WHERE case_id = ? ORDER BY CAST(SUBSTR(id, 2) AS INTEGER)`).bind(sourceId).all<{ id: string; type: string; title: string; body: string; target: string | null }>(),
  ]);
  const hadFollowUp = stRes.results.some((s) => s.name === "follow up");
  const baseSteps = stRes.results.filter((s) => s.name !== "follow up");
  const baseActions = hadFollowUp && acRes.results.length > 2 && acRes.results.at(-1)?.type === "dispute"
    ? acRes.results.slice(0, -1)
    : acRes.results;
  const followUp = baseActions.some((a) => a.type === "follow_up" || a.type === "dispute");
  const status = followUp ? "following_up" : "waiting_approval";
  const cost = baseSteps.reduce((sum, s) => sum + (s.cost_usd ?? 0), 0);

  const stmts: D1PreparedStatement[] = [
    db.prepare(
      `INSERT OR REPLACE INTO cases (id, status, input_text, language, country, record, verdict, explanation, follow_up_at, cost_usd)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ${followUp ? "datetime('now', '+14 days')" : "NULL"}, ?)`,
    ).bind(targetId, status, row.input_text, row.language, row.country, row.record, row.verdict, row.explanation, cost),
    ...evRes.results.map((e) =>
      db.prepare(`INSERT OR REPLACE INTO evidence (case_id, id, kind, finding, weight, source) VALUES (?, ?, ?, ?, ?, ?)`)
        .bind(targetId, e.id, e.kind, e.finding, e.weight, e.source)),
    ...baseSteps.map((s) =>
      db.prepare(`INSERT OR REPLACE INTO steps (case_id, name, status, detail, ms, tokens_in, tokens_out, cost_usd) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
        .bind(targetId, s.name, s.status, s.detail, s.ms, s.tokens_in, s.tokens_out, s.cost_usd)),
    ...baseActions.map((a) =>
      db.prepare(`INSERT OR REPLACE INTO actions (case_id, id, type, title, body, target, status, decided_at) VALUES (?, ?, ?, ?, ?, ?, 'pending_approval', NULL)`)
        .bind(targetId, a.id, a.type, a.title, a.body, a.target)),
  ];
  await db.batch(stmts);
  return true;
}

export async function loadCase(db: D1Database, id: string) {
  const row = await db.prepare(`SELECT * FROM cases WHERE id = ?`).bind(id).first<CaseRow>();
  if (!row) return null;
  const [evidence, steps, actions] = await Promise.all([
    db.prepare(`SELECT id, kind, finding, weight, source FROM evidence WHERE case_id = ? ORDER BY CAST(SUBSTR(id, 2) AS INTEGER)`).bind(id).all(),
    db.prepare(`SELECT name, status, detail, ms, tokens_in, tokens_out, cost_usd, at FROM steps WHERE case_id = ? ORDER BY at, rowid`).bind(id).all(),
    db.prepare(`SELECT id, type, title, body, target, status, decided_at FROM actions WHERE case_id = ? ORDER BY CAST(SUBSTR(id, 2) AS INTEGER)`).bind(id).all(),
  ]);
  return {
    id: row.id, createdAt: row.created_at, status: row.status, input: row.input_text, language: row.language, country: row.country,
    record: row.record ? JSON.parse(row.record) : null, verdict: row.verdict ? JSON.parse(row.verdict) : null,
    explanation: row.explanation ? JSON.parse(row.explanation) : null, followUpAt: row.follow_up_at, costUsd: row.cost_usd,
    evidence: evidence.results.map((e) => ({ ...e, mathError: e.source === "math-error" })), steps: steps.results, actions: actions.results,
  };
}
