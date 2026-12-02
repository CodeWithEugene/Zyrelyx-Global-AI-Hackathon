# Demo video and submission story

## Video script (target 2 minutes 50 seconds)

| Time | On screen | Voice |
|---|---|---|
| 0:00 to 0:15 | A phone with three messages arriving, a parcel fee text, an electricity bill, a tax letter | "Last year 57% of adults worldwide were targeted by a scam, and 442 billion dollars was lost. The scams look exactly like the real bills we all get." |
| 0:15 to 0:25 | The three messages side by side | "One is a scam. One is real but wrong. One is real, and ignoring it costs you. Which is which?" |
| 0:25 to 1:05 | Live site. Paste the fake tax refund text. The trace fills in, link checks, domain age, official match. Verdict SCAM with evidence. | "SecondLook reads it safely, checks the link, the domain, the official payment details, and computes a verdict. Every sentence links to its evidence." |
| 1:05 to 1:20 | Approve the drafted report and family warning | "It drafts the report to the right fraud portal and a warning for your family. Nothing is sent until you say yes." |
| 1:20 to 1:50 | Upload the wrong electricity bill. Arithmetic check shows the difference line by line. Dispute letter drafted, follow-up scheduled. | "Real but wrong. It recomputes the bill from its own readings and tariff, finds the overcharge, drafts the dispute and comes back in 14 days." |
| 1:50 to 2:10 | Upload the genuine fine, choose Swahili. Explanation appears, deadline added to the calendar. | "Real and right. Explained in your language, with the deadline in your calendar." |
| 2:10 to 2:20 | The injection case, verdict unchanged, injection listed as evidence | "Scammers try to trick the AI. The verdict is computed from evidence, so it cannot be talked out of it." |
| 2:20 to 2:40 | Architecture diagram, then the eval results table and the command | "A quarantined reader, parallel evidence tools, a sceptic, a computed verdict and a durable follow-up. Here are our measured results on a held-out set, reproducible with one command." |
| 2:40 to 2:50 | Logo and URL | "Before you pay, take a second look." |

Recording rules. Use the deployed URL, not localhost. Real API calls, no speed-up unless labelled. Record by 5 December, re-record on 6 December if needed. Upload as Public or Unlisted on YouTube.

## Devpost write-up outline

1. **Inspiration.** The three faces of the same problem, the numbers, and why every family has a story like this.
2. **What it does.** The eight steps, with screenshots.
3. **How we built it.** The architecture diagram, the evidence ledger, the durable workflow, the stack.
4. **Challenges.** Specific technical problems met during the sprint (fill in honestly as they happen).
5. **Accomplishments.** Eval results with the reproduce command, latency and cost.
6. **What we learned.**
7. **What's next.** More authority packs, WhatsApp and SMS channels, family guardian mode, partnering with consumer protection agencies.
8. **Built with and credits.** Every library, API, model and data source, as the rules require.
9. **Limits.** Countries covered, what it cannot detect, prototype status.

## Gallery (6 to 10 captioned images)

Landing page, scam verdict with evidence, approval card, bill arithmetic diff, explanation in another language, follow-up timeline, architecture diagram, eval results table.

## Judge quick start (top of the README)

- Live URL, no login needed
- Three sample buttons that load the three demo cases
- One command to run locally with replay mode and no keys
- One command to reproduce the eval
