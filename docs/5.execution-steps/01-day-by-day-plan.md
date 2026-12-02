# Day-by-day plan

All times are Kenya time (EAT). The hard deadline is **Monday 7 December 08:00**. The plan aims to submit on **Sunday 6 December by 20:00**, leaving the night and morning as buffer only.

| Day | Date | Theme | Done when |
|---|---|---|---|
| 0 | Wed 2 Dec (evening) | Setup and skeleton | A hello-world Worker with D1 and a Workflow is live on its public URL, keys are set with spend caps, and every external API has answered one real request |
| 1 | Thu 3 Dec | The evidence core | Paste a scam text in a test and get a computed verdict from real tools, with unit tests passing |
| 2 | Fri 4 Dec | Agents and the case workflow | A full case runs end to end through the deployed Workflow and the UI shows the live trace, verdict, explanation and approval cards |
| 3 | Sat 5 Dec | Follow-up, reach and hardening | Follow-up wakes up correctly, MCP works, demo mode works, CI is green, full eval has run once, a draft video is recorded |
| 4 | Sun 6 Dec | Polish, proof and submit | Held-out eval published, README and Devpost complete, final video uploaded, submission sent and confirmed |
| Buffer | Sun night to Mon 08:00 | Emergencies only | Nothing planned |

## Day 0, Wednesday 2 December (evening)

1. Do the whole [02-setup-checklist.md](02-setup-checklist.md).
2. Scaffold the repo (`shared/`, `server/`, `client/`, `eval/`), with pnpm workspaces, TypeScript strict, Vitest, lint and a first CI workflow.
3. Deploy a hello-world Worker that serves the client, writes one row to D1 and starts one Workflow instance. Confirm it from a phone on mobile data.
4. Send one real request to each evidence source (RDAP, URLhaus, Safe Browsing, crt.sh) and each model provider, and note any surprises in `docs/5.execution-steps/notes.md`.
5. Start the authority pack file for Kenya and the United Kingdom, every entry with its source URL.
6. Commit with clear messages. The first code commit must be dated within the sprint.

## Day 1, Thursday 3 December. The evidence core

Morning
1. Write the Zod schemas in `shared/` for `DemandRecord`, `Evidence`, `Verdict`, `ActionDraft`, `Case`.
2. Build the link checker (unshorten with a 5-hop limit, RDAP domain age, URLhaus, Safe Browsing, crt.sh), each with a 3-second timeout and a "check unavailable" result.
3. Unit tests with recorded responses.

Afternoon
4. Build the pattern checker (urgency, OTP and card requests, gift cards, new number, lookalike names by edit distance against the pack) with keyword lists in English, Swahili, Hindi, Portuguese, French, Indonesian, Tagalog and Spanish.
5. Build the bill math checker (sum line items, recompute from meter readings and tariff, flag duplicates) with tests on planted errors.
6. Build the official-match checker against the authority packs.
7. Build the deterministic verdict scorer, with tests for each verdict label.

Evening
8. Write the reader agent (tool-less, vision on, schema output, one repair retry) and test it on 5 sample inputs.
9. Write the first 20 evaluation cases.

## Day 2, Friday 4 December. Agents and the case workflow

Morning
1. Build the Case Workflow, with steps read, evidence (parallel), sceptic, score, explain, plan actions, wait for approval. Each step is idempotent and keyed by case id and step name.
2. Store every step's input summary, output, tokens, cost and time in D1.

Afternoon
3. Build the sceptic agent (reads the ledger, argues the opposite, may request one extra check).
4. Build the explainer with the citation checker and template fallback, and test in three languages.
5. Build the action planner with the allow-list, authority-pack targets only, approval gate, and .ics generation. Write the test that every action type is refused without approval.

Evening
6. Build the UI (input screen with paste, upload, language and country, three sample buttons), and a case screen with the live trace via polling or server-sent events, verdict card, evidence list, explanation, approval cards and cost and time.
7. Deploy and run the three demo scenarios on the live URL.

## Day 3, Saturday 5 December. Follow-up, reach and hardening

Morning
1. Build the follow-up, with `step.sleep` until deadline minus N days and `step.waitForEvent` for a pasted reply, then re-evaluate and draft the next action. For the demo, add an admin-only "fast forward" that sends the event, clearly labelled.
2. Finish authority packs for all 8 countries.

Afternoon
3. Add the MCP endpoint `/mcp` exposing `check_demand`, and test it from an MCP client.
4. Add Turnstile, per-IP rate limit, daily spend cap, input redaction, upload size limits and the cleanup job.
5. Add the provider fallback and demo replay mode with a visible badge.
6. Finish the evaluation set (about 60 cases), with development and held-out splits.

Evening
7. Run `pnpm eval` on the development set, tune scorer weights on it only, commit results.
8. Make CI green (typecheck, lint, tests, replay eval, Playwright smoke test against the live URL).
9. Record a rough draft of the video to find gaps.

## Day 4, Sunday 6 December. Polish, proof and submit

Morning
1. Fix whatever the draft video exposed.
2. Run the held-out eval once and publish the numbers as they come out.
3. UI polish, accessibility pass, mobile check.

Afternoon
4. README with judge quick start, architecture diagram, eval table and reproduce command, data handling note, limits, credits and third-party disclosure.
5. Record the final video (about 2m50s) on the live URL and upload it as Public or Unlisted.
6. Write the Devpost submission following [../4.solution/07-demo-and-submission-story.md](../4.solution/07-demo-and-submission-story.md), with gallery images.

Evening, by 20:00
7. Go through [04-submission-checklist.md](04-submission-checklist.md) line by line.
8. Submit on Devpost and confirm it shows as submitted, not draft.
9. Freeze deploys. Only emergency fixes after this, and none that change the demo.

## Daily rhythm

- Start each day by reading the "Done when" line for that day.
- Deploy at least twice a day, so the live URL never falls far behind.
- Commit small and often with clear messages.
- Keep `notes.md` with problems met, which feed the Devpost "Challenges" section honestly.
- If a day slips, cut from the "Could" and "Stretch" list in [../4.solution/01-product.md](../4.solution/01-product.md), never from tests, approval gates or the eval.
