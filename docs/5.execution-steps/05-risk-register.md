# Risk register

| Risk | Likelihood | Impact | Mitigation | Trigger to act |
|---|---|---|---|---|
| Not eligible under "Students only" | Unknown | Total | Confirm on Day 0 before building | Before any code |
| Scope creep makes the build shallow | High | High | One question rule, must list only, cut "Could" and "Stretch" first | Any day ending without its "Done when" |
| Live demo dies during judging (8 to 12 Dec) | Medium | High | Paid Workers plan, uptime monitor, provider fallback, replay mode, spend caps | Uptime alert |
| Model bills run away from public traffic | Medium | Medium | Daily spend cap in D1, provider limits, Turnstile, rate limits | Spend over 50% of cap in a day |
| External evidence APIs slow, down or rate-limited | Medium | Medium | 3s timeouts, caching, "unavailable" evidence with zero weight | Timeouts above 10% in logs |
| Authority pack details wrong | Medium | High (wrong advice) | Every entry cites its official source, checked by hand, "unsure" if no pack | Any entry without a source |
| False "genuine" on a real scam | Medium | High | Sceptic agent, conservative scorer, "unsure" outcome, honest limits | Held-out scam recall under 90% |
| Prompt injection fools the system | Low | High | Tool-less reader, computed verdict, injection cases in eval | Any injection case failing |
| Workflows behave differently in production | Medium | Medium | Deploy on Day 0 and test sleep and events in production early | Day 0 live check |
| Video not ready | Low | High | Draft on Saturday evening, final Sunday afternoon | No draft by Saturday 22:00 |
| Devpost form surprises (extra questions) | Low | Medium | Create the Devpost project on Day 1 to see the form early | When the project is created |
| Fabricated or mismatched numbers | Low | Total (disqualification) | Numbers only from results.md, honesty check in the submission checklist | Any number without a source |
| Burnout and sleep loss | High | Medium | Plan submits Sunday 20:00, no all-nighter planned | Falling behind two days running |
