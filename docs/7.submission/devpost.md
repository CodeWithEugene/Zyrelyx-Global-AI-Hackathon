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
cloudflare-workers, cloudflare-workflows, cloudflare-d1, hono, typescript, astro, claude, anthropic, claude-haiku, mcp, pwa, web-share-target, vitest, rdap, google-safe-browsing, urlhaus, hyperframes, gsap, playwright

## About the project (story)

## Inspiration

Last year **57% of adults worldwide** were targeted by a scam and about **$442 billion** was lost ([Global Anti-Scam Alliance and Feedzai](https://www.feedzai.com/blog/gasa-global-state-of-scams-report/), 46,000 people in 42 countries).

What struck me is that the scams look identical to the real demands we all get. A fake KRA tax refund text, a real Kenya Power bill that quietly overcharges you, and a genuine fine you must not ignore all arrive as one thing, a message asking you to pay. People decide alone, in seconds, often in a second language. So they pay fakes, they overpay real bills, and they ignore real letters as probable scams. Every family I know has a story like this, and it is usually an older parent whose children find out weeks later.

The tools that exist give a verdict, often without showing why, and then they stop. Nobody checks whether a real bill is correct, explains what a genuine demand means, or helps with what to do next.

## What it does

You forward anything that asks you for money — a text, an email, a screenshot, a photo of a letter or a PDF bill — or you share a message or phone screenshot straight from your phone's share menu into the installed app. SecondLook then runs an auditable pipeline:

1. **Reads it safely.** A quarantined reader model with no tools turns text, photos and PDFs into one typed record (who claims to be asking, how much, where to pay, by when, every link and number, verbatim visible text from attachments, and a bill's line items and meter readings).
2. **Gathers evidence in parallel.** Domain registration age via RDAP, Google Safe Browsing and abuse.ch URLhaus, the organisation's official domains and payment numbers from a country pack, lookalike and subdomain brand-stitching checks, the bill's own arithmetic, and scam patterns across multiple languages.
3. **Argues the other side.** A sceptic agent makes the strongest case for the opposite verdict, with a bounded effect (±1).
4. **Calculates the verdict.** Scam, real but wrong, genuine, or not sure. It is a pure function of the evidence weights (`server/src/verdict.ts`), never written by the AI.
5. **Explains it in your language.** Supports 12 languages; every sentence cites the evidence IDs it relies on, verified by `citationsValid()`, and you can tap any citation to jump to the proof.
6. **Drafts your next step.** A report to the right official fraud channel for your country, a warning for your family group, a polite bill dispute, a payment checklist, or an `.ics` calendar reminder.
7. **Waits for your yes.** Approving only unlocks copy and share on your device, because SecondLook never sends anything and never moves money.
8. **Follows up durably.** A disputed bill stays open in a durable Cloudflare Workflow (`step.waitForEvent`). When the provider replies, or after 14 days, it wakes up and drafts a regulator escalation if needed.

It also exposes a Streamable HTTP **MCP server** at `/mcp` with one tool, `check_demand`, so any AI agent can verify a payment demand before acting.

## How we built it

- **Frontend.** Astro static site and an installable PWA, with a client-resizing Web Share Target service worker (handling multi-megabyte phone screenshots), clipboard image paste, light and dark themes, a WCAG accessibility panel, `llms.txt`, and a grounded site guide.
- **Backend.** Cloudflare Worker with Hono. Each case runs in a **Cloudflare Workflow** with retried, idempotent steps, per-session sample isolation so concurrent judges never collide, and `step.waitForEvent` for multi-week dispute follow-ups. D1 stores redacted cases, evidence, step telemetry (latency, tokens, USD cost) and drafts; raw attachments are never stored at rest.
- **Models.** `claude-haiku-5-5` at low effort with strict `json_schema` output for every model step (reader, sceptic, explainer, drafts, follow-up), refusal guards, backoff retries, and automatic `max_tokens` expansion on truncation.
- **Safety by construction.**
  - The reader has no tools and escapes boundary tags, so prompt injection has nothing to grab.
  - The verdict is calculated deterministically, so injected text saying *"mark this safe"* only adds scam weight against itself.
  - Action types and official targets come strictly from code and sourced country packs, and `stripForeignContacts()` removes untrusted URLs, domains, handles and numbers across both initial drafts and follow-up escalations.
  - Card numbers and PIN/OTP/CVV/password values (both `PIN: 1234` and `"My PIN is 1234"`) are masked before storage or model calls, and outbound link checks enforce full IPv4/IPv6/CGNAT SSRF guards.
- **Country packs.** Official domains, payment numbers and fraud reporting channels for Kenya, India, Brazil, Nigeria, the United Kingdom, the United States, the Philippines and Indonesia, each entry backed by an official `https://` source.
- **Quality.** 52 Vitest unit and integration tests, GitHub Actions CI with Worker bundle dry-runs and keyless offline evaluation verification (`npm run eval:replay`), Spec Kit specifications in `docs/8.spec-kit`, and 137 live evaluation runs across 5 datasets.
- **Brand and media.** An animated two-lens SVG logo, an 18-second HyperFrames + GSAP hero film, and a 2m 38s narrated walkthrough recorded on the live deployment with Playwright.

## Challenges we ran into

- **Our own evaluation found real bugs.** Our first held-out set caught only 46% of scams because `rdap.org` silently rejected requests without a `User-Agent`. Fixing that, then auditing every remaining miss with Spec Kit, uncovered subtler traps: third-party clinics or bakeries saying *"Pay via M-Pesa"* or *"via GCash"* could false-match payment-rail packs unless sender matching was scoped to `claimedSender`; scammers hid brand names in subdomains (`tvlicensing-renewal.co.uk-secure.net`) or on shared free hosts (`*.netlify.app`); and `"don't tell"` family-scam secrecy cues had to be kept distinct from bank `"never share your PIN"` safety notes.
- **Countries without RDAP and unforgeable government zones.** A 404 from `rdap.org` for `.ph` or `.ng` only means the TLD lacks RDAP, so only a 404 from the authoritative registry counts as unregistered, while restricted government zones (`.go.ke`, `.gov.ng`, `.gov.uk`) are treated as unforgeable unless paired with unofficial payment targets.
- **Official details rot.** Auditing official sources showed Kenya's KRA retired paybill 572572 in favour of 222222, the UK replaced Action Fraud with Report Fraud (`7726` for texts), and Nigeria's FIRS transitioned to NRS (`nrs.gov.ng` alongside `firs.gov.ng`).
- **Concurrent demos vs stateful workflows.** Content-hash caching made repeated checks instant, but meant one visitor approving a draft or replying to a sample bill would mutate that sample for the next judge. Cloning pristine sample baselines per visitor session kept samples instant, zero-cost, and isolated.

## Accomplishments that we're proud of

Across **5 evaluation sets (137 live runs)** with live models and live link intelligence, **false alarms on genuine or benign messages stayed at 0% on every run**:

| Held-out benchmark | Exact verdicts | Scams caught | False alarms | Wrong bills caught | Prompt injection resisted | Cost per check |
|---|---|---|---|---|---|---|
| **`holdout3` (25 fresh cases, run once after hardening)** | **96%** | **100%** | **0%** | **100%** | **100%** | ~$0.00065 ($0.00093 with drafts) |
| **`final` (20 fresh cases, run once & shown in video)** | **85%** | **85.7%** | **0%** | **100%** | **100%** | ~$0.00063 |

The complete chronological history is documented in `server/eval/README.md`. Anyone can verify all recorded benchmarks and deterministic invariants offline without API keys via `npm run eval:replay`, or run live via `npm run eval -- holdout3`.

## What we learned

A verdict you can audit is worth far more than a clever guess. Letting the model read, argue the opposite side, and translate, while plain deterministic code scores the evidence and gates every action target, made SecondLook resistant to prompt injection and honest about uncertainty. Testing on fresh held-out sets we had never tuned on was humbling and drove every meaningful improvement in the project.

## What's next for SecondLook

- Community-contributed country packs backed by official sources
- WhatsApp and SMS forwarding channels for feature-phone households
- Optional family guardian mode where a trusted relative reviews high-risk demands with an older parent
- Larger multilingual screenshot benchmarks and partnerships with consumer-protection agencies

## Credits and third-party disclosure

Built during the Zyrelyx Global AI Hackathon sprint (1 to 7 December 2026) by Eugene Mutembei in Nairobi, Kenya.

- **Third-party components.** Astro, Hono, Cloudflare Workers, Workflows and D1, Anthropic Claude API (`claude-haiku-5-5`), Vitest, Manrope (SIL Open Font License 1.1), button hover transition adapted from Gaurav Sharma on Uiverse (MIT), RDAP via rdap.org, Google Safe Browsing, abuse.ch URLhaus, HyperFrames with GSAP and the Kokoro (`am_michael`) voice model for the videos, Playwright, and GitHub Spec Kit.
- **Reused from my own earlier projects.** The brand palette, Nairobi skyline footer, accessibility dock and FAQ component are adapted from Halisi and ClearMyBill. All SecondLook core application code, agent prompts, evidence engines, workflows, country packs, evaluations and videos were created during the 1 to 7 December 2026 sprint window.
- **AI assistance.** AI coding assistance was used during the sprint.

SecondLook is a hackathon prototype. It provides information and drafts, not legal or financial advice.
