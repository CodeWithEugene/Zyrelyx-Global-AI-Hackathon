# Implementation Plan: SecondLook Hackathon Winning Convergence

**Branch**: `001-hackathon-win-convergence` | **Date**: 2026-12-03 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-hackathon-win-convergence/spec.md`

## Summary

Harden, polish, and converge SecondLook ahead of the Monday, 2026-12-07 08:00 EAT (`10:30 IST`) Zyrelyx Global AI Hackathon deadline so every judging surface—public repository (`35%` Engineering), live consumer & agentic deployment (`25%` Originality + `25%` Utility), and demo walkthrough (`15%` Execution)—operates with zero false alarms, visitor-isolated sample demos, real screenshot Share Target support, full Streamable HTTP MCP compatibility, complete safety unit tests, and 100% consistent evaluation artifacts.

## Technical Context

**Language/Version**: TypeScript 5.x on Node.js >= 22 / Cloudflare Workers runtime (`compatibility_date: 2026-03-01`)

**Primary Dependencies**: Hono (`server/`), Astro 5 static PWA (`client/`), Anthropic Messages API (`claude-haiku-5-5` with `json_schema`), Cloudflare Workflows + D1

**Storage**: Cloudflare D1 SQLite (`cases`, `evidence`, `steps`, `actions`, `daily_usage`); zero object storage for user uploads (ephemeral in-flight base64 `< 900 KB`)

**Testing**: Vitest 5 (`server/test/`), labelled evaluation suite (`server/eval/`), Wrangler dry-run check

**Target Platform**: Cloudflare Workers + Static Assets (`https://secondlook.codewitheugene.top`), mobile/desktop browsers, installable Android/iOS/desktop PWA, and HTTP MCP hosts

**Project Type**: Full-stack web application + PWA + stateless HTTP MCP server (`client/` + `server/` npm workspaces)

**Performance Goals**: Median live check `< 10s`, cached/forked sample load `< 300ms`, LLM cost `~$0.0006–$0.0010` per check, `0%` false alarms on genuine messages

**Constraints**: Workflow step payload `< 1 MiB`; zero external dependencies added unless strictly necessary (`ponytail`); submission freeze before `2026-12-07T08:00:00+03:00`

**Scale/Scope**: 8 country authority packs (`KE`, `IN`, `BR`, `NG`, `GB`, `US`, `PH`, `ID`), 12 UI explanation languages, 112+ labelled evaluation cases, ~1,800 LOC across `server/` and `client/`

## Constitution Check

*GATE: Passed pre-research and re-verified post-Phase 1 design.*

- **Gate I (Deterministic Verdict & Quarantined Reader)**: PASS — `verdict.ts` remains pure deterministic math; `DemandRecord.extractedText` stays inside the tool-less `read()` JSON schema.
- **Gate II (Evidence Ledger & Citation Integrity)**: PASS — `citationsValid()` enforced with language-aware fallback and deadline handling; `findOrg()` scoping protects the `0%` false-alarm invariant.
- **Gate III (Safe-by-Construction Actions & Privacy)**: PASS — `stripForeignContacts()` extended to follow-ups and all TLDs/shortcodes; `redact()` fixed to mask `"PIN is 1234"` secrets without corrupting non-card reference numbers.
- **Gate IV (Visitor Isolation & Async Judging Resilience)**: PASS — Per-session sample fork/cloning prevents Judge #1 from mutating Judge #2's sample state; SW Share Target downsizes Android screenshots; `/mcp` adds CORS, `405`, and `ping`.
- **Gate V (Measured Honesty & Sprint Disclosure)**: PASS — `eval/run.ts` header bug fixed; unit tests match `README.md` claims; disclosures synchronized across `README.md` and `docs/7.submission/devpost.md`.

## Project Structure

### Documentation (this feature)

```text
specs/001-hackathon-win-convergence/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── checklists/
│   └── requirements.md
├── contracts/
│   └── http-and-mcp.md
└── tasks.md
```

### Source Code (repository root)

```text
server/
├── data/
│   └── authority.json
├── eval/
│   ├── README.md
│   ├── run.ts
│   ├── cases.json
│   ├── holdout.json
│   ├── holdout2.json
│   ├── final.json
│   └── results-*.{json,md}
├── migrations/
│   └── 0001_init.sql
├── src/
│   ├── agents.ts
│   ├── env.ts
│   ├── index.ts
│   ├── llm.ts
│   ├── schema.ts
│   ├── store.ts
│   ├── verdict.ts
│   ├── workflow.ts
│   └── evidence/
│       ├── links.ts
│       ├── math.ts
│       ├── official.ts
│       └── patterns.ts
└── test/
    └── evidence.test.ts

client/
├── public/
│   ├── _headers
│   ├── manifest.webmanifest
│   └── sw.js
└── src/
    ├── components/
    ├── layouts/
    │   └── Base.astro
    ├── pages/
    │   ├── app.astro
    │   ├── developers.astro
    │   ├── how-it-works.astro
    │   ├── index.astro
    │   └── privacy.astro
    ├── scripts/
    │   └── app.ts
    └── styles/
        └── global.css
```

**Structure Decision**: Preserve the clean two-workspace layout (`client/` + `server/`) with zero new packages or architectural layers (`ponytail` discipline).

## Complexity Tracking

No constitution violations; zero extra complexity introduced.
