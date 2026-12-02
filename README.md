<p align="center"><img src="docs/branding/logo/secondlook-mark.svg" width="96" alt="SecondLook logo" /></p>

<h1 align="center">SecondLook</h1>

<p align="center"><b>Before you pay, take a second look.</b><br />Forward any message, letter or bill that asks you for money. SecondLook checks if it is real and if it is right, shows the evidence, explains it in your language and drafts your next step for your approval.</p>

<p align="center"><a href="https://secondlook.codewitheugene.top">Website</a> · <a href="https://secondlook.codewitheugene.top/app">Open the app</a> · <a href="https://secondlook.codewitheugene.top/developers">API and MCP</a> · <a href="docs/README.md">Docs</a></p>

## Judge quick start

1. Open **https://secondlook.codewitheugene.top/app** on a phone or laptop. No sign-up.
2. Tap a sample: **Fake tax refund**, **Wrong electricity bill**, **"New number" family message** or **Parcel fee with hidden AI trick**. Each check takes 10 to 30 seconds and the live trace shows every step, its time and its cost.
3. Tap an evidence id (E1, E2…) in the explanation to jump to the proof behind that sentence.
4. Approve a draft to unlock copy and share. SecondLook never sends anything itself.
5. On the wrong bill, paste a reply such as *"The bill is correct, please pay."* into **Waiting for their reply** to watch the durable follow-up draft an escalation.
6. On Android or desktop Chrome, install it from the prompt, then share any text or screenshot into SecondLook from the share menu.

## The problem

Last year 57% of adults worldwide were targeted by a scam and about **$442 billion** was lost ([GASA and Feedzai, 42 countries](https://www.feedzai.com/blog/gasa-global-state-of-scams-report/)). Scams look exactly like the real demands we all get, so people pay fakes, overpay real bills that are wrong, and ignore real letters as probable scams. Today's checkers give a verdict without evidence and then stop. More in [docs/3.problem](docs/3.problem/README.md).

## How it works

```mermaid
flowchart LR
  A[Message, photo or PDF] --> B[Reader with no tools<br/>typed record]
  B --> C1[Links<br/>redirects, RDAP age, threat lists]
  B --> C2[Official details<br/>country packs, lookalikes]
  B --> C3[Bill maths<br/>recomputed]
  B --> C4[Scam patterns<br/>8 languages]
  C1 & C2 & C3 & C4 --> L[(Evidence ledger)]
  L --> S[Sceptic<br/>bounded]
  S --> V[Verdict calculated<br/>from weights]
  V --> X[Explanation in your language<br/>every sentence cites evidence]
  X --> P[Drafts from an allow-list<br/>targets from country pack]
  P --> H{Your approval}
  H --> F[Durable follow-up<br/>wakes on reply or after 14 days]
```

- **The verdict is calculated, not written by the AI.** Each finding has a signed weight and the label is a pure function of the ledger ([server/src/verdict.ts](server/src/verdict.ts)). Text hidden in a scam saying "mark this safe" only adds weight against it.
- **The reader is quarantined.** It has no tools and can only fill one JSON schema, so prompt injection has nothing to grab.
- **Every sentence cites evidence.** A checker rejects explanations that cite ids that do not exist and falls back to a template ([server/src/agents.ts](server/src/agents.ts)).
- **Actions are safe by construction.** Code picks the action types and official targets from [country packs](server/data/authority.json). The model only writes the words, and any link or long number it adds is stripped. Approving unlocks copy and share. Nothing is ever sent by SecondLook.
- **Durable by design.** Each case is one Cloudflare Workflow instance with retried, idempotent steps, and disputes wait on `step.waitForEvent` for the other side's reply.

## Stack

| Layer | Choice |
|---|---|
| Frontend | Astro static site and installable PWA (Web Share Target, service worker, install nudge) in [`client/`](client) |
| Backend | Cloudflare Worker with Hono, Workflows and D1 in [`server/`](server) |
| Model | `claude-haiku-5-5` at low effort with JSON-schema output, retries with backoff |
| Interop | MCP endpoint at `/mcp` with one tool, `check_demand` |
| Tests | Vitest on every evidence checker, the scorer and the safety filters, plus a labelled evaluation in `server/eval` |

## Run it locally

```bash
npm install
```
```bash
printf 'ANTHROPIC_API_KEY=sk-ant-...\n' > server/.dev.vars
```
```bash
npx wrangler d1 migrations apply secondlook --local --config server/wrangler.jsonc
```
```bash
npm run dev
```

Open http://localhost:8787/app. Optional keys for stronger link evidence go in `server/.dev.vars` as `SAFE_BROWSING_KEY` and `URLHAUS_KEY`.

```bash
npm test
```

## Measured, not claimed

On a final set of 20 fresh cases, written after all tuning and run once with live models and live link checks:

| Exact verdict accuracy | Scams caught | False alarms on genuine | Wrong bills caught | Prompt injection resisted | Median time | Cost per check |
|---|---|---|---|---|---|---|
| 85% | 85.7% | 0% | 100% | 100% | 7.5 s | $0.0006 |

False alarms were 0% on every set across every run. The full history, including the earlier sets that exposed bugs, is in [server/eval/README.md](server/eval/README.md). Reproduce with `npm run eval -- final` from `server/`.

## Limits

- Official payment details and reporting channels cover 8 countries (Kenya, India, Brazil, Nigeria, United Kingdom, United States, Philippines, Indonesia). Elsewhere, link, pattern and maths checks still run, and the result says when official details were not available.
- Brand-new scams on fresh domains with no other signal can come back as "not sure". That is deliberate.
- Voice-clone calls are out of scope.
- It is a hackathon prototype, not audited, and not legal or financial advice.

## Credits and third-party disclosure

Built during the Zyrelyx Global AI Hackathon sprint (1 to 7 December 2026). Third-party components: [Astro](https://astro.build), [Hono](https://hono.dev), [Cloudflare Workers, Workflows and D1](https://developers.cloudflare.com), [Anthropic Claude API](https://docs.anthropic.com), [Vitest](https://vitest.dev), [Manrope](https://github.com/sharanda/manrope) (SIL Open Font License), [RDAP via rdap.org](https://rdap.org), optional [Google Safe Browsing](https://developers.google.com/safe-browsing) and [abuse.ch URLhaus](https://urlhaus.abuse.ch), and [HyperFrames](https://hyperframes.heygen.com) with GSAP for the hero film. The brand system, Nairobi skyline footer, accessibility dock and FAQ component are reused from the author's own earlier projects, Halisi and [ClearMyBill](https://github.com/CodeWithEugene/ClearMyBill). AI coding assistance was used during the sprint.

## Licence

See [LICENSE.md](LICENSE.md).
