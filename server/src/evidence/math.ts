import type { DemandRecord, Evidence } from "../schema.ts";

const money = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });
const TOLERANCE = 1; // one currency unit, for rounding on printed bills

/** Recomputes a bill from its own numbers. Never touches the scam score: it only says whether the arithmetic holds. */
export function mathEvidence(record: DemandRecord): Omit<Evidence, "id">[] {
  const out: Omit<Evidence, "id">[] = [];
  const items = record.lineItems;

  const seen = new Map<string, number>();
  for (const item of items) {
    const key = `${item.label.trim().toLowerCase()}|${item.amount}`;
    seen.set(key, (seen.get(key) ?? 0) + 1);
  }
  for (const [key, count] of seen) {
    if (count > 1) {
      const [label, amount] = key.split("|");
      out.push({ kind: "math", finding: `"${label}" for ${money(Number(amount))} is charged ${count} times.`, weight: 0, mathError: true });
    }
  }

  if (record.meter) {
    const { previous, current, rate, charged } = record.meter;
    const units = current - previous;
    if (units < 0) {
      out.push({ kind: "math", finding: `The current meter reading (${money(current)}) is lower than the previous one (${money(previous)}).`, weight: 0, mathError: true });
    } else if (charged !== null && rate !== null) {
      const expected = Math.round(units * rate * 100) / 100;
      if (Math.abs(expected - charged) > TOLERANCE) {
        out.push({ kind: "math", finding: `${money(units)} units at ${money(rate)} each is ${money(expected)}, but the bill charges ${money(charged)} for usage (${charged > expected ? "+" : ""}${money(charged - expected)}).`, weight: 0, mathError: true });
      } else {
        out.push({ kind: "math", finding: `Usage charge checks out. ${money(units)} units at ${money(rate)} is ${money(expected)}.`, weight: 0 });
      }
    }
  }

  if (items.length > 0 && record.statedTotal !== null) {
    const sum = Math.round(items.reduce((s, i) => s + i.amount, 0) * 100) / 100;
    if (Math.abs(sum - record.statedTotal) > TOLERANCE) {
      out.push({ kind: "math", finding: `The line items add up to ${money(sum)}, but the total says ${money(record.statedTotal)} (${record.statedTotal > sum ? "+" : ""}${money(record.statedTotal - sum)}).`, weight: 0, mathError: true });
    } else if (!out.some((e) => e.mathError)) {
      out.push({ kind: "math", finding: `The line items add up to the stated total of ${money(sum)}.`, weight: 0 });
    }
  }
  return out;
}
