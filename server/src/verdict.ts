import type { Evidence, Verdict } from "./schema.ts";

const SCAM_AT = 3;
const GENUINE_AT = -2;

export function score(evidence: Evidence[]): Verdict {
  const net = Math.round(evidence.reduce((s, e) => s + e.weight, 0) * 10) / 10;
  const mathError = evidence.some((e) => e.mathError);
  const hasScamSignal = evidence.some((e) => e.weight > 0);
  const reasons = [...evidence]
    .filter((e) => e.weight !== 0 || e.mathError)
    .sort((a, b) => Number(!!b.mathError) - Number(!!a.mathError) || Math.abs(b.weight) - Math.abs(a.weight))
    .map((e) => e.id);
  const sure = (n: number) => Math.round(Math.min(0.97, 0.55 + Math.abs(n) / 10) * 100) / 100;

  if (net >= SCAM_AT) return { label: "scam", confidence: sure(net), score: net, reasons: reasons.filter((id) => evidence.find((e) => e.id === id)!.weight > 0) };
  if (net <= GENUINE_AT) return { label: mathError ? "genuine_incorrect" : "genuine", confidence: sure(net), score: net, reasons };
  if (mathError && net <= 0 && !hasScamSignal) return { label: "genuine_incorrect", confidence: 0.65, score: net, reasons };
  return { label: "unsure", confidence: 0.5, score: net, reasons };
}
