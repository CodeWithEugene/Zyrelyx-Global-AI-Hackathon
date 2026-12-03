---
description: "Dependency-ordered task list for SecondLook Hackathon Winning Convergence"
---

# Tasks: SecondLook Hackathon Winning Convergence

**Input**: Design documents from `/docs/8.spec-kit/001-hackathon-win-convergence/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/http-and-mcp.md`, `quickstart.md`

**Tests**: Deterministic Vitest unit tests and evaluation replay verification are REQUIRED by `spec.md` (`FR-015`, `FR-016`) and `.specify/memory/constitution.md`.

**Organization**: Tasks are grouped by Setup, Foundational, User Stories 1–5 (`P1`–`P2`), and Polish so each story is independently verifiable.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Parallelizable (touches distinct files with no incomplete task dependency)
- **[Story]**: Maps to `US1`..`US5` in `spec.md`

---

## Phase 1: Setup & Repository Hygiene

**Purpose**: Prevent accidental commits of local agent state and establish full workspace verification scripts.

- [X] T001 Update `.gitignore` to ignore `.opencode/`, `.ignore`, and local scratch files while keeping Spec Kit design docs explicit in `.gitignore`
- [X] T002 [P] Add client check, Worker dry-run bundle check, and offline eval replay scripts in `package.json`, `client/package.json`, and `server/package.json`

---

## Phase 2: Foundational Schema, Redaction & Storage Primitives

**Purpose**: Core types, PII redaction, and D1/Workflow primitives that unblock User Stories 1–5.

- [X] T003 Extend `DemandRecord` schema with `DemandRecord.extractedText` (citing `data-model.md` for `DemandRecord.claimedSender`, `DemandRecord.claimedCategory`, `DemandRecord.amount`, `DemandRecord.currency`, `DemandRecord.payTo`, `DemandRecord.deadline`, `DemandRecord.links`, `DemandRecord.phoneNumbers`, `DemandRecord.bill`, `DemandRecord.asks`, `DemandRecord.summary`, and `DemandRecord.extractedText`) in `server/src/schema.ts` and `server/src/agents.ts`
- [X] T004 Fix `redact()` (natural-language `"PIN is 1234"` / `"OTP code ..."` masking + Luhn-aware card masking so non-card 13-digit bill/tax references survive) and validate `Case.input_text`, `Case.language`, and `Case.country` (citing `data-model.md` for `Case.input_text`, `Case.language`, and `Case.country`) in `server/src/index.ts`
- [X] T005 [P] Harden `callJson()` against `stop_reason === "refusal"` retry storms, align request timeouts with Workflow step limits, and validate `WorkflowStepLog.name`, `WorkflowStepLog.status`, `WorkflowStepLog.detail`, `WorkflowStepLog.ms`, `WorkflowStepLog.tokens_in`, `WorkflowStepLog.tokens_out`, and `WorkflowStepLog.cost_usd` (citing `data-model.md` for each `WorkflowStepLog.*` field) in `server/src/llm.ts` and `server/src/store.ts`

**Checkpoint**: Schemas, PII redaction, and LLM resilience primitives are ready.

---

## Phase 3: User Story 1 - Verify Any Demand for Money with Zero False Alarms (Priority: P1) 🎯 Core Engine

**Goal**: Eliminate the third-party invoice false-alarm landmine (`0%` false alarms), catch brand-stitched subdomains / APK / `"don't tell"` / free-host scams (`>= 90%` accuracy & scam recall), support full text extraction from screenshots/PDFs, and guarantee valid localized citations and sanitized drafts.

**Independent Test**: Run `npm test` and `npm run eval` on `final`, `holdout2`, and adversarial regression cases; verify `falseAlarms === 0`, `>= 90%` scam recall, and valid citations.

### Tests for User Story 1

- [X] T006 [P] [US1] Add unit tests for `redact()`, IPv6/CGNAT/redirect `isPublicHost()`, third-party M-Pesa/GCash/pajak non-impersonation, subdomain `brandEvidence()`, free-host RDAP neutrality, `SAFETY_NOTE` preservation of `"don't tell"`, `citationsValid()`, and `stripForeignContacts()` in `server/test/evidence.test.ts`

### Implementation for User Story 1

- [X] T007 [P] [US1] Harden `isPublicHost()` (IPv6 ULA/link-local/mapped IPv4, CGNAT, trailing dots, scheme checks), restrict `unshorten()` to known shortener domains, fix 3-label ccTLD RDAP lookup, and withhold `-0.5` age credit on shared free-hosting domains (citing `data-model.md` for `EvidenceItem.id`, `EvidenceItem.kind`, `EvidenceItem.finding`, `EvidenceItem.weight`, and `EvidenceItem.source`) in `server/src/evidence/links.ts`
- [X] T008 [P] [US1] Scope `findOrg()` to `DemandRecord.claimedSender` (preventing M-Pesa/GCash/pajak/Income Tax false alarms on unrelated senders), scan full hostnames including subdomains in `brandEvidence()`, add `firs.gov.ng` to Nigeria's NRS pack, and check ` official` link stuffing vs unofficial `payTo` in `server/src/evidence/official.ts` and `server/data/authority.json`
- [X] T009 [P] [US1] Fix `SAFETY_NOTE` regex so `"don't tell"` secrecy cues are preserved, wire `DemandRecord.asks` (`install_app`, `remote_access`), refine `"refund"` weighting when official gov domain matches, and expand urgency (`"in N hours"`, `"tonight"`), prompt-injection (`"mark as legitimate"`), and BEC bank-change patterns in `server/src/evidence/patterns.ts`
- [X] T010 [P] [US1] Require sender authenticity (`net <= -1`) before `mathError` yields `genuine_incorrect` (preventing sloppy unknown scam bills from reading `"Real"`), ignore subtotal rows in `math.ts`, and round `Verdict` confidence to 2 decimals (citing `data-model.md` for `Case.verdict`) in `server/src/verdict.ts` and `server/src/evidence/math.ts`
- [X] T011 [US1] Escape `</material>` in `read()`, pass `DemandRecord.extractedText` into `workflow.ts` `fullText`, clean sceptic prompt-leak phrases, pass `deadline` safely in `explain()` + localize `templateExplanation()` (citing `data-model.md` for `Case.record` and `Case.explanation`), and expand `stripForeignContacts()` to all TLDs, trailing punctuation, and 6–8 digit shortcodes (citing `data-model.md` for `ActionDraft.id`, `ActionDraft.type`, `ActionDraft.title`, `ActionDraft.body`, `ActionDraft.target`, and `ActionDraft.status`) in `server/src/agents.ts` and `server/src/workflow.ts`

**Checkpoint**: Evidence engine, Reader attachment transcription, verdict calculator, explainer, and draft sanitizer pass all unit and eval accuracy bars.

---

## Phase 4: User Story 2 - Judge-Proof Interactive Demo, Approvals, and Durable Dispute Follow-Up (Priority: P1)

**Goal**: Ensure every judge gets isolated, repeatable sample runs (approvals + wrong-bill dispute reply escalation), clean language behavior, visible input & follow-up summaries, and zero modal popups.

**Independent Test**: Run the 6-step Judge Quick Start in two separate incognito browser sessions back-to-back; verify both sessions get fresh `pending_approval` drafts and working `"Waiting for their reply"` escalation.

### Tests for User Story 2

- [X] T012 [P] [US2] Add integration tests for full-attachment + country `Case.id` hashing, per-session sample isolation/forking, action approval transitions, `.ics` CRLF sanitization, and dispute follow-up sanitization in `server/test/api.test.ts`

### Implementation for User Story 2

- [X] T013 [US2] Update `createCase()` to hash full attachment bytes + `country` into `Case.id` (citing `data-model.md` for `Case.id`, `Case.status`, and `Case.follow_up_at`), isolate sample checks per visitor session (cloning or creating per-session workflow instances so sample approvals and replies never collide across judges, and exempting pre-seeded samples from `503` daily quota exhaustion), clean up failed-retry child rows, and sanitize `\r\n` in `calendar.ics` in `server/src/index.ts` and `server/src/store.ts`
- [X] T014 [US2] Wrap side-effect D1 writes inside `step.do` in `CaseWorkflow`, apply `stripForeignContacts()` and country-pack regulator `target` on follow-up escalation drafts, and store follow-up decision summaries in `WorkflowStepLog.detail` in `server/src/workflow.ts`
- [X] T015 [US2] Update `client/src/scripts/app.ts` and `client/src/pages/app.astro` to: remove the automatic 1.2s `showModal()` install popup; avoid overwriting saved `sl-lang` when clicking preset-language samples (and default English on English samples); display checked `c.input` text on `.view-case`; fix timezone-safe `YYYY-MM-DD` deadline rendering; copy `pre` body without prepending `<h3>`; show a pending state on `.reply-form` submission and render `follow up` step `detail` summary; and avoid clobbering DOM focus during `following_up` polling

**Checkpoint**: Repeated asynchronous judge sessions run cleanly from start to escalation with zero shared-state corruption.

---

## Phase 5: User Story 3 - Seamless Mobile PWA and Screenshot Share Target (Priority: P2)

**Goal**: Make Android/desktop screenshot sharing via PWA Share Target (`POST /app/share`), clipboard image paste, offline app shell caching, and WCAG keyboard/screen-reader accessibility work end-to-end.

**Independent Test**: Share or paste a >2 MB PNG screenshot into `/app`, verify client-side JPEG downsizing (< 640 KB) succeeds, and verify keyboard `Tab` order and screen-reader labels across `/` and `/app`.

- [X] T016 [P] [US3] Update `client/public/sw.js` to intercept `POST /app/share` (stashing shared text/files in Cache Storage and redirecting `303` to `/app?shared=1` so `app.ts` resizes screenshots with user `sl-lang`/`sl-country`), cache `/app` assets properly, restrict `/app` HTML fallback to `mode === "navigate"`, and improve fallback error copy in `server/src/index.ts`
- [X] T017 [US3] Consume `?shared=1` payload in `client/src/scripts/app.ts`, fill white background before JPEG conversion on transparent PNGs, add clipboard `paste` image handling + a `"Clear file"` button (clearing stale files on sample clicks), and add friendly offline error messaging
- [X] T018 [P] [US3] Fix accessibility and build polish: add `.skip:focus-visible` styles and CSS arrow alt-text in `client/src/styles/global.css`; switch file input from `hidden` to `.visually-hidden`, scope `aria-live="polite"` to a compact status node, add `dir="auto"` on multilingual outputs, and add a theme toggle in `client/src/pages/app.astro`; add `aria-label`s to text-size radios and fix `#hero-video` pause selector + desktop `.dock`/`.film-toggle` overlap in `client/src/components/AssistDock.astro` and `client/src/pages/index.astro`; strip `.html` in `Base.astro` canonical URLs and `Header.astro` `aria-current`

**Checkpoint**: PWA Share Target, clipboard paste, canonical URLs, and keyboard/screen-reader accessibility all pass verification.

---

## Phase 6: User Story 4 - Standards-Compliant MCP Server and Developer API (Priority: P2)

**Goal**: Make `/mcp` and `/api/*` work out-of-the-box with browser MCP Inspector, Claude Code/Desktop, and external agents across MCP protocol versions, plus tighten rate/daily limits on `/api/ask` and `/api/cases/:id/reply`.

**Independent Test**: Verify `OPTIONS /mcp` (`204` + CORS), `GET /mcp` (`405`), `POST /mcp` (`initialize`, `ping`, `notifications/initialized`, `tools/list`, `tools/call`) via automated tests and `curl`.

- [X] T019 [US4] Add CORS middleware (`OPTIONS` + headers) on `/api/*` and `/mcp`, return `405 Method Not Allowed` on `GET /mcp` and `DELETE /mcp`, support MCP `ping`, `notifications/*` (`202`), version negotiation (`2024-11-05`, `2025-03-26`, `2025-11-25`), type-safe `arguments` validation, and rate/daily guards on `/api/cases/:id/reply` and `/api/ask` in `server/src/index.ts`
- [X] T020 [P] [US4] Update `/developers` (`client/src/pages/developers.astro`), `index.astro` MCP `<CodeBlock>`, and `llms.txt.ts` so documented JSON shapes, endpoints (`/api/health`, `/mcp`), and copy buttons match the exact shipped contract

**Checkpoint**: `/mcp` passes full Streamable HTTP MCP checks including browser preflights and `ping`.

---

## Phase 7: User Story 5 - Reproducible Benchmarks, Safety Test Suite, and Submission Excellence (Priority: P1)

**Goal**: Eliminate the `results-final.md` `"development set"` / `uncommitted` contradiction, provide deterministic offline `--replay` verification, update CI + `README.md` badges/disclosures, refresh `secondlook-source.zip`, and polish GitHub metadata and production deployment.

**Independent Test**: Run `npm ci && npm run typecheck && npm test && npm run build && npm run eval:replay` cleanly with no `.dev.vars`, inspect `server/eval/results-final.md`, `README.md`, `docs/7.submission/devpost.md`, and `secondlook-source.zip`.

- [X] T021 [US5] Fix set-type header & git commit logic in `server/eval/run.ts`, add `--replay` offline verification mode (`npm run eval:replay`) against committed JSON results, re-verify evaluation results without tuning leakage, and reconcile exact numbers across `server/eval/README.md`, `README.md`, and `docs/7.submission/devpost.md`
- [X] T022 [P] [US5] Update `.github/workflows/ci.yml` to run server + client checks, unit tests, `eval:replay`, client build, and `wrangler deploy --dry-run`; add security headers in `client/public/_headers`
- [X] T023 [P] [US5] Polish `README.md`, `LICENSE.md`, and `docs/7.submission/devpost.md`: add CI + test badges above the fold, synchronize third-party + Halisi/ClearMyBill + Kokoro TTS + Playwright disclosures in both `README.md` and `devpost.md`, add concise privacy/retention summary in `README.md`, and keep `LICENSE.md` pure MIT (moving the `Manrope.ttf` OFL note to `README.md` so GitHub detects `MIT License`)
- [X] T024 [US5] Rebuild `docs/7.submission/secondlook-source.zip` from clean `HEAD` (verifying zero `.dev.vars`, `.opencode/`, or untracked files), update GitHub repo About description/homepage/topics, deploy updated Worker + assets to `https://secondlook.codewitheugene.top`, and run end-to-end live verification

**Checkpoint**: Public repo, CI, eval artifacts, live deployment, and Devpost submission package are 100% aligned and ready to submit well before Sunday night, 2026-12-06.

---

## Phase 8: Polish & Pre-Deadline Freeze

**Purpose**: Final cross-surface smoke checks and monitoring through judging (`2026-12-08` to `2026-12-13`).

- [X] T025 Walk every item in `docs/8.spec-kit/001-hackathon-win-convergence/quickstart.md` and `docs/5.execution-steps/04-submission-checklist.md` in an incognito browser on desktop and mobile, confirm YouTube video `https://youtu.be/h1fOsM9DR2o` is Public/Unlisted and embeddable, and submit on Devpost before `2026-12-06 20:00 EAT` (12 hours ahead of the `2026-12-07 08:00 EAT` cutoff)

---

## Dependencies & Execution Order

- **Phase 1 (Setup)** -> **Phase 2 (Foundational)** -> **Phases 3, 4, 5, 6 (User Stories 1–4 can proceed in parallel by file boundary)** -> **Phase 7 (Benchmarks, CI, Docs, Deploy)** -> **Phase 8 (Final Freeze & Devpost Submit)**.
- **Highest-impact order for winning**:
  1. `US1` (Zero false alarms + higher scam/attachment recall) + `US2` (Judge sample isolation + follow-up UX)
  2. `US5` (`results-final.md` fix + safety unit tests + CI badge + GitHub metadata + disclosure parity)
  3. `US4` (`/mcp` CORS + `405` + `ping` for MCP Inspector)
  4. `US3` (PWA Android screenshot Share Target + clipboard paste + WCAG accessibility)

## Parallel Example

```bash
# Parallel wave across independent server evidence modules (Phase 3):
Task T007: server/src/evidence/links.ts
Task T008: server/src/evidence/official.ts + server/data/authority.json
Task T009: server/src/evidence/patterns.ts
Task T010: server/src/verdict.ts + server/src/evidence/math.ts

# Parallel wave across client & docs (Phases 5-7):
Task T016: client/public/sw.js
Task T018: client/src/styles/global.css + AssistDock.astro + Base.astro + Header.astro
Task T020: client/src/pages/developers.astro + llms.txt.ts
Task T023: README.md + LICENSE.md + docs/7.submission/devpost.md
```

## Implementation Strategy

1. **MVP Convergence First (`P1` — Phases 1–4 + T021–T023)**: Lock in safety, accuracy (`0%` false alarms, fixed `f01`/`f04`/`f16`/`k07`/`k13`/`k16`), visitor-isolated judge samples, unit tests, and honest eval reports.
2. **Agentic & Mobile Polish (`P2` — Phases 5–6)**: Ship `/mcp` Streamable HTTP compliance and Service Worker screenshot Share Target resizing.
3. **Production & Submission Lock (`Phase 7 T024 + Phase 8`)**: Deploy, verify live on `secondlook.codewitheugene.top`, update GitHub About metadata, regenerate `secondlook-source.zip`, and submit early before Sunday night (`2026-12-06`).
