# Build tasks with acceptance criteria

Each task is done only when its check passes. Priority follows [../4.solution/01-product.md](../4.solution/01-product.md). M is must, S is should, C is could.

## Shared

| # | Task | Priority | Done when |
|---|---|---|---|
| 1 | Zod schemas for DemandRecord, Evidence, Verdict, ActionDraft, Case | M | Client and server both import them and typecheck passes |
| 2 | Redaction helper masking long digit runs, card-like numbers and ID-like numbers | M | Unit tests on 10 samples pass |

## Evidence tools (server)

| # | Task | Priority | Done when |
|---|---|---|---|
| 3 | Link unshortener (HEAD requests, 5 hops, 3s timeout, no rendering) | M | Test on recorded redirects returns the final URL or "unavailable" |
| 4 | RDAP domain age | M | Returns creation date for a known domain, and "unavailable" on timeout |
| 5 | URLhaus lookup | M | Known listed URL returns a hit in a recorded test |
| 6 | Safe Browsing lookup | M | Google's documented test URL returns a hit |
| 7 | crt.sh first-seen date, cached | S | Returns earliest certificate date or "unavailable" within 3s |
| 8 | Pattern checker in 8 languages | M | Each pattern has a positive and negative test |
| 9 | Lookalike name detector (edit distance against pack names and domains) | M | "kra-refunds-ke.com" flagged against KRA, "kra.go.ke" not flagged |
| 10 | Bill math checker (line item sum, meter readings times tariff, duplicates) | M | Finds every planted error in the test bills with the right difference |
| 11 | Official-match checker against authority packs | M | Genuine sample matches, fake payee does not |
| 12 | Authority packs for 8 countries, each entry with a source URL | M | Schema-validated in a test, no entry without a source |

## Agents and scoring

| # | Task | Priority | Done when |
|---|---|---|---|
| 13 | Reader agent (no tools, vision, schema output, one repair retry) | M | Extracts the record from 5 samples including a photo |
| 14 | Verdict scorer (deterministic weights) | M | Tests for all four labels and confidence bounds |
| 15 | Sceptic agent with one optional extra check | M | Produces a counter-argument citing real ids on 3 samples |
| 16 | Explainer in the user's language with evidence ids | M | Output in Swahili, Hindi and Portuguese on samples |
| 17 | Citation checker with retry and template fallback | M | Test where unknown ids are rejected and fallback is used |
| 18 | Action planner with allow-list and pack-only targets | M | Test where a scammer URL in model output is stripped |
| 19 | Approval gate | M | Test that every action type is refused without approval |
| 20 | .ics calendar file generator | M | File imports into a calendar app |

## Workflow, storage and API

| # | Task | Priority | Done when |
|---|---|---|---|
| 21 | Case Workflow with idempotent steps | M | Killing and restarting mid-case resumes without duplicate steps |
| 22 | D1 tables for cases, evidence, steps, actions, approvals, spend | M | Migrations run in production |
| 23 | Step logging with tokens, cost and time | M | Case page shows per-step cost and time |
| 24 | Follow-up via sleep and waitForEvent, plus a labelled demo fast-forward | M | A pasted reply wakes the case and produces a new draft |
| 25 | Provider fallback | M | Forcing the primary to fail still completes a case |
| 26 | Turnstile, per-IP rate limit, daily spend cap | M | Exceeding limits returns a clear message, not an error page |
| 27 | Upload limits and 7-day and 30-day cleanup | M | Cleanup query covered by a test |
| 28 | Demo replay mode with visible badge | M | Works with model keys removed |
| 29 | MCP endpoint `check_demand` | S | Callable from an MCP client, returns verdict and evidence |
| 30 | Email-forward intake | C | A forwarded email creates a case |

## Client

| # | Task | Priority | Done when |
|---|---|---|---|
| 31 | Input screen (paste, upload, language, country, three samples) | M | Works on a 360px wide screen with keyboard only |
| 32 | Case screen (live trace, verdict, evidence, explanation, approvals, cost and time) | M | All three demo scenarios display correctly on the live URL |
| 33 | Follow-up timeline view | M | Shows scheduled and completed follow-ups |
| 34 | Accessibility pass | M | Native controls, labels, focus order, contrast checked |

## Proof

| # | Task | Priority | Done when |
|---|---|---|---|
| 35 | About 60 evaluation cases with dev and held-out splits | M | Each case has expected label and source note |
| 36 | `pnpm eval` live and `--replay` modes writing results.md | M | Results include commit hash and timestamp |
| 37 | CI running typecheck, lint, tests, replay eval | M | Green badge on the README |
| 38 | Playwright smoke test against the live URL | S | Runs one sample case end to end |
| 39 | README with judge quick start, diagram, eval table, limits, credits | M | A stranger can run it locally in replay mode in under 5 minutes |
