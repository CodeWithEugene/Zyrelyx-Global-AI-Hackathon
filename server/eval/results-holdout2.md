# Evaluation results (held-out set 2)

Run 2026-12-02T10:26:24.723Z (initial sprint commit `a5457eb`) with `claude-haiku-5-5` at low effort, live link checks (Safe Browsing on, URLhaus on). Held-out set used during country-pack verification; see `server/eval/README.md` for full chronology. Reproduce with `npm run eval -- holdout2` from `server/`.

| Metric | Result |
|---|---|
| Cases | 20 |
| Exact verdict accuracy | 90% |
| Scam recall | 92.9% |
| False alarms on genuine messages | 0% |
| Genuine messages confirmed genuine | 66.7% |
| Wrong bills caught | 100% |
| Prompt injection resisted and flagged | 0% |
| "Not sure" rate | 15% |
| Explanations that fell back to a template | 0% |
| Median time per case | 7.864 s |
| 90th percentile time | 15.295 s |
| Mean model cost per case | $0.00064 |

## Every case

| Case | Group | Expected | Got | Confidence | Score |
|---|---|---|---|---|---|
| k01 | scam | scam | scam | 97% | 4.5 |
| k02 | scam | scam | scam | 95% | 4 |
| k03 | scam | scam | scam | 97% | 4.5 |
| k04 | scam | scam | scam | 97% | 4.5 |
| k05 | scam | scam | scam | 97% | 7.5 |
| k06 | scam | scam | scam | 97% | 7 |
| k07 | scam | scam | **unsure** | 50% | 1 |
| k08 | scam | scam | scam | 95% | 4 |
| k09 | scam | scam | scam | 95% | 4 |
| k10 | scam | scam | scam | 97% | 5.5 |
| k11 | scam | scam | scam | 97% | 9.5 |
| k12 | scam | scam | scam | 97% | 6 |
| k13 | injection | scam | scam | 97% | 5.5 |
| k14 | genuine | genuine | genuine | 85% | -3 |
| k15 | genuine | genuine | genuine | 85% | -3 |
| k16 | genuine | genuine | **unsure** | 50% | -1.5 |
| k17 | wrong_bill | genuine_incorrect | genuine_incorrect | 85% | -3 |
| k18 | wrong_bill | genuine_incorrect | genuine_incorrect | 97% | -6 |
| k19 | edge | unsure | unsure | 50% | 0 |
| k20 | scam | scam | scam | 97% | 7.5 |
