import type { Evidence } from "../schema.ts";
import { hostOf, SECOND_LEVEL } from "./official.ts";

type E = Omit<Evidence, "id">;
export type LinkEnv = { SAFE_BROWSING_KEY?: string; URLHAUS_KEY?: string };
type Fetch = typeof fetch;

const TIMEOUT = 3000;
const UA = { "user-agent": "SecondLook/1.0 (+https://secondlook.codewitheugene.top)" };
const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "cutt.ly", "rb.gy", "shorturl.at", "tiny.cc", "s.id", "rebrand.ly", "lnkd.in", "buff.ly", "t.ly", "bit.do"];
const FREE_HOSTS = ["netlify.app", "pages.dev", "vercel.app", "github.io", "web.app", "firebaseapp.com", "workers.dev", "onrender.com", "ngrok-free.app", "trycloudflare.com", "appspot.com", "forms.gle", "docs.google.com", "sites.google.com"];

function isPublicIpv4(ip: string): boolean {
  const parts = ip.split(".");
  if (parts.length !== 4 || parts.some((p) => !/^\d{1,3}$/.test(p))) return false;
  const [a, b] = parts.map(Number) as [number, number, number, number];
  if (parts.some((p) => Number(p) > 255)) return false;
  if (a === 0 || a === 10 || a === 127 || a >= 224) return false;
  if (a === 169 && b === 254) return false;
  if (a === 172 && b >= 16 && b <= 31) return false;
  if (a === 192 && b === 168) return false;
  if (a === 100 && b >= 64 && b <= 127) return false;
  return true;
}

export function isPublicHost(raw: string): boolean {
  const h = raw.trim().toLowerCase().replace(/\.+$/, "");
  if (!h || h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal") || h.endsWith(".arpa")) return false;
  if (/^(0x[0-9a-f]+|\d+)$/i.test(h)) return false;
  if (h.startsWith("[") || h.includes(":")) {
    const v6 = h.replace(/^\[|\]$/g, "");
    return /^[23][0-9a-f]{0,3}:/i.test(v6) && !/^2001:0*db8:/i.test(v6) && !/^2002:/i.test(v6);
  }
  if (/^[\d.]+$/.test(h)) return isPublicIpv4(h);
  return h.includes(".");
}

export async function unshorten(url: string, f: Fetch = fetch): Promise<string> {
  if (/^[a-z][a-z0-9+.-]*:/i.test(url.trim()) && !/^https?:\/\//i.test(url.trim())) return url;
  let current = /^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`;
  for (let hop = 0; hop < 5; hop++) {
    const host = hostOf(current);
    if (!host || !isPublicHost(host)) return current;
    const res = await f(current, { method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(TIMEOUT), headers: UA }).catch(() => null);
    const next = res && res.status >= 300 && res.status < 400 ? res.headers.get("location") : null;
    if (!next) return current;
    let resolved: URL;
    try { resolved = new URL(next, current); } catch { return current; }
    if (resolved.protocol !== "http:" && resolved.protocol !== "https:") return current;
    const nextHost = hostOf(resolved.href);
    if (!nextHost || !isPublicHost(nextHost)) return current;
    current = resolved.href;
  }
  return current;
}

export async function domainAge(host: string, f: Fetch = fetch): Promise<{ domain: string; created: Date } | "unregistered" | null> {
  if (!isPublicHost(host) || /^[\d.:[\]]+$/.test(host)) return null;
  const labels = host.split(".");
  let notFound = 0, tried = 0;
  for (let i = 0; i <= labels.length - 2 && i < 3; i++) {
    if (labels.length - i === 2 && labels.at(-1)!.length === 2 && SECOND_LEVEL.has(labels.at(-2)!)) break;
    const domain = labels.slice(i).join(".");
    const hop = await f(`https://rdap.org/domain/${domain}`, { redirect: "manual", signal: AbortSignal.timeout(TIMEOUT), headers: { accept: "application/rdap+json", ...UA } }).catch(() => null);
    const location = hop && hop.status >= 300 && hop.status < 400 ? hop.headers.get("location") : null;
    if (!location) continue;
    const rdapHost = hostOf(location);
    if (!rdapHost || !isPublicHost(rdapHost) || !/^https:\/\//i.test(location)) continue;
    tried++;
    const res = await f(location, { redirect: "manual", signal: AbortSignal.timeout(TIMEOUT), headers: { accept: "application/rdap+json", ...UA } }).catch(() => null);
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
  if (!res.ok) throw new Error(`Safe Browsing ${res.status}`);
  const body = (await res.json()) as { matches?: { threat: { url: string } }[] };
  return new Set((body.matches ?? []).map((m) => m.threat.url));
}

async function urlhaus(url: string, key: string, f: Fetch): Promise<boolean> {
  const res = await f("https://urlhaus-api.abuse.ch/v1/url/", { method: "POST", signal: AbortSignal.timeout(TIMEOUT), headers: { "Auth-Key": key }, body: new URLSearchParams({ url }) });
  if (!res.ok) throw new Error(`URLhaus ${res.status}`);
  const body = (await res.json()) as { query_status?: string };
  return body.query_status === "ok";
}

const isSharedPlatform = (host: string) => FREE_HOSTS.some((d) => host === d || host.endsWith(`.${d}`));

export async function linkEvidence(links: string[], env: LinkEnv, now = new Date(), f: Fetch = fetch): Promise<E[]> {
  const out: E[] = [];
  const unique = [...new Set(links)].slice(0, 5);
  const finals = await Promise.all(unique.map((l) => {
    const h = hostOf(l);
    return h && SHORTENERS.includes(h) ? unshorten(l, f).catch(() => l) : Promise.resolve(/^https?:\/\//i.test(l.trim()) ? l.trim() : `https://${l.trim()}`);
  }));
  const ages = await Promise.all(finals.map((u) => {
    const h = hostOf(u);
    return h ? domainAge(h, f).catch(() => null) : Promise.resolve(null);
  }));

  for (const [i, original] of unique.entries()) {
    const final = finals[i]!;
    const host = hostOf(final);
    if (!host) continue;
    const origHost = hostOf(original);
    if (origHost && SHORTENERS.includes(origHost) && host !== origHost) {
      out.push({ kind: "link", finding: `The link is shortened (${origHost}) to hide where it goes. It leads to ${host}.`, weight: 0.5 });
    }
    if (/^\d+\.\d+\.\d+\.\d+$/.test(host) || host.startsWith("[")) {
      out.push({ kind: "link", finding: `The link points to a bare IP address (${host}), not a named website.`, weight: 2 });
    }
    if (final.startsWith("http://")) out.push({ kind: "link", finding: `The link is not encrypted (http, not https).`, weight: 0.5 });

    const age = ages[i] ?? null;
    if (age === "unregistered") {
      out.push({ kind: "link", finding: `${host} has no registration record, so the link is fake, mistyped or already taken down.`, weight: 1, source: `https://rdap.org/domain/${host}` });
    } else if (age) {
      const days = Math.floor((now.getTime() - age.created.getTime()) / 86_400_000);
      const when = age.created.toISOString().slice(0, 10);
      if (days < 7) out.push({ kind: "link", finding: `${age.domain} was registered ${days} day${days === 1 ? "" : "s"} ago (${when}). Scam sites are usually days old.`, weight: 3.5, source: `https://rdap.org/domain/${age.domain}` });
      else if (days < 30) out.push({ kind: "link", finding: `${age.domain} was registered only ${days} days ago (${when}).`, weight: 2.5, source: `https://rdap.org/domain/${age.domain}` });
      else if (days > 730 && isSharedPlatform(host)) out.push({ kind: "system", finding: `${host} is hosted on shared platform ${age.domain}, where anyone can create a page.`, weight: 0 });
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
