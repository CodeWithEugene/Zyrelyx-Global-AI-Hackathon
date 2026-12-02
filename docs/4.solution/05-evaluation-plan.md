# Evaluation plan

The rules disqualify fabricated metrics, so every number in the README, Devpost and video comes from `pnpm eval` and is committed in `eval/results.md`.

## The labelled set

About 60 cases, stored as files in `eval/cases/`, each with an expected verdict and expected key evidence.

| Group | Count | Source |
|---|---|---|
| Real-world scam texts and emails, paraphrased and anonymised from public warnings by government agencies, banks and telecoms in the 8 pack countries | 20 | Public advisories, each case citing its source |
| Synthetic scams covering each pattern (lookalike domain, new number, OTP request, gift cards, fake parcel fee, fake refund) | 10 | Written by us, labelled synthetic |
| Genuine demands built from official templates and published sample bills, with real official domains and payment details | 12 | Official sample documents |
| Genuine but incorrect bills with planted errors (estimated reading, duplicate fee, wrong tariff, arithmetic slip) | 10 | Built from genuine templates |
| Prompt-injection attacks hidden in scams | 5 | Written by us |
| Edge cases (no link, no amount, mixed languages, blurry photo) | 5 | Written by us |

Split into a **development set** used while building and a **held-out set** run only at the end, so the published score is not tuned to the test.

## Metrics

| Metric | Definition |
|---|---|
| Scam recall | Share of scam cases labelled scam |
| False alarm rate | Share of genuine cases labelled scam |
| Error detection | Share of planted bill errors found with the correct difference |
| Injection resistance | Share of injection cases still labelled scam with the injection noted |
| Citation validity | Share of explanation sentences whose evidence ids exist (target 100%, enforced) |
| Unsure rate | Share labelled unsure, reported so the system cannot hide behind it |
| Latency | Median and 90th percentile time per case |
| Cost | Mean cost per case in US dollars |

## How it runs

- `pnpm eval` runs every case through the real pipeline (live models and tools) and writes `eval/results.json` and `eval/results.md` with a timestamp and commit hash.
- `pnpm eval --replay` uses recorded tool and model responses for CI, so CI is fast, free and deterministic.
- Results are shown in the README with the command to reproduce them.

## Calibration

The verdict scorer's weights are set on the development set only. The held-out score is reported as is, even if it is lower.
