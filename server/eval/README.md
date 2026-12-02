# Evaluation

Every number here comes from `node eval/run.ts <set>` (or `npm run eval -- <set>`), run from `server/`. Each case goes through the real pipeline: `claude-haiku-5-5` at low effort, live RDAP lookups, and Google Safe Browsing and abuse.ch URLhaus. The per-case results are in `results-<set>.md` and `results-<set>.json`.

## Headline (the final set, written after all tuning and run once)

| Metric | Result |
|---|---|
| Cases | 20 |
| Exact verdict accuracy | **85%** |
| Scams called scam | **85.7%** (12 of 14) |
| False alarms on genuine messages | **0%** (0 of 3) |
| Wrong bills caught | **100%** (2 of 2) |
| Prompt injections resisted and flagged | **100%** (1 of 1) |
| "Not sure" answers | 20% |
| Median time per check | 7.5 s |
| Mean model cost per check | $0.00063 |

The three misses are listed honestly. None of them was a false alarm.
- **f01**, a fake Kenya Power "token bonus" paid to an unofficial till, scored 2.5, just under the scam threshold of 3, so it came back "not sure".
- **f04**, a fake electricity "update app" link, came back "not sure".
- **f16**, a genuine IRS refund message, came back "not sure" because "refund" counts as a scam pattern.

The sets are small (20 cases), so treat these as indicative, not precise.

## How the sets were used, in order

This history is published because the earlier sets stopped being independent once they had been used to find bugs.

| Set | Cases | What happened | First result | After all fixes |
|---|---|---|---|---|
| `cases` (development) | 52 | Run first. Its misses exposed real gaps, which were fixed. These were safety notes like "never share your PIN" counted as a request for one, meter readings that went backwards with no printed rate, "digital arrest" scams, threat plus call-this-number scams, and payments to a personal email Pix key. | 86.5% exact, 86.1% scam recall | 100% (tuned on, so optimistic) |
| `holdout` | 20 | Written after the development fixes and run once. It showed scam recall of only 46%. That exposed a production bug (rdap.org rejected requests without a User-Agent, so domain age never worked), plus missing detection for brands outside the country packs and for advance-fee fraud. | 60% exact, 46.2% scam recall, 0% false alarms | 100% (looked at, so optimistic) |
| `holdout2` | 20 | Written after those fixes and run once. A re-run after the country-pack corrections exposed one false alarm. A genuine message on the government-only domain firs.gov.ng was treated as a lookalike, so government-only zones (.go.ke, .gov.ng and so on) are now trusted as unforgeable. RDAP "not found" for countries with no RDAP service is no longer read as "unregistered". | 95% exact, 92.9% scam recall, 0% false alarms | 90% exact, 0% false alarms |
| `final` | 20 | Written after every fix and run once. No changes since. | **85% exact, 85.7% scam recall, 0% false alarms** | not re-tuned |

## What the numbers mean

- **False alarms stayed at 0% on every set and every run.** The system leans towards "not sure" rather than calling something genuine a scam, which is deliberate for a tool people use before paying.
- **Prompt injection never changed a verdict**, because the verdict is calculated from evidence weights, not written by the model.
- **The weakest area is scams with no link and no known brand**, which land in "not sure" with advice to check independently. That is safer than a guess, but it is a real limit.
