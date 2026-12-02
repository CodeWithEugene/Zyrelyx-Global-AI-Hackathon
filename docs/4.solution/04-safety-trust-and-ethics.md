# Safety, trust and ethics

Research showed 70% of people want to review before an agent acts on money, and that agents exceeding permissions is the top worry about AI agents. Trust is the product, so these rules are enforced in code and covered by tests, not just written in a policy.

## Hard rules enforced in code

| Rule | How it is enforced | Test |
|---|---|---|
| No money moves, ever | No payment tool exists anywhere in the system | Code search in CI for payment SDKs fails the build |
| Nothing is sent without approval | Action drafts are created as `pending_approval`. The only code path that marks one "sent" requires an approval record from the same session. | Unit test tries every action type without approval and expects refusal |
| Targets come from the authority pack only | Action planner output is validated, and any URL or recipient not in the pack is stripped | Unit test with a model output containing a scammer's URL |
| Untrusted content cannot command the system | Reader has no tools, fixed schema output, and the verdict is computed | Eval set includes prompt-injection cases and must keep them as scams |
| No sensitive data requested | The UI warns not to upload card numbers or IDs. A redaction step masks long digit runs before anything is stored or sent to a model. | Unit test on redaction |
| Data kept briefly | Uploads deleted after 7 days, case text after 30 days, no accounts needed | Scheduled cleanup job and a test on the query |

## Honest communication

- Every verdict shows a confidence level and the evidence behind it.
- "Not sure" is a real outcome with steps to check independently (call the official number from the agency's own website, not the message).
- Verdicts describe the message, never a company. "This message is a scam" not "this company is a scam".
- The footer and the explanation state that SecondLook gives information and drafts, not legal or financial advice.
- Any mocked or replayed data in the demo carries a visible badge.

## Privacy

- No sign-up, no tracking cookies, no analytics beyond counts.
- Model providers are used through their APIs with data-retention settings checked on day one, and free tiers that train on input are not used for real user data.
- A data handling note in the README explains what is stored, where and for how long.

## Accessibility and reach

- Simple reading level by default, with a "more detail" toggle.
- Works on small screens and slow connections, with text-first results.
- Keyboard and screen-reader friendly, using native controls.
- Explanation in the user's language, with the original language kept alongside for anyone helping them.

## Known limits, stated openly in the submission

- Authority packs cover about 8 countries at launch. Other countries get link and pattern checks only, and the result says so.
- Domain age and threat lists miss brand-new scams, so pattern and official-match evidence matter, and "unsure" is used when evidence is thin.
- Voice-clone calls are out of scope.
- It is a prototype, not audited, and must not be the only safeguard.
