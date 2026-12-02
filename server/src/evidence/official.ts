import packs from "../../data/authority.json" with { type: "json" };
import type { DemandRecord, Evidence } from "../schema.ts";

export type Org = { name: string; aliases: string[]; domains: string[]; pay: { kind: string; value: string }[]; source: string };
export type Pack = { name: string; report: { label: string; how: string; source: string }[]; orgs: Org[] };
export const PACKS = packs as Record<string, Pack>;

export function hostOf(url: string): string | null {
  try {
    return new URL(/^[a-z]+:\/\//i.test(url) ? url : `https://${url}`).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

/** Government-only zones (registration restricted to government bodies): .gov, .gov.xx, .go.xx, .gob.xx, .gouv.xx, .govt.xx. */
export function governmentZone(host: string): string | null {
  const m = /(?:^|\.)((?:gov|go|gob|gouv|govt)\.[a-z]{2}|gov)$/.exec(host);
  return m ? `.${m[1]}` : null;
}

/** True when host is the domain or a subdomain of it. */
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

/** Finds the organisation the message claims to be from, in the given country or any pack. */
export function findOrg(record: DemandRecord, text: string): { org: Org; country: string } | null {
  const hay = ` ${(record.claimedSender ?? "")} ${text} `.toLowerCase();
  const order = record.country && PACKS[record.country] ? [record.country, ...Object.keys(PACKS).filter((c) => c !== record.country)] : Object.keys(PACKS);
  for (const country of order) {
    for (const org of PACKS[country]!.orgs) {
      const names = [org.name, ...org.aliases];
      if (names.some((n) => new RegExp(`(^|[^a-z0-9])${n.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`).test(hay))) return { org, country };
    }
  }
  return null;
}

/** A domain that imitates an organisation's name or domain without being it, e.g. kra-refunds.com or kp1c.co.ke. */
export function lookalike(host: string, org: Org): boolean {
  if (org.domains.some((d) => onDomain(host, d))) return false;
  const label = norm(host.split(".").slice(0, -1).join(""));
  const tokens = [...org.aliases, ...org.domains.map((d) => d.split(".")[0]!)].map(norm).filter((t) => t.length >= 3);
  return tokens.some((t) => label.includes(t) || (t.length >= 4 && levenshtein(label.slice(0, t.length + 1), t) <= 1));
}

const GENERIC = new Set(["bank", "customer", "care", "service", "services", "team", "support", "info", "department", "official", "account", "delivery", "notice", "security", "admin", "online", "mobile", "the"]);
const SECOND_LEVEL = new Set(["co", "com", "gov", "go", "org", "net", "ac", "or", "ne", "gob", "edu"]);

/** The registrable label of a host: "paypal" for www.paypal.com, "kplc" for kplc.co.ke. */
export function registrableLabel(host: string): string {
  const parts = host.split(".");
  if (parts.length >= 3 && parts.at(-1)!.length === 2 && SECOND_LEVEL.has(parts.at(-2)!)) return parts.at(-3)!;
  return parts.at(-2) ?? parts[0]!;
}

/** Brand stitched into someone else's domain ("paypal-resolution-center.support"), for brands not in any country pack. */
export function brandEvidence(record: DemandRecord): Omit<Evidence, "id">[] {
  const tokens = (record.claimedSender ?? "").split(/[^A-Za-z0-9]+/).map((t) => t.toLowerCase()).filter((t) => t.length >= 3 && !GENERIC.has(t));
  if (!tokens.length) return [];
  const out: Omit<Evidence, "id">[] = [];
  for (const host of new Set(record.links.map(hostOf).filter((h): h is string => !!h))) {
    const label = registrableLabel(host);
    const brand = tokens.find((t) => label.includes(t));
    if (brand && label !== brand) {
      out.push({ kind: "official", finding: `The link goes to ${host}, which puts "${brand}" inside a different domain. Real ${record.claimedSender} links use its own domain, not one with extra words added.`, weight: 3 });
    }
  }
  return out;
}

export function officialEvidence(record: DemandRecord, text: string): Omit<Evidence, "id">[] {
  const found = findOrg(record, text);
  if (!found) return brandEvidence(record);
  const { org } = found;
  const out: Omit<Evidence, "id">[] = [];
  const hosts = record.links.map(hostOf).filter((h): h is string => !!h);

  for (const host of new Set(hosts)) {
    if (org.domains.some((d) => onDomain(host, d))) {
      out.push({ kind: "official", finding: `The link goes to ${host}, an official ${org.name} domain.`, weight: -2.5, source: org.source });
    } else if (governmentZone(host)) {
      out.push({ kind: "official", finding: `The link is on ${host}, a government-only domain (${governmentZone(host)}) that members of the public cannot register.`, weight: -1.5 });
    } else if (lookalike(host, org)) {
      out.push({ kind: "official", finding: `The link goes to ${host}, which imitates ${org.name} but is not one of its official domains (${org.domains.join(", ")}).`, weight: 3.5, source: org.source });
    } else {
      out.push({ kind: "official", finding: `It claims to be ${org.name}, but the link goes to ${host}, which is not an official ${org.name} domain.`, weight: 2.5, source: org.source });
    }
  }

  for (const target of record.payTo) {
    const value = target.value.replace(/\s/g, "");
    if (/@(gmail|yahoo|outlook|hotmail|icloud|proton|ymail)\./i.test(value)) {
      out.push({ kind: "official", finding: `It claims to be ${org.name} but asks for payment to a personal email address (${value}). Organisations never take payment this way.`, weight: 3.5, source: org.source });
      continue;
    }
    if (org.pay.some((p) => p.value === value)) {
      out.push({ kind: "official", finding: `Payment goes to ${target.kind} ${value}, which is ${org.name}'s published number.`, weight: -3, source: org.source });
    } else if (["mobile_number", "bank_account", "gift_card", "crypto", "card_form"].includes(target.kind) || org.pay.length > 0) {
      out.push({ kind: "official", finding: `It claims to be ${org.name}, but asks you to pay ${target.kind.replace("_", " ")} ${value}, which is not one of its published payment details.`, weight: 2.5, source: org.source });
    }
  }
  return out;
}
