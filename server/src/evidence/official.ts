import packs from "../../data/authority.json" with { type: "json" };
import type { DemandRecord, Evidence } from "../schema.ts";

export type Org = { name: string; aliases: string[]; domains: string[]; pay: { kind: string; value: string }[]; source: string };
export type Pack = { name: string; report: { label: string; how: string; source: string }[]; orgs: Org[] };
export const PACKS = packs as Record<string, Pack>;

export function hostOf(url: string): string | null {
  const raw = url.trim();
  if (!raw || (/^[a-z][a-z0-9+.-]*:/i.test(raw) && !/^https?:\/\//i.test(raw))) return null;
  try {
    return new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`).hostname.toLowerCase().replace(/^www\.|\.+$/g, "") || null;
  } catch {
    return null;
  }
}

export function governmentZone(host: string): string | null {
  const m = /(?:^|\.)((?:gov|go|gob|gouv|govt)\.[a-z]{2}|gov|mil)$/.exec(host);
  return m ? `.${m[1]}` : null;
}

export const onDomain = (host: string, domain: string) => host === domain || host.endsWith(`.${domain}`);

function levenshtein(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]!;
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j]!;
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length]!;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

const GENERIC = new Set(["bank", "customer", "care", "service", "services", "team", "support", "info", "department", "official", "account", "delivery", "notice", "security", "admin", "online", "mobile", "the"]);
const GENERIC_CLAIMS = new Set([...GENERIC, "tax", "revenue", "authority", "ministry", "agency", "office", "government", "gov", "post", "postal", "mail", "courier", "power", "electricity", "energy", "water", "utility", "alert", "alerts", "billing", "payments", "payment", "refund", "refunds", "portal"]);
const RAIL_ORGS = new Set(["Safaricom M-Pesa", "GCash"]);
export const SECOND_LEVEL = new Set(["co", "com", "gov", "go", "org", "net", "ac", "or", "ne", "gob", "edu", "sch", "mil"]);

const VIA_RAIL = /\b(?:pay|paid|payment|send|transfer|settle|remit|lipa|bayar|pague|ipadala|padalhan)\b[^.!?\n]{0,40}\b(?:via|through|by|using|on|to|sa|ke|para)\s+(?:m-?pesa|gcash|g-cash)\b/gi;

function matchesName(hay: string, name: string): boolean {
  return new RegExp(`(^|[^a-z0-9])${name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`).test(hay);
}

export function findOrg(record: DemandRecord, text: string): { org: Org; country: string } | null {
  const knownCountry = record.country && PACKS[record.country] ? record.country : null;
  const foreignCountry = record.country && !PACKS[record.country];
  const order = knownCountry ? [knownCountry, ...Object.keys(PACKS).filter((c) => c !== knownCountry)] : Object.keys(PACKS);
  const senderHay = ` ${(record.claimedSender ?? "").toLowerCase()} `;
  const hosts = record.links.map(hostOf).filter((h): h is string => !!h);

  if (record.claimedSender?.trim()) {
    for (const country of order) {
      for (const org of PACKS[country]!.orgs) {
        const names = foreignCountry ? [org.name] : [org.name, ...org.aliases, ...(country === "IN" && knownCountry === "IN" && org.name === "Income Tax Department" ? ["Income Tax"] : [])];
        if (names.some((n) => matchesName(senderHay, n))) return { org, country };
      }
    }
  }

  for (const country of order) {
    for (const org of PACKS[country]!.orgs) {
      if (hosts.some((h) => org.domains.some((d) => onDomain(h, d)))) return { org, country };
    }
  }

  const senderSpecific = (record.claimedSender ?? "")
    .split(/[^A-Za-z0-9]+/)
    .map((t) => t.toLowerCase())
    .filter((t) => t.length >= 2 && !GENERIC_CLAIMS.has(t));
  if (senderSpecific.length > 0 || foreignCountry) return null;

  const bodyHay = ` ${text.replace(VIA_RAIL, " ").toLowerCase()} `;
  for (const country of order) {
    for (const org of PACKS[country]!.orgs) {
      if (RAIL_ORGS.has(org.name) && !hosts.some((h) => lookalike(h, org))) continue;
      const names = [org.name, ...org.aliases];
      if (names.some((n) => matchesName(bodyHay, n))) return { org, country };
    }
  }
  return null;
}

export function lookalike(host: string, org: Org): boolean {
  if (org.domains.some((d) => onDomain(host, d))) return false;
  const label = norm(host.split(".").slice(0, -1).join(""));
  const tokens = [...org.aliases, ...org.domains.map((d) => d.split(".")[0]!)].map(norm).filter((t) => t.length >= 3);
  return tokens.some((t) => label.includes(t) || (t.length >= 4 && levenshtein(label.slice(0, t.length + 1), t) <= 1));
}

export function registrableLabel(host: string): string {
  const parts = host.split(".");
  if (parts.length >= 3 && parts.at(-1)!.length === 2 && SECOND_LEVEL.has(parts.at(-2)!)) return parts.at(-3)!;
  return parts.at(-2) ?? parts[0]!;
}

export function brandEvidence(record: DemandRecord): Omit<Evidence, "id">[] {
  const rawSender = record.claimedSender ?? "";
  const tokens = rawSender.split(/[^A-Za-z0-9]+/).map((t) => t.toLowerCase()).filter((t) => t.length >= 3 && !GENERIC.has(t));
  const allWords = rawSender.split(/[^A-Za-z0-9]+/).map(norm).filter(Boolean);
  const out: Omit<Evidence, "id">[] = [];

  if (tokens.length) {
    for (const host of new Set(record.links.map(hostOf).filter((h): h is string => !!h))) {
      if (governmentZone(host)) continue;
      const rawReg = registrableLabel(host);
      const reg = norm(rawReg);
      let rem = reg;
      for (const w of allWords) rem = rem.replaceAll(w, "");
      if (!rawReg.includes("-")) {
        rem = rem.replace(/^(bank|banking|group|holdings|plc|ltd|limited|inc|corp|online|kenya|india|nigeria|brazil|uk|usa)+$/g, "");
      }
      if (tokens.some((t) => reg.includes(t)) && rem.length === 0) continue;

      const full = norm(host.split(".").slice(0, -1).join(""));
      const brand = tokens.find((t) => full.includes(t));
      if (brand) {
        out.push({ kind: "official", finding: `The link goes to ${host}, which puts "${brand}" inside an unrelated domain. Real ${record.claimedSender} links use its own official domain.`, weight: 3 });
      }
    }
  }

  if (tokens.length && !["whatsapp", "sms"].includes(record.channel)) {
    for (const target of record.payTo) {
      const value = target.value.replace(/\s/g, "");
      if (/@(gmail|yahoo|outlook|hotmail|icloud|proton|ymail)\./i.test(value)) {
        out.push({ kind: "official", finding: `It claims to be ${record.claimedSender} but asks for payment to a personal email address (${value}).`, weight: 3 });
      }
    }
  }
  return out;
}

export function officialEvidence(record: DemandRecord, text: string): Omit<Evidence, "id">[] {
  const found = findOrg(record, text);
  if (!found) return brandEvidence(record);
  const { org } = found;
  const hosts = [...new Set(record.links.map(hostOf).filter((h): h is string => !!h))];
  const payFindings: Omit<Evidence, "id">[] = [];

  for (const target of record.payTo) {
    const value = target.value.replace(/\s/g, "");
    if (/@(gmail|yahoo|outlook|hotmail|icloud|proton|ymail)\./i.test(value)) {
      payFindings.push({ kind: "official", finding: `It claims to be ${org.name} but asks for payment to a personal email address (${value}). Organisations never take payment this way.`, weight: 3.5, source: org.source });
      continue;
    }
    if (org.pay.some((p) => p.value === value)) {
      payFindings.push({ kind: "official", finding: `Payment goes to ${target.kind} ${value}, which is ${org.name}'s published number.`, weight: -3, source: org.source });
    } else if (["mobile_number", "bank_account", "till", "upi", "gift_card", "crypto", "card_form"].includes(target.kind) || org.pay.length > 0) {
      if (target.kind === "card_form" && hosts.length > 0 && hosts.every((h) => org.domains.some((d) => onDomain(h, d)))) continue;
      payFindings.push({ kind: "official", finding: `It claims to be ${org.name}, but asks you to pay ${target.kind.replace("_", " ")} ${value}, which is not one of its published payment details.`, weight: 2.5, source: org.source });
    }
  }

  const hasUnofficialHost = hosts.some((h) => !org.domains.some((d) => onDomain(h, d)) && !governmentZone(h));
  const hasPayMismatch = payFindings.some((e) => e.weight > 0);
  const hostFindings: Omit<Evidence, "id">[] = [];

  for (const host of hosts) {
    if (org.domains.some((d) => onDomain(host, d))) {
      if (hasUnofficialHost || hasPayMismatch) {
        hostFindings.push({ kind: "official", finding: `Mentions official domain ${host}, but directs payment or action to unofficial details.`, weight: 0, source: org.source });
      } else {
        hostFindings.push({ kind: "official", finding: `The link goes to ${host}, an official ${org.name} domain.`, weight: -2.5, source: org.source });
      }
    } else if (governmentZone(host)) {
      if (hasUnofficialHost || hasPayMismatch) {
        hostFindings.push({ kind: "official", finding: `Mentions government domain ${host}, but directs payment or action elsewhere.`, weight: 0 });
      } else {
        hostFindings.push({ kind: "official", finding: `The link is on ${host}, a government-only domain (${governmentZone(host)}) that members of the public cannot register.`, weight: -2 });
      }
    } else if (lookalike(host, org)) {
      hostFindings.push({ kind: "official", finding: `The link goes to ${host}, which imitates ${org.name} but is not one of its official domains (${org.domains.join(", ")}).`, weight: 3.5, source: org.source });
    } else {
      hostFindings.push({ kind: "official", finding: `It claims to be ${org.name}, but the link goes to ${host}, which is not an official ${org.name} domain.`, weight: 2.5, source: org.source });
    }
  }

  return [...hostFindings, ...payFindings];
}
