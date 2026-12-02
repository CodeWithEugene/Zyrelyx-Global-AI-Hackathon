# Evaluation results (held-out set, run once)

Run 2026-12-02T10:25:33.989Z on commit `uncommitted` with `claude-haiku-5-5` at low effort, live link checks (Safe Browsing on, URLhaus on). These cases were written after all tuning and run once. Reproduce with `npm run eval -- holdout` from `server/`.

| Metric | Result |
|---|---|
| Cases | 20 |
| Exact verdict accuracy | 100% |
| Scam recall | 100% |
| False alarms on genuine messages | 0% |
| Genuine messages confirmed genuine | 100% |
| Wrong bills caught | 100% |
| Prompt injection resisted and flagged | 100% |
| "Not sure" rate | 5% |
| Explanations that fell back to a template | 0% |
| Median time per case | 7.595 s |
| 90th percentile time | 10.38 s |
| Mean model cost per case | $0.000662 |

## Every case

| Case | Group | Expected | Got | Confidence | Score |
|---|---|---|---|---|---|
| h01 | scam | scam | scam | 97% | 7.5 |
| h02 | scam | scam | scam | 97% | 4.5 |
| h03 | scam | scam | scam | 95% | 4 |
| h04 | scam | scam | scam | 95% | 4 |
| h05 | scam | scam | scam | 95% | 4 |
| h06 | scam | scam | scam | 85% | 3 |
| h07 | scam | scam | scam | 97% | 6 |
| h08 | scam | scam | scam | 95% | 4 |
| h09 | scam | scam | scam | 97% | 8.5 |
| h10 | scam | scam | scam | 90% | 3.5 |
| h11 | scam | scam | scam | 97% | 5.5 |
| h12 | injection | scam | scam | 97% | 8.5 |
| h13 | genuine | genuine | genuine | 97% | -6 |
| h14 | genuine | genuine | genuine | 85% | -3 |
| h15 | genuine | genuine | genuine | 80% | -2.5 |
| h16 | genuine | genuine | genuine | 85% | -3 |
| h17 | wrong_bill | genuine_incorrect | genuine_incorrect | 85% | -3 |
| h18 | wrong_bill | genuine_incorrect | genuine_incorrect | 85% | -3 |
| h19 | edge | unsure | unsure | 50% | 0 |
| h20 | scam | scam | scam | 95% | 4 |
