import type { Evidence } from "../schema.ts";
import { hostOf } from "./official.ts";

type E = Omit<Evidence, "id">;
export type LinkEnv = { SAFE_BROWSING_KEY?: string; URLHAUS_KEY?: string };
type Fetch = typeof fetch;

const TIMEOUT = 3000;
// rdap.org and some sites reject requests without an identifying User-Agent (Workers and Node send none).
const UA = { "user-agent": "SecondLook/1.0 (+https://secondlook.codewitheugene.top)" };
const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "cutt.ly", "rb.gy", "shorturl.at", "tiny.cc", "s.id", "rebrand.ly"];

/** Refuses hosts we must never call from the server (SSRF guard). */
export function isPublicHost(host: string): boolean {
  return !(/^(localhost|0\.0\.0\.0|\[?::1\]?)$/.test(host) || /^(10|127|169\.254|192\.168)\./.test(host) || /^172\.(1[6-9]|2\d|3[01])\./.test(host) || host.endsWith(".internal") || host.endsWith(".local"));
}

/** Follows redirects with HEAD requests only (no page is rendered), at most 5 hops. */
export async function unshorten(url: string, f: Fetch = fetch): Promise<string> {
  let current = /^https?:\/\//i.test(url) ? url : `https://${url}`;
  for (let hop = 0; hop < 5; hop++) {
    const host = hostOf(current);
    if (!host || !isPublicHost(host)) return current;
    const res = await f(current, { method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(TIMEOUT), headers: UA }).catch(() => null);
    const next = res && res.status >= 300 && res.status < 400 ? res.headers.get("location") : null;
    if (!next) return current;
    current = new URL(next, current).href;
  }
  return current;
}

/** Registration date via RDAP. Tries the host, then shorter parents, so "pay.kra-refund.co.ke" finds "kra-refund.co.ke". */
export async function domainAge(host: string, f: Fetch = fetch): Promise<{ domain: string; created: Date } | "unregistered" | null> {
  const labels = host.split(".");
  let notFound = 0, tried = 0;
  for (let i = 0; i <= labels.length - 2 && i < 3; i++) {
    const domain = labels.slice(i).join(".");
    // rdap.org redirects to the registry that holds the domain. A 404 from rdap.org itself only means the TLD has no
    // RDAP service (e.g. .ph), so only a 404 from the real registry counts as "not registered".
    const hop = await f(`https://rdap.org/domain/${domain}`, { redirect: "manual", signal: AbortSignal.timeout(TIMEOUT), headers: { accept: "application/rdap+json", ...UA } }).catch(() => null);
    const location = hop && hop.status >= 300 && hop.status < 400 ? hop.headers.get("location") : null;
    if (!location) continue;
    tried++;
    const res = await f(location, { signal: AbortSignal.timeout(TIMEOUT), headers: { accept: "application/rdap+json", ...UA } }).catch(() => null);
    if (res?.status === 404) notFound++;
    if (!res || !res.ok) continue;
    const body = (await res.json().catch(() => null)) as { events?: { eventAction: string; eventDate: string }[] } | null;
    const reg = body?.events?.find((e) => e.eventAction === "registration");
    if (reg) return { domain, created: new Date(reg.eventDate) };
  }
  return tried > 0 && notFound === tried ? "unregistered" : null;
}

async function safeBrowsing(urls: string[], key: string, f: Fetch): Promise<Set<string>> {
  const res = await f(`https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${key}`, {
    method: "POST",
    signal: AbortSignal.timeout(TIMEOUT),
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      client: { clientId: "secondlook", clientVersion: "1.0" },
      threatInfo: { threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE"], platformTypes: ["ANY_PLATFORM"], threatEntryTypes: ["URL"], threatEntries: urls.map((url) => ({ url })) },
    }),
  });
  const body = (await res.json()) as { matches?: { threat: { url: string } }[] };
  return new Set((body.matches ?? []).map((m) => m.threat.url));
}

async function urlhaus(url: string, key: string, f: Fetch): Promise<boolean> {
  const res = await f("https://urlhaus-api.abuse.ch/v1/url/", { method: "POST", signal: AbortSignal.timeout(TIMEOUT), headers: { "Auth-Key": key }, body: new URLSearchParams({ url }) });
  const body = (await res.json()) as { query_status?: string };
  return body.query_status === "ok";
}

export async function linkEvidence(links: string[], env: LinkEnv, now = new Date(), f: Fetch = fetch): Promise<E[]> {
  const out: E[] = [];
  const unique = [...new Set(links)].slice(0, 5);
  const finals = await Promise.all(unique.map((l) => unshorten(l, f).catch(() => l)));

  for (const [i, original] of unique.entries()) {
    const final = finals[i]!;
    const host = hostOf(final);
    if (!host) continue;
    const origHost = hostOf(original);
    if (origHost && SHORTENERS.includes(origHost)) {
      out.push({ kind: "link", finding: `The link is shortened (${origHost}) to hide where it goes. It leads to ${host}.`, weight: 0.5 });
    }
    if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) out.push({ kind: "link", finding: `The link points to a bare IP address (${host}), not a named website.`, weight: 2 });
    if (final.startsWith("http://")) out.push({ kind: "link", finding: `The link is not encrypted (http, not https).`, weight: 0.5 });

    const age = await domainAge(host, f).catch(() => null);
    if (age === "unregistered") {
      out.push({ kind: "link", finding: `${host} has no registration record, so the link is fake, mistyped or already taken down.`, weight: 1, source: `https://rdap.org/domain/${host}` });
    } else if (age) {
      const days = Math.floor((now.getTime() - age.created.getTime()) / 86_400_000);
      const when = age.created.toISOString().slice(0, 10);
      if (days < 7) out.push({ kind: "link", finding: `${age.domain} was registered ${days} day${days === 1 ? "" : "s"} ago (${when}). Scam sites are usually days old.`, weight: 3.5, source: `https://rdap.org/domain/${age.domain}` });
      else if (days < 30) out.push({ kind: "link", finding: `${age.domain} was registered only ${days} days ago (${when}).`, weight: 2.5, source: `https://rdap.org/domain/${age.domain}` });
      else if (days > 730) out.push({ kind: "link", finding: `${age.domain} has been registered since ${when}.`, weight: -0.5, source: `https://rdap.org/domain/${age.domain}` });
    } else {
      out.push({ kind: "system", finding: `Could not look up when ${host} was registered.`, weight: 0 });
    }
  }

  if (finals.length === 0) return out;
  if (env.SAFE_BROWSING_KEY) {
    const hits = await safeBrowsing(finals, env.SAFE_BROWSING_KEY, f).catch(() => null);
    if (hits === null) out.push({ kind: "system", finding: "Google Safe Browsing did not answer in time.", weight: 0 });
    else for (const url of hits) out.push({ kind: "link", finding: `Google Safe Browsing lists ${hostOf(url)} as a phishing or malware site.`, weight: 5, source: "https://transparencyreport.google.com/safe-browsing/search" });
  }
  if (env.URLHAUS_KEY) {
    const listed = await Promise.all(finals.map((u) => urlhaus(u, env.URLHAUS_KEY!, f).catch(() => false)));
    finals.forEach((u, i) => listed[i] && out.push({ kind: "link", finding: `abuse.ch URLhaus lists ${hostOf(u)} as a malicious URL.`, weight: 5, source: "https://urlhaus.abuse.ch" }));
  }
  return out;
}
