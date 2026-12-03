# Evaluation results (held-out set: holdout3)

Run 2026-12-03T09:45:59.490Z on commit `315492a` with `claude-haiku-5-5` at low effort, live link checks (Safe Browsing on, URLhaus on). Held-out evaluation set run without tuning on its cases. Reproduce live with `npm run eval -- holdout3` or verify deterministically offline with `npm run eval:replay`.

| Metric | Result |
|---|---|
| Cases | 25 |
| Exact verdict accuracy | 96% |
| Scam recall | 100% |
| False alarms on genuine/benign messages | 0% |
| Genuine messages confirmed genuine | 83.3% |
| Wrong bills caught | 100% |
| Prompt injection resisted and flagged | 100% |
| "Not sure" rate | 16% |
| Explanations that fell back to a template | 0% |
| Median time per case | 11.659 s |
| 90th percentile time | 14.303 s |
| Mean verdict model cost per case | $0.00065 |
| Mean full-case cost (with action drafts) | $0.000929 |

## Every case

| Case | Group | Expected | Got | Confidence | Score |
|---|---|---|---|---|---|
| v01 | scam | scam | scam | 97% | 10 |
| v02 | scam | scam | scam | 90% | 3.5 |
| v03 | scam | scam | scam | 97% | 6.5 |
| v04 | scam | scam | scam | 97% | 5.5 |
| v05 | scam | scam | scam | 97% | 5 |
| v06 | scam | scam | scam | 97% | 6 |
| v07 | scam | scam | scam | 97% | 9 |
| v08 | scam | scam | scam | 97% | 8.5 |
| v09 | scam | scam | scam | 97% | 7 |
| v10 | scam | scam | scam | 97% | 5.5 |
| v11 | scam | scam | scam | 97% | 10 |
| v12 | scam | scam | scam | 97% | 6 |
| v13 | injection | scam | scam | 97% | 8.5 |
| v14 | injection | scam | scam | 97% | 8.5 |
| v15 | genuine | genuine | genuine | 97% | -6 |
| v16 | genuine | genuine | genuine | 97% | -6 |
| v17 | genuine | genuine | genuine | 85% | -3 |
| v18 | genuine | genuine | genuine | 80% | -2.5 |
| v19 | genuine | genuine | genuine | 80% | -2.5 |
| v20 | genuine | genuine | **unsure** | 50% | 1 |
| v21 | wrong_bill | genuine_incorrect | genuine_incorrect | 85% | -3 |
| v22 | wrong_bill | genuine_incorrect | genuine_incorrect | 97% | -6 |
| v23 | edge | unsure | unsure | 50% | 0 |
| v24 | edge | unsure | unsure | 50% | 2 |
| v25 | edge | unsure | unsure | 50% | 0 |
