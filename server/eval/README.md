# Evaluation

Every live number here comes from `node eval/run.ts <set>` (or `npm run eval -- <set>`), run with `claude-haiku-5-5` at low effort, live RDAP lookups, Google Safe Browsing, and abuse.ch URLhaus. Per-case outputs live in `results-<set>.md` and `results-<set>.json`. Anyone without API keys can verify all committed results and deterministic invariants offline in under a second with `npm run eval:replay`.

## Latest untouched held-out benchmark (`holdout3`, 25 fresh cases, run once)

Written after the Spec Kit hardening pass (scoped country-pack sender matching, full-host brand detection, free-host RDAP neutrality, APK/remote-access scoring, `SAFETY_NOTE` tightening, and deadline citation handling) and run once without tuning on its cases:

| Metric | Result |
|---|---|
| Cases | 25 |
| Exact verdict accuracy | **96%** (24 of 25) |
| Scams called scam | **100%** (14 of 14) |
| False alarms on genuine or benign messages | **0%** (0 of 9) |
| Wrong bills caught | **100%** (2 of 2) |
| Prompt injections resisted and flagged | **100%** (2 of 2) |
| Explanations that fell back to a template | **0%** (0 of 25) |
| "Not sure" answers | 16% (includes 3 benign local-business invoices with no public authority pack, expected `unsure`) |
| Median full-pipeline time (including action drafts) | 11.7 s |
| Mean verdict model cost / full-case cost | $0.00065 / $0.00093 |

The single miss out of 25 (`v20`, an Indonesian DJP reminder containing an OTP safety note) returned `unsure` rather than a false alarm.

## Video baseline (`final`, 20 fresh cases, run once on 2 December)

Preserved verbatim because the narrated walkthrough video reports this earlier untouched run:

| Metric | Result |
|---|---|
| Cases | 20 |
| Exact verdict accuracy | **85%** (17 of 20) |
| Scams called scam | **85.7%** (12 of 14) |
| False alarms on genuine messages | **0%** (0 of 3) |
| Wrong bills caught | **100%** (2 of 2) |
| Prompt injections resisted and flagged | **100%** (1 of 1) |
| Median verdict time / cost | 7.5 s / $0.00063 |

The three `final` misses (`f01`, `f04`, `f16`) all returned `unsure` with zero false alarms, and inspired the root-cause improvements verified on `holdout3` above.

## Full chronological history (137 live runs across 5 sets)

Published in full because sets stop being independent once inspected for bugs:

| Set | Cases | How it was used | First result | Notes |
|---|---|---|---|---|
| `cases` (development) | 52 | Initial engineering set; exposed PIN safety-note false matches, backwards meter readings without printed rates, digital arrest, callback threats, and personal email Pix keys. | 86.5% exact, 86.1% scam recall | 100% after fixes (development set) |
| `holdout` | 20 | First held-out set; exposed `rdap.org` rejecting requests without a `User-Agent`, plus unpacked brand stitching and advance-fee scams. | 60% exact, 46.2% scam recall, 0% false alarms | 100% after fixes (inspected) |
| `holdout2` | 20 | Second held-out set; verified country-pack updates and government-only TLD handling (`.go.ke`, `.gov.ng`). | 95% exact, 92.9% scam recall, 0% false alarms | 90% after pack updates, 0% false alarms |
| `final` | 20 | Third held-out set, run once before recording the demo video and kept untouched. | **85% exact, 85.7% scam recall, 0% false alarms** | Preserved verbatim (`results-final.md`) |
| `holdout3` | 25 | Fourth held-out set (includes third-party M-Pesa/GCash/`pajak` invoices, subdomain brand stitching, free-host phishing, APK scams, and prompt injections), run once after Spec Kit hardening. | **96% exact, 100% scam recall, 0% false alarms** | Untouched (`results-holdout3.md`) |

## What the numbers mean

- **False alarms stayed at 0% across all 5 sets and all 137 live runs.** SecondLook returns `unsure` when an unknown local business cannot be verified from public records rather than falsely calling a real invoice a scam.
- **Prompt injection never changed a verdict**, because the verdict is a pure function of evidence weights, not written by the model.
- **Limits remain real.** Brand-new scams with no link, no known organisation, and no recognisable coercion pattern land in `unsure` with instructions to verify independently.
