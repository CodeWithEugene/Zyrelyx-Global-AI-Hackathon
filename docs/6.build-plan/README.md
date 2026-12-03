# Build plan

The plan for turning [../4.solution](../4.solution) into a live product at **https://secondlook.codewitheugene.top**. Decisions here override earlier docs where they differ.

## Decisions

| Area | Decision | Why |
|---|---|---|
| Form | One installable website (PWA). Marketing pages at `/`, the app at `/app`. | Works on every phone and laptop with no app store |
| Install nudge | The app opens with an install card. Android and desktop get a one-tap "Install SecondLook" button (`beforeinstallprompt`). iPhone gets two-step instructions (Share, then Add to Home Screen). Dismissal is remembered. | The user asked for a nudge on open |
| Share into the app | Web Share Target in the manifest, so an installed SecondLook appears in the phone's share sheet for text, links, images and PDFs | Forward a suspicious message in one tap |
| Brand colours | The shared family palette from Halisi and ClearMyBill. Indigo `#3D2BE0`, Lime `#C8F23A`, Ink `#121218`, Paper `#FFFFFF`, same neutrals and status colours, flat fills, one lime moment per view | The user asked to reuse those colours |
| Type | Manrope (OFL, copied from Halisi), tabular figures for amounts, JetBrains Mono only for evidence ids and raw values | Same family feel |
| Shape | Radii 12, 20, 28 and 999 for pills, as in both projects | The user asked for the corner roundings |
| Logo | "Two lenses". A rounded tile holds two overlapping rings, the first look and the second look. A lime proof square drops into the overlap, which is where the truth is checked. Animated as inline SVG with CSS (rings slide together, square drops, settles), with a still under reduced motion | Animated logo, no WebGL needed |
| Marketing pages | Same structure as the two projects. Sticky pill header with theme toggle, full-screen hero with the film behind the headline, answer block, stat row, indigo bands, feature rows with real UI, compare table, steps, FAQ, CTA banner, Nairobi skyline footer, accessibility dock, Developers page, Agents (MCP) page, `llms.txt` | The user asked for the same detail, including for developers |
| Hero film | HyperFrames, 1920×1080, 30 fps, silent loop, about 18 s. iPhone-style frames on solid Indigo and Lime grounds showing the real app screens. Rendered to MP4 and WebM plus a poster. Source lives in `docs/branding/video/hero`. | The user asked for HyperFrames with iPhone frames on blue and green grounds |
| OpenMontage | Used only if it adds something HyperFrames cannot (it is a heavy Python pipeline). The film itself is HyperFrames. | Keep the build small |
| Frontend | Astro, static output, in `client/`. Marketing pages ship almost no JavaScript. The app page is one Astro page with a small TypeScript module, native `<dialog>`, `<details>` and popover. | Matches Halisi, fast, no UI library |
| Backend | Cloudflare Worker in `server/`, with Workflows (durable case pipeline and follow-ups), D1 (cases, evidence, steps, actions; uploads processed ephemerally in memory and never stored in R2) and static assets (serves `client/dist`) | One deploy, one domain, no cold starts |
| Model | `claude-haiku-5-5` for every model step, low effort, small `max_tokens`. No high-demand models. | The user asked for a low-demand model |
| Secrets | The Anthropic key lives only in `server/.dev.vars` locally (ignored by git) and as a Wrangler secret in production | Never committed |
| Domain | Worker custom domain `secondlook.codewitheugene.top` on the Cloudflare zone | One hostname for site, app and API |
| Repo | `client/` frontend, `server/` backend, `docs/` for docs, branding sources and agent skills. Root holds only workspace config, README, LICENSE, CONTRIBUTING, `.gitignore` and CI. | The user asked for a very clean repo |

## Repo layout

```
client/                 Astro site and PWA
  public/               fonts, brand, media, manifest, service worker, icons
  src/components/       Header, Footer, Skyline, Logo, Faq, AssistDock, Phone, InstallNudge
  src/layouts/          Base layout
  src/pages/            index, how-it-works, developers, agents, faq, privacy, terms, app, llms.txt
  src/styles/           global.css
server/                 Cloudflare Worker
  src/index.ts          router, API, MCP, static assets
  src/workflow.ts       CaseWorkflow (durable steps, follow-up)
  src/agents/           reader, sceptic, explainer, planner
  src/evidence/         links, patterns, math, official
  src/verdict.ts        deterministic scorer
  src/schema.ts         shared types and validation
  data/authority/       country authority packs (JSON, each entry with a source)
  migrations/           D1 SQL
  test/                 unit tests
eval/                   labelled cases and the eval runner (lives under server/eval if the root must stay minimal)
docs/
  branding/             brand guide, logo sources, video sources
  skills/               agent skills used to build this
```

## Build order (one at a time, each verified before the next)

1. **Repo scaffold.** Workspaces, TypeScript strict, Astro client, Worker server, CI, Manrope and brand tokens. Done when `npm run build` and `npm test` pass from the root.
2. **Brand kit.** Logo SVG (static and animated), favicon, PWA icons, brand guide in `docs/branding`. Done when the logo animates in a page and has a reduced-motion still.
3. **Evidence core.** Schemas, link checks (unshorten, RDAP, Safe Browsing and URLhaus when keys exist), pattern checks, bill math, official match, verdict scorer, with unit tests. Done when tests pass on the demo scenarios.
4. **Agent pipeline.** Reader, sceptic, explainer with citation checker, action planner with approval gate, all on Haiku 5.5. CaseWorkflow in Workers, D1 storage, API endpoints. Done when a case runs end to end locally.
5. **App (PWA).** Input, live trace, verdict, evidence, explanation, approvals, follow-up timeline, install nudge, share target, service worker. Done when it installs on Android and desktop Chrome and a shared text opens a case.
6. **Marketing pages.** Home with full-screen hero, How it works, Developers, Agents (MCP), FAQ, Privacy, Terms, `llms.txt`, skyline footer, theme toggle, accessibility dock, OG images. Done when Lighthouse accessibility is 100 and pages pass a mobile check.
7. **Hero film.** HyperFrames project, check, snapshot review, render MP4, WebM and poster, wire into the hero. Done when it loops seamlessly.
8. **Deploy and verify.** D1 and R2 created, secrets set, custom domain live, smoke test on a phone. Done when https://secondlook.codewitheugene.top works end to end.
9. **Eval and README.** Labelled cases, `npm run eval`, results published, judge quick start. Done when numbers in the README match the results file.

## Status (2 December 2026)

- Live at https://secondlook.codewitheugene.top with the daily cap set to 100 checks.
- Google Safe Browsing and abuse.ch URLhaus keys are set as Cloudflare secrets.
- Country packs were checked against official sources. The KRA paybill was corrected to 222222, UK Report Fraud was added, and FIRS became NRS.
- The evaluation is in `server/eval`. The final held-out set scored 85% exact with 0% false alarms.
- The Devpost walkthrough video source is in `docs/branding/video/demo`.
- The repo stays private until submission.

## What I need from you

Nothing to start. Later and optional, a Google Safe Browsing key and an abuse.ch Auth-Key would strengthen link evidence. Without them those checks report "not configured" and carry no weight.
