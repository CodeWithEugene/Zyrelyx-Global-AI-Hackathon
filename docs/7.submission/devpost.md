# Devpost submission

## Project name
SecondLook

## Elevator pitch (under 200 characters)
Forward any message, letter or bill that asks for money. SecondLook checks it with real evidence, explains it in your language and drafts your next step. Nothing is sent without your yes.

## Video
https://youtu.be/h1fOsM9DR2o

## Try it out
- https://secondlook.codewitheugene.top/app
- https://secondlook.codewitheugene.top/developers
- https://github.com/CodeWithEugene/Zyrelyx-Global-AI-Hackathon

## Built with
cloudflare-workers, cloudflare-workflows, cloudflare-d1, hono, typescript, astro, claude, anthropic, claude-haiku, mcp, pwa, web-share-target, vitest, rdap, google-safe-browsing, urlhaus, hyperframes, gsap, playwright, spec-kit

## About the project (story)

## Inspiration

Last year **57% of adults worldwide** were targeted by a scam and about **$442 billion** was lost ([GASA and Feedzai](https://www.feedzai.com/blog/gasa-global-state-of-scams-report/), 46,000 people in 42 countries).

Scams look identical to the real demands we all get. A fake KRA tax refund text, a real Kenya Power bill that quietly overcharges you, and a genuine fine you must not ignore all arrive as one thing, a message asking you to pay. People decide alone, in seconds, often in a second language. So they pay fakes, overpay real bills, and ignore real letters. Existing tools give a verdict, often without showing why, and then stop.

## What it does

Forward anything that asks you for money (a text, email, screenshot, photo of a letter or PDF bill), or share it straight from your phone's share menu into the installed app.

1. **Reads it safely.** A quarantined reader model with no tools fills one typed record: sender, amount, where to pay, deadline, links, numbers, verbatim text from attachments, and bill line items and meter readings.
2. **Gathers evidence in parallel.** RDAP domain age, Google Safe Browsing, abuse.ch URLhaus, official domains and payment numbers from 8 sourced country packs, lookalike and subdomain brand stitching, the bill's own arithmetic, and multilingual scam patterns.
3. **Argues the other side.** A sceptic agent makes the case for the opposite verdict, with a bounded effect (±1).
4. **Calculates the verdict.** Scam, real but wrong, genuine, or not sure, as a pure function of evidence weights (`server/src/verdict.ts`), never written by the AI.
5. **Explains it in 12 languages.** Every sentence cites evidence IDs, verified by `citationsValid()`. Tap a citation to see the proof.
6. **Drafts your next step.** A report to your country's official fraud channel, a family warning, a bill dispute, a payment checklist or an `.ics` reminder.
7. **Waits for your yes.** Approving only unlocks copy and share. SecondLook never sends anything or moves money.
8. **Follows up durably.** A disputed bill waits in a Cloudflare Workflow (`step.waitForEvent`). When the provider replies, or after 14 days, it drafts a regulator escalation.

A Streamable HTTP **MCP server** at `/mcp` exposes `check_demand`, so any AI agent can verify a payment demand before acting.

## How we built it

- **Frontend.** Astro static site and installable PWA with a Web Share Target that resizes phone screenshots client side, clipboard image paste, light and dark themes and a WCAG accessibility panel.
- **Backend.** Cloudflare Worker with Hono, one Cloudflare Workflow per case with retried idempotent steps, per-session sample isolation so concurrent judges never collide, and D1 for redacted cases, evidence, step telemetry (latency, tokens, cost) and drafts. Attachments are never stored.
- **Models.** `claude-haiku-5-5` at low effort with strict `json_schema` output for every step, refusal guards, backoff retries and `max_tokens` expansion on truncation.
- **Safety by construction.** The reader has no tools and escapes boundary tags. Injected "mark this safe" text only adds scam weight. Action targets come from sourced country packs, and `stripForeignContacts()` removes untrusted links, handles and numbers from every draft. Cards and PIN/OTP values are masked before storage or model calls, and link checks enforce IPv4/IPv6 SSRF guards.
- **Quality.** 52 Vitest unit and integration tests, GitHub Actions CI with Worker dry runs and keyless offline eval verification (`npm run eval:replay`), GitHub Spec Kit specs in `docs/8.spec-kit`, and 137 live evaluation runs across 5 sets.

## Challenges we ran into

- **Our own evaluation found real bugs.** The first held-out set caught only 46% of scams because `rdap.org` silently rejected requests without a `User-Agent`. Auditing later misses showed that clinics or bakeries saying "Pay via M-Pesa" or "via GCash" could false-match payment-rail packs unless matching is scoped to the claimed sender, that scammers hide brands in subdomains (`tvlicensing-renewal.co.uk-secure.net`) or free hosts (`*.netlify.app`), and that "don't tell mom" secrecy cues must stay distinct from "never share your PIN" safety notes.
- **Countries without RDAP.** A 404 from `rdap.org` for `.ph` or `.ng` only means no RDAP service, so only the real registry's 404 counts. Government-only zones (`.go.ke`, `.gov.ng`) are trusted unless paired with unofficial payment targets.
- **Official details rot.** KRA retired paybill 572572 for 222222, the UK replaced Action Fraud with Report Fraud, and Nigeria's FIRS became NRS.
- **Concurrent demos vs stateful workflows.** Cached samples meant one visitor's approval or reply would change the sample for the next judge. Cloning pristine baselines per visitor session kept samples instant, free and isolated.

## Accomplishments that we're proud of

Across **5 evaluation sets (137 live runs)** with live models and live link checks, **false alarms on genuine or benign messages stayed at 0% on every run**.

| Held-out set (run once) | Exact | Scams caught | False alarms | Wrong bills | Injection resisted | Cost per check |
|---|---|---|---|---|---|---|
| **`holdout3`, 25 fresh cases after hardening** | **96%** | **100%** | **0%** | **100%** | **100%** | $0.00065 ($0.00093 with drafts) |
| **`final`, 20 fresh cases shown in the video** | **85%** | **85.7%** | **0%** | **100%** | **100%** | $0.00063 |

The full history is in `server/eval/README.md`. Verify offline with `npm run eval:replay` or live with `npm run eval -- holdout3`.

## What we learned

A verdict you can audit beats a clever guess. Letting the model read, argue and translate while plain code scores the evidence and picks every action target made SecondLook resistant to prompt injection and honest about uncertainty. Testing on fresh held-out sets drove every real improvement.

## What's next for SecondLook

- Community-contributed country packs with official sources
- WhatsApp and SMS channels for feature-phone households
- A family guardian mode for older parents
- Larger multilingual screenshot benchmarks and consumer-protection partnerships

## Credits and third-party disclosure

Built during the Zyrelyx Global AI Hackathon sprint (1 to 7 December 2026) by Eugene Mutembei in Nairobi, Kenya.

- **Third-party components.** Astro, Hono, Cloudflare Workers, Workflows and D1, Anthropic Claude API (`claude-haiku-5-5`), Vitest, Manrope (SIL OFL 1.1), a Uiverse button hover by Gaurav Sharma (MIT), RDAP via rdap.org, Google Safe Browsing, abuse.ch URLhaus, HyperFrames with GSAP and the Kokoro voice model for the videos, Playwright, and GitHub Spec Kit.
- **Reused from my earlier projects.** The brand palette, Nairobi skyline footer, accessibility dock and FAQ component come from Halisi and ClearMyBill. All SecondLook application code, prompts, evidence engines, workflows, country packs, evaluations and videos were built during the sprint.
- **AI assistance.** AI coding assistance was used during the sprint.

SecondLook is a prototype. It gives information and drafts, not legal or financial advice.
