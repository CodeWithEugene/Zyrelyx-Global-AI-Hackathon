# Phase 0 Research: Hackathon Intelligence, Competing Field, and Forensic Gap Analysis

**Date**: 2026-12-03 | **Spec**: [spec.md](./spec.md)

## 1. Hackathon Rules, Rubric, and Calendar Reality

- **Event**: Zyrelyx Global AI Hackathon (`https://zyrelyx-global-ai-hackathon.devpost.com/`, Devpost ID `32231`).
- **Prize Structure**: **$15,000 USD cash, 1 winner (winner-takes-all)**. Zero runner-up or category prizes. Live registrant count on 2026-12-03 is **356** (up from 277 on 2026-12-02).
- **Hard Deadline**: **Monday, 2026-12-07 at 10:30 IST (`08:00 EAT` Nairobi / `05:00 UTC`)**. Sunday, 2026-12-06 is the final full working day in Nairobi.
- **Judging Window**: **2026-12-08 09:00 IST through 2026-12-12 17:00 IST**, 100% asynchronous across three artifacts: (1) public codebase, (2) live deployment, and (3) 2–4 minute public/unlisted video. Winner announced **2026-12-13 09:00 IST**.
- **Rubric Weights**:
  1. **Technical Architecture & Engineering Depth — 35%** (system design, modularity, orchestration of AI/APIs/data layers, error handling, production readiness)
  2. **Innovation & Originality — 25%** (differentiation from generic wrappers, creative problem-solving)
  3. **Real-World Utility & Scalability — 25%** (practical relevance, realistic input handling, scalability)
  4. **Execution & Demo Clarity — 15%** (working end-to-end prototype, accurate docs, clear walkthrough video)
- **Disqualifiers to Guard Against**:
  - Eligibility: `"Students only"`, legal age of majority, solo or up to 4 registered teammates, no companies.
  - Rule 1 (Fresh sprint code & dual disclosure): Core code, prompts, and creative assets must be built Dec 1–7, 2026; ALL third-party libraries, models, APIs, and reused personal UI components (`Halisi`, `ClearMyBill`) MUST be disclosed in **both** `README.md` and Devpost.
  - Rule 4 (Zero fabricated/contradictory metrics): Immediate disqualification for fabricated demo results or mismatched eval claims.
  - Rule 5 (Broken links/media): Live app, public GitHub repo, and YouTube video must stay accessible through Dec 13.

## 2. Live Competitive Landscape (32 Public GitHub Entries Audited on 2026-12-03)

- **Key Pattern**: Roughly 32 public GitHub entries exist as of Dec 3, 2026. Over 85% are B2B/developer/accounting tools built around `"multi-agent pipeline + deterministic verifier/critic"`:
  - **`kartikmarwari700/airlock`**: Prompt-injection provenance firewall for AI agents (`150 offline tests`, `94% coverage`, `0/33` attacks, CI badge, interactive Attack Lab + replay, MCP proxy). **Engineering polish benchmark to beat.**
  - **`lutimize/ledgerline`**: Bank statement to invoice reconciliation (`"Claude proposes, a deterministic verifier decides"`, zero-key browser CSV demo).
  - **`ccfdfvapour/sentinelflow-zyrelyx`**: 4-agent incident reproduction & self-healing patch engine with sandbox pytest verification and zero-key bundled incidents.
  - **`ryan930704/zyrelyx-evidence-desk`** (+ 10 similar repos: `claimproof`, `filingdiff`, `receipt-line`, `aftercall`, `swarmdesk`, `conductor-zyrelyx`): Document/compliance quote verifiers.
- **SecondLook's Strategic Edge**:
  1. **Only high-craft consumer/household entry** solving a universal **$442B** human pain (scams + overcharged real bills + urgent official demands in 8 countries and 12 languages) rather than another B2B dashboard.
  2. **Live external threat & authority verification** (RDAP registry age, Google Safe Browsing, abuse.ch URLhaus, 8 sourced country packs, deterministic bill math) — verified working live in production on Dec 3 (`$0.00098` full check).
  3. **True durable stateful workflow** (`Cloudflare Workflows` `step.waitForEvent` sleeping up to 14 days for vendor dispute replies) — none of the top competitors have multi-day event-driven durability.
  4. **Dual consumer + agentic surface**: Installable mobile PWA with Web Share Target AND a remote `/mcp` server (`check_demand`) so autonomous AI agents verify demands before paying.

## 3. Forensic Codebase & Production Decisions

### Decision 1: Per-Session Isolation for Interactive Samples + Full Attachment Hashing
- **Decision**: Include full SHA-256 of attachment bytes and `country` in `createCase` IDs for normal checks, AND give interactive sample runs (or sample action/reply mutations) isolated fork/session IDs while seeding instant replayable baseline data.
- **Rationale**: Live production probe on `https://secondlook.codewitheugene.top` proved `refund_sw` (`e0525fe1e2acb511d032`), `bill_en` (`a971a882c96735d85534`), and `parcel_en` (`34d90b1a66b53c0fbcf1`) are globally shared D1 rows. The first judge who approves a draft or submits a reply on `bill_en` permanently mutates that row, hiding `"Waiting for their reply"` and `"Approve"` for every subsequent judge. Also, hashing only `base64.slice(0, 2000)` causes PDF header collisions.
- **Alternatives considered**: Disabling caching completely (rejected: wastes quota, slows demos, and fails if Anthropic has a transient hiccup during Dec 8–12 judging).

### Decision 2: Scoped `findOrg()` + Full-Host Brand Detection + Attachment `extractedText`
- **Decision**:
  1. Add `extractedText` to `DemandRecord` so `read()` transcribes visible text from images/PDFs and feeds `patternEvidence()` and `officialEvidence()`.
  2. Restrict `findOrg()` to `record.claimedSender` (plus explicit sender impersonation cues) and separate payment-rail mentions (`M-Pesa`, `GCash`) / generic words (`pajak`, `Income Tax`) from sender identity.
  3. Check full hostname labels (including subdomains) in `brandEvidence()`, withhold `-0.5` RDAP age credit on multi-tenant free hosts (`netlify.app`, `pages.dev`, `vercel.app`, `github.io`, `forms.gle`, etc.), fix `SAFETY_NOTE` so `"don't tell"` isn't stripped, wire `asks.includes("install_app")`, and require positive sender authenticity (`net <= -1`) before `mathError` yields `genuine_incorrect`.
- **Rationale**: Eliminates the 97%-confidence false-alarm landmine on real small-business invoices while fixing the exact root causes of `final.json` misses (`f01`, `f04`, `f16`) and `holdout2.json` misses (`k07`, `k13`, `k16`).
- **Alternatives considered**: Increasing global scam weights (rejected: risks breaking the 0% false-alarm invariant).

### Decision 3: Client-Side Service Worker Share Target Resize + UX Polish
- **Decision**: Intercept `POST /app/share` inside `client/public/sw.js` to downscale shared screenshots via `OffscreenCanvas` (or pass the `File` to `/app` client script via Cache/IndexedDB) before calling `POST /api/cases`, remove the 1.2s auto-modal install hijack, stop sample clicks from overwriting saved `sl-lang`, render `c.input` and `follow up` step details on `.view-case`, and fix UTC date off-by-one formatting.
- **Rationale**: Android screenshots are 1–4 MB PNGs and currently fail `/app/share`'s 666 KB limit with `"Take a screenshot instead"`. Client-side SW handling reuses the exact 1600px JPEG downsizing already proven in `app.ts`.
- **Alternatives considered**: Raising server `MAX_FILE_BYTES` to 10 MB (rejected: Cloudflare Workflows params have a hard 1 MiB ceiling without R2).

### Decision 4: Full Streamable HTTP MCP Compatibility + Offline Replay & Safety Test Suite
- **Decision**: Add CORS (`OPTIONS` + headers) on `/mcp` and `/api/*`, return `405` on `GET /mcp` and `DELETE /mcp`, support `ping`, `notifications/*`, and protocol version negotiation (`2024-11-05`, `2025-03-26`, `2025-11-25`), fix `server/eval/run.ts` report headers + add offline `--replay` verification, and expand Vitest unit and integration tests (`52` tests + `14` replay invariants) to cover `redact`, `isPublicHost` IPv6/CGNAT, `citationsValid`, `stripForeignContacts`, `CaseWorkflow`, and API/MCP handlers with a CI badge in `README.md`.
- **Rationale**: Directly neutralizes `airlock`'s test/badge advantage and ensures browser-based MCP Inspector works on first try.
- **Alternatives considered**: Adding `@modelcontextprotocol/sdk` dependency (rejected per `ponytail`: 25 lines in Hono handles full stateless Streamable HTTP cleanly with zero dependencies).
