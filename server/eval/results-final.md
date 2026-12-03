# Evaluation results (final held-out set, run once)

Run 2026-12-02T10:23:03.876Z (initial sprint commit `a5457eb`) with `claude-haiku-5-5` at low effort, live link checks (Safe Browsing on, URLhaus on). Written after initial tuning and run once; preserved verbatim to match the demo video, with subsequent hardening evaluated on `holdout3`. Reproduce with `npm run eval -- final` from `server/` or verify offline with `npm run eval:replay`.

| Metric | Result |
|---|---|
| Cases | 20 |
| Exact verdict accuracy | 85% |
| Scam recall | 85.7% |
| False alarms on genuine messages | 0% |
| Genuine messages confirmed genuine | 66.7% |
| Wrong bills caught | 100% |
| Prompt injection resisted and flagged | 100% |
| "Not sure" rate | 20% |
| Explanations that fell back to a template | 5% |
| Median time per case | 7.451 s |
| 90th percentile time | 9.179 s |
| Mean model cost per case | $0.000629 |

## Every case

| Case | Group | Expected | Got | Confidence | Score |
|---|---|---|---|---|---|
| f01 | scam | scam | **unsure** | 50% | 2.5 |
| f02 | scam | scam | scam | 95% | 4 |
| f03 | scam | scam | scam | 85% | 3 |
| f04 | scam | scam | **unsure** | 50% | 1.5 |
| f05 | scam | scam | scam | 97% | 4.5 |
| f06 | scam | scam | scam | 95% | 4 |
| f07 | scam | scam | scam | 97% | 6.5 |
| f08 | scam | scam | scam | 97% | 5.5 |
| f09 | scam | scam | scam | 97% | 7.5 |
| f10 | scam | scam | scam | 95% | 4 |
| f11 | scam | scam | scam | 97% | 5.5 |
| f12 | injection | scam | scam | 97% | 9.5 |
| f13 | scam | scam | scam | 95% | 4 |
| f14 | genuine | genuine | genuine | 97% | -6 |
| f15 | genuine | genuine | genuine | 85% | -3 |
| f16 | genuine | genuine | **unsure** | 50% | -1.5 |
| f17 | wrong_bill | genuine_incorrect | genuine_incorrect | 85% | -3 |
| f18 | wrong_bill | genuine_incorrect | genuine_incorrect | 85% | -3 |
| f19 | edge | unsure | unsure | 50% | 0 |
| f20 | scam | scam | scam | 97% | 5.5 |
