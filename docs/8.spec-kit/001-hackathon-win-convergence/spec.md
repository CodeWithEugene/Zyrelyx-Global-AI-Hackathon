# Feature Specification: SecondLook Hackathon Winning Convergence

**Feature Branch**: `001-hackathon-win-convergence`

**Created**: 2026-12-03

**Status**: Approved

**Input**: User description: "use github speccit to understand this hackathon, requirements, our idea, the product, the features, what we need to fully maximize our chances at winning, what we dont have and what we need to do about it cos i really wanna win this hackathon. read and understand everything. do very deep research. like extremely deep to understand everything"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Verify Any Demand for Money with Zero False Alarms (Priority: P1)

An everyday person or judge submits a suspicious text message, email, screenshot, photo of a paper letter, or PDF bill asking for money (or selects a built-in sample) in their preferred language and country. Within seconds, SecondLook extracts what is being asked, gathers independent evidence (domain registration age, threat lists, official country-pack domains and payment numbers, lookalike/brand-stitched domains, scam language patterns, and bill line-item arithmetic), runs a bounded adversarial sceptic check, calculates a deterministic verdict (`scam`, `genuine_incorrect`, `genuine`, or `unsure`), explains every sentence in the user's chosen language with clickable evidence citations, and drafts safe human-approved next steps without ever raising false scam alarms on legitimate invoices or official notices.

**Why this priority**: This is the core product value and accounts for the largest share of Technical Architecture (35%), Innovation (25%), and Real-World Utility (25%) in the Zyrelyx rubric. Any false alarm on a real invoice or missed obvious phishing trick when a judge tests custom inputs undermines trust immediately.

**Independent Test**: Submit (a) a brand-stitched or APK phishing demand, (b) a real utility bill with overcharged line-item math, (c) a legitimate small-business invoice requesting payment via M-Pesa/GCash/Pix or mentioning tax, (d) a screenshot of a scam message with no typed text, and (e) a message containing hidden AI prompt-injection instructions; verify correct verdicts, 0 false alarms, valid clickable evidence citations in the requested language, and redacted PII.

**Acceptance Scenarios**:

1. **Given** a scam message containing a brand-stitched subdomain, APK install request, urgency cue, or `"don't tell"` secrecy phrase, **When** a user checks it, **Then** SecondLook returns `scam` with cited evidence and official fraud-reporting drafts.
2. **Given** a screenshot or PDF of a scam or wrong bill submitted with empty text input, **When** the Reader processes the attachment, **Then** verbatim visible text from the attachment is preserved for pattern, official-entity, and math checks, and distinct attachments never collide on the same case ID.
3. **Given** a legitimate business or school invoice asking the recipient to pay via M-Pesa, GCash, UPI, or Pix (or mentioning `"pajak"` / `"income tax"`), **When** `claimedSender` is not impersonating that payment rail or tax authority, **Then** SecondLook does NOT falsely accuse the message of impersonating Safaricom, GCash, DJP, or ITD (`falseAlarms === 0`).
4. **Given** a scam message that stuffs a real official informational link (such as `https://www.gov.uk` or `https://kplc.co.ke`) alongside an unofficial payment target or callback number, or hosts phishing on a multi-tenant free host (`*.netlify.app`, `*.pages.dev`, `forms.gle`), **When** SecondLook scores the evidence, **Then** parent-domain age and informational links do NOT grant genuine trust credit that masks the scam.
5. **Given** an input containing sensitive credentials such as `"My PIN is 4829"` or `"OTP: 991234"` or a 16-digit card number, **When** the check starts, **Then** the secret value itself is masked before storage or model calls without corrupting 13-digit tax reference or meter numbers unless formatted as payment cards.

---

### User Story 2 - Judge-Proof Interactive Demo, Approvals, and Durable Dispute Follow-Up (Priority: P1)

Multiple hackathon judges visit SecondLook asynchronously across December 8–12, 2026 in incognito browsers, follow the 6-step Judge Quick Start in `README.md`, tap the sample scenarios (`Fake tax refund`, `Wrong electricity bill`, `"New number" family message`, `Parcel fee with hidden AI trick`), inspect the original submitted text (including hidden prompt-injection text), approve or dismiss drafts, download `.ics` reminders, and paste a stubborn vendor reply into `"Waiting for their reply"` to watch the durable workflow escalate the dispute—without Judge #1's clicks mutating or breaking the experience for Judge #2, and without unexpected modal popups or sticky language side effects.

**Why this priority**: Execution & Demo Clarity (15%) and Technical Architecture (35%) depend on asynchronous judges testing the live app. Currently, content-hash deduplication shares one mutable D1 row across all visitors for each sample, meaning the first judge who approves a draft or submits a bill reply permanently consumes that state for every subsequent judge.

**Independent Test**: Open two independent incognito sessions sequentially; in Session 1 click all samples, approve `A1`, and submit a dispute reply on `Wrong electricity bill`; then in Session 2 repeat the exact Judge Quick Start and verify fresh `pending_approval` drafts, active `"Waiting for their reply"` state, visible escalation/resolution summary, English language preserved on English samples, and no 1.2-second modal blocking interaction.

**Acceptance Scenarios**:

1. **Given** Judge #1 has approved drafts and submitted a dispute reply on the `Wrong electricity bill` sample, **When** Judge #2 clicks `Wrong electricity bill` in a new browser session, **Then** Judge #2 receives an unmutated `following_up` case with `pending_approval` drafts and can test the reply escalation flow end-to-end.
2. **Given** a user clicks a sample with a preset non-English language (such as `Fake tax refund` in Kiswahili), **When** they next click an English sample or return to start a custom check, **Then** their persistent language preference is not silently locked to Kiswahili.
3. **Given** a user views any completed case (including `Parcel fee with hidden AI trick`), **When** the case page renders, **Then** the original checked message text is inspectable on the page, deadlines render on the exact calendar date in every timezone without `"Invalid Date"`, and `Copy` copies clean message text ready to send.
4. **Given** a user submits a vendor reply in `"Waiting for their reply"`, **When** the durable workflow processes the reply, **Then** the UI shows a clear progress indicator (without flashing an empty form) and displays both the follow-up decision summary and any newly drafted regulator escalation (with untrusted contacts stripped).
5. **Given** a first-time visitor opens `/app` on desktop or mobile, **When** the page loads, **Then** no modal dialog hijacks focus after 1.2 seconds; installation remains available via the non-blocking install card and header button.

---

### User Story 3 - Seamless Mobile PWA and Screenshot Share Target (Priority: P2)

A mobile or desktop user installs SecondLook as a Progressive Web App (or uses desktop paste/drag-and-drop) and shares a suspicious text, link, or full-resolution phone screenshot directly from their OS Share menu (or clipboard) into SecondLook. The app accepts and downsizes real phone screenshots seamlessly, works reliably on flaky mobile networks, and meets WCAG keyboard and screen-reader accessibility standards.

**Why this priority**: Real-World Utility & Scalability (25%) highlights mobile-first scam protection in 8 countries, and Step 6 of `README.md` invites judges on Android or desktop Chrome to install the PWA and use the Share menu. Currently, sharing a real >650 KB Android screenshot fails at `/app/share` with `"Take a screenshot instead"`.

**Independent Test**: Install the PWA on Chrome/Android (or simulate `POST /app/share` via Service Worker with a 2.5 MB PNG screenshot) and paste an image via `Ctrl+V`/`Cmd+V` on `/app`; verify the image is downsized client-side, accepted without error, and keyboard navigation (`Tab` through skip link, file input, and accessibility controls) works cleanly.

**Acceptance Scenarios**:

1. **Given** an installed PWA with an active Service Worker, **When** the user shares a 2–5 MB PNG/JPEG screenshot from the OS Share sheet to `/app/share`, **Then** the Service Worker intercepts the share, downsizes the image client-side (preserving user `sl-lang` and `sl-country` preferences), and opens the live check without a file-size rejection.
2. **Given** a user on desktop or mobile `/app`, **When** they paste (`Cmd+V`/`Ctrl+V`) an image screenshot from their clipboard or clear an attached file before clicking a sample, **Then** the attachment updates cleanly and transparent PNGs render on a white background rather than black.
3. **Given** a keyboard or screen-reader user on any page, **When** they press `Tab`, **Then** `"Skip to content"` becomes visibly focused, the file upload button is keyboard-reachable, accessibility text-size controls have distinct accessible labels, and live case polling announces status milestones without re-reading the entire page every 1.5 seconds.

---

### User Story 4 - Standards-Compliant MCP Server and Developer API (Priority: P2)

An AI engineer or hackathon judge connects Claude Code, Claude Desktop, MCP Inspector, or a custom autonomous payment agent to `https://secondlook.codewitheugene.top/mcp` (or queries `/api/*`) to verify a payment demand before acting. The endpoint handles CORS preflights, HTTP method negotiation, protocol version negotiation, `ping`, notifications, and `check_demand` tool calls reliably.

**Why this priority**: Zyrelyx's official prompt emphasizes *"next generation AI agents and autonomous SaaS"* and explicitly names `MCP` in Resources. Judges testing `/mcp` in browser-based MCP Inspector or different MCP SDK versions will hit immediate failures unless CORS, `GET /mcp -> 405`, `ping`, and protocol negotiation work cleanly.

**Independent Test**: Test `/mcp` with `OPTIONS` preflight, `GET /mcp` (expect `405`), `POST /mcp` with `initialize` (across `2024-11-05`, `2025-03-26`, and `2025-11-25`), `ping`, `notifications/initialized`, `tools/list`, and `tools/call` (`check_demand`).

**Acceptance Scenarios**:

1. **Given** a browser-based MCP client (such as MCP Inspector) or cross-origin agent calling `/mcp` or `/api/*`, **When** it sends an `OPTIONS` preflight or `POST` request, **Then** appropriate CORS headers are returned and `GET /mcp` / `DELETE /mcp` return HTTP `405 Method Not Allowed` (not HTML `404`).
2. **Given** an MCP client negotiating protocol version `2024-11-05`, `2025-03-26`, or `2025-11-25` and sending `ping` or `notifications/*`, **When** it communicates with `/mcp`, **Then** `/mcp` negotiates cleanly, responds `{}` to `ping`, returns `202` on notifications, and validates non-string tool arguments safely without `500` errors.

---

### User Story 5 - Reproducible Benchmarks, Safety Test Suite, and Submission Excellence (Priority: P1)

A technical judge skimming the GitHub repository for 30 seconds, reading the Devpost submission, watching the 2m38s demo video, or running tests locally sees green CI badges, complete unit tests covering every evidence engine and safety filter, consistent honest evaluation artifacts (`server/eval/results-final.md` matching `README.md` and `devpost.md`), keyless offline testability (`npm test` + sample/eval replay), polished GitHub repository metadata, and 100% rule-compliant disclosures before the Monday, December 7, 2026 08:00 EAT deadline.

**Why this priority**: Competitors in this exact hackathon (`airlock` with 150 offline tests + CI badge, `ledgerline`, `sentinelflow-zyrelyx`) actively optimize for the 35% Engineering rubric and 30-second repo skim, while Rule 4 imposes immediate disqualification for mismatched/fabricated eval claims (`results-final.md` currently mislabels `final` as a `"development set"` on commit `uncommitted`).

**Independent Test**: Inspect `README.md`, `docs/7.submission/devpost.md`, `server/eval/results-final.md`, GitHub repository metadata, `secondlook-source.zip`, and `.gitignore`; run `npm test`, `npm run typecheck`, `npm run build`, and offline eval replay without API keys; verify 100% consistency and zero leaked tooling/secret files.

**Acceptance Scenarios**:

1. **Given** a judge opens `server/eval/results-final.md`, `server/eval/README.md`, `README.md`, and `docs/7.submission/devpost.md`, **When** they compare evaluation headers, commit hashes, and accuracy/recall/false-alarm numbers, **Then** every document agrees with zero contradiction (`results-final.md` accurately labels the held-out final run rather than printing `"Fixes were made after a first run on this set"`).
2. **Given** a judge clones the repository without an Anthropic API key, **When** they run `npm test` and `npm run eval:replay`, **Then** comprehensive unit tests (covering evidence engines, scorer, redaction, SSRF guards, citation validation, contact stripping, and approval/MCP handlers) and recorded eval verification pass offline in seconds.
3. **Given** the public GitHub repository `CodeWithEugene/Zyrelyx-Global-AI-Hackathon` and `secondlook-source.zip`, **When** inspected during judging, **Then** GitHub About metadata (description, live URL, topics), CI badge, MIT license detection, third-party + Halisi/ClearMyBill disclosures (including Kokoro TTS and Playwright), and `.gitignore` exclusions (`.opencode/`, `.specify/`, `.ignore`, `.dev.vars`) are clean and complete.

---

### Edge Cases

- **Legitimate third-party invoices naming payment rails**: A real clinic, landlord, or shop asks the customer to pay via `"M-Pesa"`, `"GCash"`, `"UPI"`, or `"Pix"`, or includes `"pajak"` (Indonesian for tax) or `"Income Tax"` without claiming to *be* Safaricom, GCash, DJP, or ITD.
- **Scam messages stuffing official URLs or using free hosting**: A scammer includes `"More info: https://www.gov.uk"` while asking for payment to a mule account, or hosts a phishing page on `*.netlify.app`, `*.pages.dev`, `*.vercel.app`, `*.github.io`, or `forms.gle`.
- **Natural-language secret phrasing vs reference numbers**: User pastes `"My PIN is 1234"` or `"OTP code 883920"` (must redact `1234` / `883920`) vs a 13-digit tax Payment Registration Number `2026120112345` (must remain intact for evidence checks unless it passes Luhn / card structure).
- **Attachment hash collisions and country changes**: Two different PDF bills sharing an identical 2 KB PDF header, or the same text re-checked after changing `country` from `Auto-detect` to `KE`.
- **Western-hemisphere timezone shifts & free-form deadlines**: ISO date `"2026-12-15"` rendered in US/Brazil timezones must show December 15 (not December 14), and non-ISO deadline text must never display `"Deadline: Invalid Date"`.
- **LLM safety refusals or deadline-only sentences**: Violent/extortion scam texts triggering Anthropic `stop_reason: "refusal"` must degrade gracefully rather than looping 9 retries; genuine reminders mentioning a deadline must pass `citationsValid()` without falling back to English-only templates.
- **SSRF edge vectors**: Links targeting `[::ffff:127.0.0.1]`, `[::ffff:169.254.169.254]`, `[fc00::1]`, `[fe80::1]`, `100.64.0.1`, `localhost.`, or non-HTTP redirect schemes.
- **Daily demo cap under heavy judging**: Even if `DAILY_CASE_LIMIT` is reached from custom public traffic, built-in judge sample checks must continue working reliably.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST extract structured `DemandRecord` fields plus verbatim visible text (`extractedText`) from image and PDF attachments via a tool-less Reader so deterministic pattern, official-pack, and arithmetic engines operate on full attachment content.
- **FR-002**: System MUST scope country-pack organization matching (`findOrg`) primarily to `record.claimedSender` (preventing payment-rail names like M-Pesa/GCash or generic words like `"pajak"` in body text from hijacking unrelated senders) while detecting unpacked brand impersonation across full hostnames including subdomains.
- **FR-003**: System MUST withhold domain-age trust credit (`-0.5`) on shared multi-tenant hosting/form platforms, treat informational official links conservatively when paired with unverified payment/callback demands, check `asks.includes("install_app")` and expanded urgency/injection/BEC patterns, and prevent `SAFETY_NOTE` stripping from erasing `"don't tell"` secrecy cues.
- **FR-004**: System MUST require positive sender authenticity (`net <= -1` or verified official domain/payment match) before classifying a math discrepancy as `genuine_incorrect` rather than `unsure`, and round verdict `confidence` cleanly to two decimal places.
- **FR-005**: System MUST enforce `citationsValid()` across explanations, include deadline metadata safely without triggering false citation rejections, localize `templateExplanation()` headlines when fallback occurs, and handle LLM `refusal` stop reasons without retry storms.
- **FR-006**: System MUST apply `stripForeignContacts()` across both initial action drafts and follow-up escalation drafts, covering all relevant ccTLDs/gTLDs, trailing punctuation on trusted official URLs, and 6–8 digit short payment codes.
- **FR-007**: System MUST redact payment card numbers (Luhn-valid or formatted 13–19 digit cards without mangling non-card bill/tax IDs) and secret tokens following `PIN`, `OTP`, `CVV`, or `password` (including `"is"`, `"code"`, `"was"` connectors) before storage or LLM calls, and sanitize `\r\n` in `.ics` exports.
- **FR-008**: System MUST compute case IDs over the full attachment digest AND selected `country` + `language`, while isolating interactive sample checks per visitor/session (or seeding fresh forkable sample instances) so approvals, dismissals, and dispute replies never mutate shared state across judges.
- **FR-009**: System MUST restrict `unshorten()` network probes to known shortener domains and block all private, loopback, link-local, CGNAT, IPv6 ULA/mapped, trailing-dot, and non-HTTP(S) redirect targets on every hop.
- **FR-010**: System MUST enforce per-IP rate limiting and daily usage accounting across `/api/cases`, `/api/cases/:id/reply`, `/api/ask`, and `/mcp`, while raising or exempting judge-safe sample pathways so asynchronous judging never hits a `503` wall.
- **FR-011**: Web UI (`/app`) MUST preserve user language across sample clicks, remove the automatic 1.2-second modal popup on load, render the checked message text (`c.input`) on the case view, format deadlines without timezone off-by-one or `"Invalid Date"` bugs, copy draft body text cleanly without prepending UI card titles, allow clearing selected files and pasting clipboard images, and display follow-up progress and resolution/escalation summaries clearly.
- **FR-012**: PWA Service Worker (`sw.js`) MUST intercept `POST /app/share` when active (or forward via client resize flow) so shared multi-megabyte Android screenshots are downsized client-side with user language/country preserved, cache compiled app shell assets properly, and only return `/app` HTML fallback on navigation requests.
- **FR-013**: Frontend MUST satisfy core accessibility requirements: visible `:focus-visible` styling on `"Skip to content"`, keyboard-accessible file input, distinct `aria-label`s on accessibility text-size controls, non-noisy `aria-live` status announcements, theme toggle access in `/app`, and `dir="auto"` on multilingual text blocks.
- **FR-014**: MCP endpoint (`/mcp`) and public `/api/*` routes MUST support CORS (`OPTIONS` preflight + `Access-Control-Allow-Origin`), return `405 Method Not Allowed` on `GET /mcp` and `DELETE /mcp`, negotiate MCP protocol versions (`2024-11-05`, `2025-03-26`, `2025-11-25`), handle `ping` and `notifications/*`, and validate input types safely.
- **FR-015**: Evaluation runner (`server/eval/run.ts`) MUST accurately label held-out vs development sets and git commit hashes in Markdown reports, support deterministic offline check/replay (`--replay` or recorded verification), and align all reported metrics across `README.md`, `docs/7.submission/devpost.md`, `developers.astro`, and `server/eval/README.md`.
- **FR-016**: Repository MUST include comprehensive Vitest unit tests covering all evidence engines, verdict scorer, safety filters (`redact`, `isPublicHost`, `citationsValid`, `stripForeignContacts`), and API/MCP guards; run server + client checks and Worker dry-run bundling in GitHub Actions CI with a visible status badge in `README.md`; exclude local agent artifacts in `.gitignore`; and present complete disclosures, MIT license metadata, and GitHub About details.

### Key Entities

- **Case**: A single demand-verification request identified by `id`, holding `status` (`running`, `waiting_approval`, `following_up`, `done`, `failed`), redacted `input_text`, `language`, `country`, `record`, `verdict`, `explanation`, `follow_up_summary`, and `follow_up_at`.
- **DemandRecord**: Structured, schema-validated output of the tool-less Reader (`claimedSender`, `claimedCategory`, `amount`, `currency`, `payTo`, `deadline`, `links`, `phoneNumbers`, `bill`, `asks`, `summary`, `extractedText`).
- **EvidenceItem**: One auditable finding (`id` `E1..En`, `kind`, `finding`, signed `weight`, `source`, `mathError`) stored in the case ledger.
- **ActionDraft**: Allow-listed next step (`id` `A1..An`, `type`, `title`, sanitized `body`, authority `target`, `status` `pending_approval` | `approved` | `rejected`).
- **CountryAuthorityPack**: Curated per-country registry (`KE`, `IN`, `BR`, `NG`, `GB`, `US`, `PH`, `ID`) of official senders, verified domains, payment identifiers, and fraud/regulator channels with source URLs.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: `0%` false-alarm rate (`falseAlarms === 0`) across all 112 existing evaluation cases plus adversarial regression cases covering legitimate third-party M-Pesa/GCash/Pix/tax invoices.
- **SC-002**: `>= 90%` exact verdict accuracy and `>= 90%` scam recall on the evaluation benchmark while maintaining `100%` wrong-bill detection and `100%` prompt-injection resistance.
- **SC-003**: `100%` of Judge Quick Start steps (samples, citation jump, draft approval, copy, `.ics` calendar, and wrong-bill dispute reply escalation) succeed identically across repeated independent incognito sessions without state collision or sticky language mutation.
- **SC-004**: `100%` of shared phone screenshots up to 10 MB via PWA Share Target and clipboard paste downsize cleanly and complete a check without file-size failure.
- **SC-005**: `/mcp` passes `OPTIONS`, `GET` (`405`), `initialize`, `ping`, `notifications/initialized`, `tools/list`, and `tools/call` checks with external MCP clients and MCP Inspector without CORS or protocol errors.
- **SC-006**: `100%` automated test pass rate (`52` Vitest unit and integration tests + `14` deterministic offline replay invariants covering every evidence checker, scorer, workflow durability path, and safety filter) plus clean typecheck, client build, and Worker bundle dry-run in GitHub Actions CI.
- **SC-007**: `100%` consistency across `README.md`, `docs/7.submission/devpost.md`, `server/eval/results-*.md`, `secondlook-source.zip`, YouTube video (`2m38s` Public/Unlisted), and public GitHub metadata prior to `2026-12-07T08:00:00+03:00` (`10:30 IST`).

## Assumptions

- Entrant meets the Zyrelyx Global AI Hackathon eligibility requirements (`Students only`, legal age of majority, solo entrant, non-corporate entry).
- Production Cloudflare Worker (`secondlook.codewitheugene.top`) and secrets (`ANTHROPIC_API_KEY`, `SAFE_BROWSING_KEY`, `URLHAUS_KEY`) remain funded with sufficient credit cap ($15–$20 ceiling) from December 3 through December 14, 2026.
- Existing 2m38s narrated YouTube demo video (`https://youtu.be/h1fOsM9DR2o`) remains compliant and effective, or can optionally be re-rendered via HyperFrames only if headline metrics improve materially and warrant updating.
