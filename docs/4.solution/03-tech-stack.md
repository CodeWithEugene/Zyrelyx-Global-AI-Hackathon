# Tech stack

> **Updated in the build.** The shipped stack is in [../6.build-plan](../6.build-plan/README.md). In short, Astro replaced Vite and React, `claude-haiku-5-5` at low effort runs every model step (no Sonnet, no second provider), Hono and Workflows and D1 run on Cloudflare Workers, R2 was not needed because uploads are never stored, and abuse control is a Workers rate limit plus a daily cap.

Chosen for a solo TypeScript and React developer, for a demo that must stay awake through judging (8 to 12 Dec), and for visible engineering depth. Reasons and alternatives are in [../2.research/01-ai-agent-tech-landscape-2026.md](../2.research/01-ai-agent-tech-landscape-2026.md).

| Layer | Choice | Why |
|---|---|---|
| Repo layout | Existing `client/` and `server/` folders, plus `shared/` for types and `eval/` for the evaluation set | Matches the repo already created |
| Language | TypeScript everywhere, strict mode | One language, shared types end to end |
| Frontend | Vite, React, plain CSS with native platform features (dialog, details, popover), served as static assets by the same Worker | Small, fast, no UI library needed. Follow modern-web-guidance for accessibility. |
| API | Cloudflare Worker with Hono | No cold sleep, cheap, global edge |
| Durable orchestration | Cloudflare Workflows (one workflow instance per case, `step.do` and `step.sleep` / `step.waitForEvent`) | Durable steps, retries, sleep until deadline, wake on reply, free tier is enough |
| Database | Cloudflare D1 (SQLite) with Drizzle | Cases, evidence, steps, costs, approvals. No expiry or pausing. |
| File storage | Cloudflare R2 | Uploaded images and PDFs, deleted after 7 days |
| Model access | Vercel AI SDK with the Anthropic provider, Google provider as fallback | Typed structured outputs and tool calls, provider swap in one line |
| Models | Haiku 5.5 for reader and sceptic, Sonnet 5.5 for explainer and action planner, Gemini Flash-Lite as fallback | Visible routing by job, low cost |
| Schemas | Zod, shared between client and server | One source of truth for `DemandRecord`, `Evidence`, `Verdict`, `ActionDraft` |
| Abuse control | Cloudflare Turnstile, per-IP rate limit, daily spend cap in D1 | Keeps the public demo alive and affordable |
| Observability | Every step written to D1 with timing, tokens and cost, shown live in the UI. Optional Langfuse export. | The trace is part of the product and the demo |
| Interop | Remote MCP server at `/mcp` exposing `check_demand` (current MCP spec, stateless handler) | Other agents can use it, which reads as infrastructure |
| Tests | Vitest for tools, scorer, citation checker and approval gate. Playwright smoke test against the deployed URL. | Proves behaviour, not implementation |
| Evaluation | `pnpm eval` runs the labelled set through the real pipeline and writes `eval/results.md` | Every published number is reproducible |
| CI | GitHub Actions running typecheck, lint, tests and eval on the fixed set (replay mode for models) | Visible production readiness |
| Hosting | Cloudflare Workers paid plan (5 dollars a month) | Removes CPU limits, stays on through judging |

## External evidence sources (verify keys and limits on day one)

| Source | Use | Access |
|---|---|---|
| RDAP (rdap.org bootstrap) | Domain registration date and registrar | Free, no key |
| abuse.ch URLhaus | Known malware and phishing URLs | Free Auth-Key required |
| Google Safe Browsing Lookup API v4 | Phishing and malware URL lists | Free API key, non-commercial |
| crt.sh | Certificate history, first-seen date of a domain | Free, can be slow, so cache and time out |
| Link unshortener | Follow redirects with HEAD requests, max 5 hops, no page rendering | Own code |
| Authority packs | Official domains, payment channels, fraud reporting portals, regulators per country | Curated JSON in the repo, each entry with its source URL |
| Pattern rules | Urgency words, OTP and gift card asks, lookalike names (edit distance against pack names) | Own code, multilingual keyword lists |

## Authority packs for the build

Countries chosen to span every region and payment system. Each entry must cite the official page it came from, checked on day one.

| Country | Example agencies and companies | Payment rails | Fraud reporting |
|---|---|---|---|
| Kenya | KRA, Kenya Power, NTSA, eCitizen | M-Pesa paybill and till numbers | Safaricom 333 SMS forwarding, police cybercrime contacts **[verify]** |
| India | Income Tax Department, electricity boards, India Post | UPI handles | National cybercrime portal and the 1930 helpline **[verify]** |
| Brazil | Receita Federal, Correios, gov.br | Pix keys | Official police and bank channels **[verify]** |
| Nigeria | FIRS, NCC, banks | Bank transfer, USSD | Official channels **[verify]** |
| United Kingdom | HMRC, Royal Mail, DVLA | Bank transfer | 7726 for scam texts and the national fraud reporting service **[verify]** |
| United States | IRS, USPS, utilities | Card, Zelle | reportfraud.ftc.gov **[verify]** |
| Philippines | BIR, e-wallet providers | GCash and Maya | Official channels **[verify]** |
| Indonesia | DJP, OJK | Bank transfer, e-wallets | OJK and official channels **[verify]** |

The pack format makes adding a country a data change, not a code change, which is the scalability story.

## Rough cost

| Item | Estimate |
|---|---|
| Model tokens per case | Under 2 US cents (Haiku for most steps, one Sonnet call) |
| Tokens for build, eval and judging week | 20 to 60 US dollars, capped in the provider console |
| Cloudflare Workers paid | 5 US dollars a month |
| Everything else | Free tiers |
