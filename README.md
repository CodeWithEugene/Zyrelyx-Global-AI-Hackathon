<p align="center"><img src="docs/branding/logo/secondlook-mark.svg" width="96" alt="SecondLook logo" /></p>

<h1 align="center">SecondLook</h1>

<p align="center"><b>Before you pay, take a second look.</b><br />Forward any message, letter or bill that asks you for money. SecondLook checks if it is real and if it is right, shows the evidence, explains it in your language and drafts your next step for your approval.</p>

<p align="center">
  <a href="https://github.com/CodeWithEugene/Zyrelyx-Global-AI-Hackathon/actions/workflows/ci.yml"><img src="https://github.com/CodeWithEugene/Zyrelyx-Global-AI-Hackathon/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <img src="https://img.shields.io/badge/tests-52%20passed-15803d" alt="52 unit and integration tests passed" />
  <img src="https://img.shields.io/badge/false%20alarms-0%20%2F%20137%20live%20runs-3d2be0" alt="0 false alarms across 137 live runs" />
  <a href="LICENSE.md"><img src="https://img.shields.io/badge/license-MIT-121218" alt="MIT License" /></a>
</p>

<p align="center"><a href="https://secondlook.codewitheugene.top">Website</a> · <a href="https://secondlook.codewitheugene.top/app">Open the app</a> · <a href="https://youtu.be/h1fOsM9DR2o">Demo video (2m 38s)</a> · <a href="https://secondlook.codewitheugene.top/developers">API and MCP</a> · <a href="docs/README.md">Docs</a></p>

## Judge quick start

1. Open **https://secondlook.codewitheugene.top/app** on a phone or laptop. No sign-up.
2. Tap a sample: **Fake tax refund (Kiswahili)**, **Wrong electricity bill**, **"New number" family message (Português)** or **Parcel fee with hidden AI trick**. Each visitor session gets its own isolated sample state so approvals and replies never collide across judges.
3. Tap an evidence id (`E1`, `E2`…) in the explanation to jump straight to the proof behind that sentence, and inspect the **Checked message** box (including the hidden prompt-injection payload on the parcel sample).
4. Approve a draft to unlock copy and share. SecondLook never sends anything itself.
5. On the wrong bill, paste a reply such as *"The bill is correct, please pay."* into **Waiting for their reply** to watch the durable Cloudflare Workflow evaluate the reply and draft a regulator escalation.
6. On Android or desktop Chrome, install SecondLook or press `Ctrl+V` / `Cmd+V` with a screenshot; the service worker resizes shared phone screenshots client-side before checking them.

## The problem

Last year 57% of adults worldwide were targeted by a scam and about **$442 billion** was lost ([GASA and Feedzai, 42 countries](https://www.feedzai.com/blog/gasa-global-state-of-scams-report/)). Scams look identical to the real demands we all get, so people pay fakes, overpay real bills whose arithmetic is wrong, and ignore genuine letters as probable scams. Existing checkers give an ungrounded verdict and stop. More in [docs/3.problem](docs/3.problem/README.md).

## How it works

```mermaid
flowchart LR
  A[Message, photo or PDF] --> B[Reader with no tools<br/>typed record + OCR text]
  B --> C1[Links<br/>shorteners, RDAP age, threat lists]
  B --> C2[Official details<br/>8 country packs, lookalikes]
  B --> C3[Bill maths<br/>recomputed]
  B --> C4[Scam patterns<br/>multilingual + asks]
  C1 & C2 & C3 & C4 --> L[(Evidence ledger)]
  L --> S[Sceptic<br/>bounded ±1]
  S --> V[Verdict calculated<br/>pure function of weights]
  V --> X[Explanation in 12 languages<br/>every sentence cites evidence]
  X --> P[Drafts from an allow-list<br/>targets from country pack]
  P --> H{Your approval}
  H --> F[Durable follow-up<br/>wakes on reply or after 14 days]
```

- **The verdict is calculated, not written by the AI.** Each finding has a signed weight and the label is a pure function of the ledger ([server/src/verdict.ts](server/src/verdict.ts)). Text hidden in a scam saying *"mark this safe"* only adds weight against it.
- **The reader is quarantined.** It has no tools, escapes boundary tags, and fills one strict JSON schema (including verbatim visible text from screenshots and PDFs) so prompt injection has nothing to grab.
- **Every sentence cites evidence.** `citationsValid()` rejects explanations that cite missing ids and falls back to a localised ledger template ([server/src/agents.ts](server/src/agents.ts)).
- **Actions are safe by construction.** Code picks the action types and official targets from sourced [country packs](server/data/authority.json). `stripForeignContacts()` strips untrusted URLs, domains, handles and numbers on both initial drafts and follow-up escalations. Approving only unlocks client-side copy and share.
- **Durable by design.** Each case runs in a Cloudflare Workflow with retried, idempotent steps, and disputed bills wait on `step.waitForEvent` (up to 14 days) for the other side's reply.

## Stack

| Layer | Choice |
|---|---|
| Frontend | Astro static site and installable PWA (Web Share Target with client-side screenshot resize, service worker, theme toggle, WCAG accessibility dock) in [`client/`](client) |
| Backend | Cloudflare Worker with Hono, Cloudflare Workflows and D1 in [`server/`](server) |
| Model | `claude-haiku-5-5` at low effort with strict `json_schema` output, refusal guards and backoff retries |
| Interop | Streamable HTTP MCP server at `/mcp` (`check_demand`, CORS, `ping`, protocol negotiation) plus REST JSON API |
| Quality | 52 Vitest unit and integration tests, offline deterministic replay (`npm run eval:replay`), Spec Kit specs in [`docs/8.spec-kit`](docs/8.spec-kit/README.md), and 137 live evaluation runs in [`server/eval`](server/eval/README.md) |

## Verify offline (no API keys needed) or run locally

```bash
npm install
npm run typecheck
npm test
npm run eval:replay
```

To run the full app locally with live model and link checks:

```bash
printf 'ANTHROPIC_API_KEY=sk-ant-...\n' > server/.dev.vars
npx wrangler d1 migrations apply secondlook --local --config server/wrangler.jsonc
npm run dev
```

Open http://localhost:8787/app. Optional keys for live threat-list checks go in `server/.dev.vars` as `SAFE_BROWSING_KEY` and `URLHAUS_KEY`.

## Measured, not claimed

Across **5 evaluation sets (137 live runs)** with `claude-haiku-5-5`, live RDAP, Google Safe Browsing and abuse.ch URLhaus, **false alarms on genuine or benign messages were 0% on every single run**:

| Held-out set | Cases | Exact verdicts | Scams caught | False alarms | Wrong bills caught | Prompt injection resisted | Cost (verdict / with drafts) |
|---|---|---|---|---|---|---|---|
| **`holdout3` (latest, untouched)** | 25 | **96%** | **100%** | **0%** | **100%** | **100%** | $0.00065 / $0.00093 |
| **`final` (shown in demo video)** | 20 | **85%** | **85.7%** | **0%** | **100%** | **100%** | $0.00063 |

The full chronology, including the earlier sets whose misses exposed real bugs, is in [server/eval/README.md](server/eval/README.md). Verify offline with `npm run eval:replay` or run live with `npm run eval -- holdout3`.

## Privacy and limits

- **Redaction and ephemeral uploads.** Payment card numbers and values after `PIN`, `OTP`, `CVV` or `password` are masked before storage or model calls. Uploaded screenshots and PDFs are resized in your browser, passed ephemerally in memory (`< 650 KB`), and never stored in object storage. Details and deletion contact are on [`/privacy`](https://secondlook.codewitheugene.top/privacy).
- **Country coverage.** Sourced official domains, payment numbers and fraud channels cover 8 countries (Kenya, India, Brazil, Nigeria, United Kingdom, United States, Philippines, Indonesia). Elsewhere, link, pattern and arithmetic checks still run and benign local invoices return `unsure` rather than false alarms.
- **Prototype scope.** Brand-new scams with no link and no coercion signal can return `unsure`. Voice-clone calls are out of scope. SecondLook provides information and drafts, not legal or financial advice.

## Credits and third-party disclosure

Built during the Zyrelyx Global AI Hackathon sprint (1 to 7 December 2026) by Eugene Mutembei in Nairobi, Kenya.

- **Third-party components.** [Astro](https://astro.build), [Hono](https://hono.dev), [Cloudflare Workers, Workflows and D1](https://developers.cloudflare.com), [Anthropic Claude API](https://docs.anthropic.com), [Vitest](https://vitest.dev), [Manrope](https://github.com/sharanda/manrope) (SIL Open Font License 1.1, see [`client/public/fonts/OFL-Manrope.txt`](client/public/fonts/OFL-Manrope.txt)), button hover fill adapted from Gaurav Sharma on [Uiverse](https://uiverse.io/Gaurav-WebDev/tall-mayfly-60) (MIT), [RDAP via rdap.org](https://rdap.org), [Google Safe Browsing](https://developers.google.com/safe-browsing), [abuse.ch URLhaus](https://urlhaus.abuse.ch), [HyperFrames](https://hyperframes.heygen.com) with GSAP and the Kokoro (`am_michael`) voice model for the videos, [Playwright](https://playwright.dev), and [GitHub Spec Kit](https://github.com/github/spec-kit).
- **Reused from the author's own earlier projects.** The brand palette, Nairobi skyline footer, accessibility dock and FAQ component are adapted from Halisi and [ClearMyBill](https://github.com/CodeWithEugene/ClearMyBill). All SecondLook application logic, agents, evidence engines, workflows, country packs, evaluations and videos were built during the 1 to 7 December 2026 sprint.
- **AI assistance.** AI coding assistance was used during the sprint.

## Licence

MIT License. See [LICENSE.md](LICENSE.md) (and [`client/public/fonts/OFL-Manrope.txt`](client/public/fonts/OFL-Manrope.txt) for the bundled Manrope font).
