# SecondLook Constitution

## Core Principles

### I. Deterministic Verdict and Quarantined Reader (NON-NEGOTIABLE)

Untrusted payment demands (text, images, PDFs) MUST enter through a tool-less Reader model that emits only a schema-validated `DemandRecord` (including extracted verbatim text from visual or PDF attachments so downstream checks inspect the real message). The verdict (`scam`, `genuine_incorrect`, `genuine`, `unsure`) MUST be computed by a pure deterministic function of signed evidence weights in `server/src/verdict.ts`, never chosen directly by an LLM. Adversarial prompt injections inside untrusted inputs MUST have zero tool access and MUST only add weight against the message.

### II. Evidence Ledger and Citation Integrity (NON-NEGOTIABLE)

Every claim in a user-facing explanation MUST cite one or more valid evidence IDs present in the case ledger, enforced by `citationsValid()` before storage. If model output fails citation validation after retry, the system MUST fall back to a deterministic ledger template while preserving the user's requested language. Evidence rules MUST maintain a 0% false-alarm rate on genuine payment demands, including legitimate third-party invoices that reference payment rails (such as M-Pesa, GCash, UPI, or Pix) or generic tax terms.

### III. Safe-by-Construction Actions and Privacy

SecondLook MUST NEVER move money, connect to payment rails, ask for full card numbers/PINs/OTPs/passwords, or transmit external messages automatically. Action types and official recipient targets MUST come strictly from code and sourced country packs (`server/data/authority.json`). All LLM-drafted action bodies, including durable follow-up escalations, MUST pass `stripForeignContacts()` to remove untrusted URLs, domains, phone numbers, and payment identifiers. Sensitive secrets (13-19 digit payment cards and values following PIN, OTP, CVV, or password in both `PIN: 1234` and `PIN is 1234` forms) MUST be redacted prior to persistence or model invocation.

### IV. Visitor Isolation and Async Judging Resilience

Interactive sample cases and distinct user attachments MUST NOT collide or leak mutable state across visitors. Approving a draft, dismissing a draft, or submitting a dispute reply on a sample case MUST isolate mutations per session/fork rather than mutating a global shared sample record, and sample selection MUST NOT leave unintended language overrides in `localStorage`. All web, PWA Share Target, API, and MCP (`/mcp`) endpoints MUST remain operable in incognito browsers and standard MCP clients throughout the asynchronous judging window (2026-12-08 through 2026-12-13).

### V. Measured Honesty and Sprint Disclosure (NON-NEGOTIABLE)

Every accuracy, recall, false-alarm, latency, test-count, and cost metric stated in `README.md`, `docs/7.submission/devpost.md`, the web UI, or the demo video MUST match reproducible repository evaluation artifacts (`server/eval/`) and automated tests (`server/test/`) with zero fabrication. All core application code, prompts, agent logic, country packs, and evaluation suites MUST originate within the 2026-12-01 to 2026-12-07 sprint window, and every third-party dependency plus reused personal UI chrome MUST be disclosed identically in both `README.md` and the Devpost submission.

## Operational and Security Constraints

- **Stack Discipline**: Astro static PWA frontend (`client/`) served by a Cloudflare Worker (`server/`) using Hono, Cloudflare Workflows (`CaseWorkflow`), and D1 SQLite, backed by structured JSON-schema calls to Anthropic Claude (`claude-haiku-5-5`). Keep dependencies minimal (`ponytail` discipline).
- **Network Safety**: Outbound link checks (`unshorten`, RDAP) MUST block loopback, RFC1918, link-local, CGNAT, IPv6 ULA/link-local, IPv4-mapped IPv6, and non-HTTP(S) schemes on every hop, and `unshorten` MUST only probe known shortener domains rather than tipping off unique phishing tracking links.
- **Abuse Controls**: All paid LLM endpoints (`/api/cases`, `/api/cases/:id/reply`, `/api/ask`, `/mcp`) MUST enforce per-IP rate limiting and daily usage guards while keeping pre-warmed sample checks available even if daily live quota is exhausted.
- **Repository Hygiene**: Secrets (`.dev.vars`, `.env*`) and local agent workspaces (`.opencode/`, `.ignore`) MUST NEVER be committed to git or packaged into submission archives.

## Verification and Submission Gates

- Every code change MUST pass `npm run typecheck`, `npm test`, and `npm run build` cleanly.
- Every safety filter (`redact`, `isPublicHost`, `citationsValid`, `stripForeignContacts`, approval state transitions) and every evidence module (`links`, `official`, `math`, `patterns`, `verdict`) MUST have deterministic Vitest unit tests.
- Changes to evidence rules or prompts MUST be verified against the evaluation sets without introducing false alarms on genuine messages (`falseAlarms === 0`).

## Governance

This constitution governs all specification, planning, implementation, and submission artifacts in the `Zyrelyx-Global-AI-Hackathon` repository. Any conflict between implementation convenience and a Core Principle MUST be resolved in favor of the Core Principle. Amendments require explicit documentation in `.specify/memory/constitution.md` with semantic version increments (MAJOR for principle removals/redefinitions, MINOR for added principles or gates, PATCH for clarifications).

**Version**: 1.0.0 | **Ratified**: 2026-12-03 | **Last Amended**: 2026-12-03
