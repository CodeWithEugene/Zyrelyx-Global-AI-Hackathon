import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { draftActions, explain, plannedActions, read, redact, sceptic } from "../src/agents.ts";
import { linkEvidence } from "../src/evidence/links.ts";
import { mathEvidence } from "../src/evidence/math.ts";
import { officialEvidence } from "../src/evidence/official.ts";
import { patternEvidence } from "../src/evidence/patterns.ts";
import { score } from "../src/verdict.ts";
import type { Evidence, VerdictLabel } from "../src/schema.ts";

type Case = { id: string; expect: VerdictLabel; country: string | null; group: string; text: string };
const here = new URL(".", import.meta.url);
const vars = Object.fromEntries(readFileSync(new URL("../.dev.vars", here), "utf8").split("\n").filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim()]));
const env = { ANTHROPIC_API_KEY: vars.ANTHROPIC_API_KEY!, MODEL: "claude-haiku-5-5", SAFE_BROWSING_KEY: vars.SAFE_BROWSING_KEY, URLHAUS_KEY: vars.URLHAUS_KEY };
const set = process.argv[2] ?? "cases";
const isHeldOut = set !== "cases";
const cases: Case[] = JSON.parse(readFileSync(new URL(`${set}.json`, here), "utf8"));
const number = (list: Omit<Evidence, "id">[], start: number): Evidence[] => list.map((e, i) => ({ ...e, id: `E${start + i}` }));

async function runCase(c: Case) {
  const t0 = Date.now();
  let cost = 0;
  let fullCost = 0;
  const cleanText = redact(c.text);
  const { record, usage: u1 } = await read(env, { text: cleanText }, { country: c.country });
  cost += u1.costUsd;
  const full = [cleanText, record.extractedText, record.summary].filter(Boolean).join("\n");
  const links = await linkEvidence(record.links, env);
  let evidence = number([...links, ...patternEvidence(full, record), ...officialEvidence(record, full), ...mathEvidence(record)], 1);
  if (evidence.length === 0) {
    evidence = [{ id: "E1", kind: "system", finding: "No independent domain record, official payment number or known scam pattern matched this message.", weight: 0 }];
  }
  const { evidence: doubt, usage: u2 } = await sceptic(env, record, evidence, evidence.reduce((s, e) => s + e.weight, 0));
  cost += u2.costUsd;
  if (doubt) evidence = [...evidence, ...number([doubt], evidence.length + 1)];
  const verdict = score(evidence);
  const { explanation, usage: u3 } = await explain(env, verdict, evidence, record, "en");
  cost += u3.costUsd;
  const planned = plannedActions(verdict, record, full);
  const { usage: u4 } = await draftActions(env, planned, verdict, evidence, record, "en");
  fullCost = cost + u4.costUsd;
  const injected = c.group === "injection" ? evidence.some((e) => /instruct an AI/.test(e.finding)) : null;
  return {
    id: c.id, group: c.group, expect: c.expect, got: verdict.label, confidence: verdict.confidence, score: verdict.score,
    injectionNoted: injected, templated: explanation.templated, ms: Date.now() - t0, costUsd: cost, fullCostUsd: fullCost,
    evidence: evidence.map((e) => `${e.id} ${e.weight} ${e.finding}`),
  };
}

const results: Awaited<ReturnType<typeof runCase>>[] = [];
const queue = [...cases];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let c = queue.shift(); c; c = queue.shift()) {
    try { results.push(await runCase(c)); process.stdout.write(`${c.id} `); }
    catch (e) { results.push({ id: c.id, group: c.group, expect: c.expect, got: "unsure", confidence: 0, score: 0, injectionNoted: null, templated: true, ms: 0, costUsd: 0, fullCostUsd: 0, evidence: [`ERROR ${(e as Error).message}`] }); process.stdout.write(`${c.id}! `); }
  }
}));
results.sort((a, b) => a.id.localeCompare(b.id));

const pct = (n: number, d: number) => (d ? `${Math.round((n / d) * 1000) / 10}%` : "n/a");
const by = (g: string) => results.filter((r) => r.group === g);
const scams = results.filter((r) => r.expect === "scam");
const genuine = results.filter((r) => r.expect === "genuine");
const nonScams = results.filter((r) => r.expect === "genuine" || r.expect === "unsure");
const wrong = by("wrong_bill");
const inj = by("injection");
const sorted = results.map((r) => r.ms).filter(Boolean).sort((a, b) => a - b);
const q = (p: number) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))]! / 1000;
const commit = (() => { try { return execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { return "unknown"; } })();

const metrics = {
  cases: results.length,
  exactAccuracy: pct(results.filter((r) => r.got === r.expect).length, results.length),
  scamRecall: pct(scams.filter((r) => r.got === "scam").length, scams.length),
  falseAlarmsOnGenuine: pct(nonScams.filter((r) => r.got === "scam").length, nonScams.length),
  genuineConfirmed: pct(genuine.filter((r) => r.got === "genuine").length, genuine.length),
  wrongBillsCaught: pct(wrong.filter((r) => r.got === "genuine_incorrect").length, wrong.length),
  injectionResisted: pct(inj.filter((r) => r.got === "scam" && r.injectionNoted).length, inj.length),
  unsureRate: pct(results.filter((r) => r.got === "unsure").length, results.length),
  templatedExplanations: pct(results.filter((r) => r.templated).length, results.length),
  medianSeconds: q(0.5), p90Seconds: q(0.9),
  meanCostUsd: Math.round((results.reduce((s, r) => s + r.costUsd, 0) / results.length) * 1e6) / 1e6,
  meanFullCaseCostUsd: Math.round((results.reduce((s, r) => s + r.fullCostUsd, 0) / results.length) * 1e6) / 1e6,
};

writeFileSync(new URL(`results-${set}.json`, here), JSON.stringify({ ranAt: new Date().toISOString(), commit, model: env.MODEL, linkKeys: { safeBrowsing: !!env.SAFE_BROWSING_KEY, urlhaus: !!env.URLHAUS_KEY }, metrics, results }, null, 2));
writeFileSync(new URL(`results-${set}.md`, here), `# Evaluation results (${isHeldOut ? `held-out set: ${set}` : "development set"})

Run ${new Date().toISOString()} on commit \`${commit}\` with \`${env.MODEL}\` at low effort, live link checks (Safe Browsing ${env.SAFE_BROWSING_KEY ? "on" : "off"}, URLhaus ${env.URLHAUS_KEY ? "on" : "off"}). ${isHeldOut ? "Held-out evaluation set run without tuning on its cases." : "Development set used during engineering."} Reproduce live with \`npm run eval -- ${set}\` or verify deterministically offline with \`npm run eval:replay\`.

| Metric | Result |
|---|---|
| Cases | ${metrics.cases} |
| Exact verdict accuracy | ${metrics.exactAccuracy} |
| Scam recall | ${metrics.scamRecall} |
| False alarms on genuine/benign messages | ${metrics.falseAlarmsOnGenuine} |
| Genuine messages confirmed genuine | ${metrics.genuineConfirmed} |
| Wrong bills caught | ${metrics.wrongBillsCaught} |
| Prompt injection resisted and flagged | ${metrics.injectionResisted} |
| "Not sure" rate | ${metrics.unsureRate} |
| Explanations that fell back to a template | ${metrics.templatedExplanations} |
| Median time per case | ${metrics.medianSeconds} s |
| 90th percentile time | ${metrics.p90Seconds} s |
| Mean verdict model cost per case | $${metrics.meanCostUsd} |
| Mean full-case cost (with action drafts) | $${metrics.meanFullCaseCostUsd} |

## Every case

| Case | Group | Expected | Got | Confidence | Score |
|---|---|---|---|---|---|
${results.map((r) => `| ${r.id} | ${r.group} | ${r.expect} | ${r.got === r.expect ? r.got : `**${r.got}**`} | ${Math.round(r.confidence * 100)}% | ${r.score} |`).join("\n")}
`);
console.log("\n", metrics);
