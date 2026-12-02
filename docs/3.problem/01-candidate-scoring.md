# Candidate scoring

The final five candidates from [../2.research](../2.research), scored 1 to 10 against the official rubric. Weighted score is Engineering times 0.35 plus Originality times 0.25 plus Utility times 0.25 plus Demo times 0.15. Two extra gates were applied first.

- **Global gate.** Would a person in Nairobi, Mumbai, São Paulo, Jakarta, Lagos, Manila, Berlin and Ohio all recognise the problem instantly?
- **Field gate.** Is it clear of what past winners and the 34 visible Zyrelyx entries already did?

## Scores

| Candidate | Global gate | Field gate | Engineering 35% | Originality 25% | Utility 25% | Demo 15% | Weighted |
|---|---|---|---|---|---|---|---|
| **A. "Before you pay" agent.** Any message, letter or bill that asks for money. Checks if it is real and correct, explains it, acts with approval, follows up. | Pass, everyone gets these | Pass, no visible entry does this | 9 | 8 | 10 | 9 | **9.0** |
| B. Scam shield only (verdict, evidence, report, warn family) | Pass | Partial, Scam.org and phone vendors exist | 9 | 6 | 9 | 10 | 8.4 |
| C. Official letter decoder (explain, deadline, reply) | Pass | Partial, "explain forms" is a known winner cousin | 8 | 7 | 9 | 9 | 8.2 |
| D. Money-leak finder from bank statements (subscriptions, price creep, cancel) | Partial, needs card statements, weaker where cash and mobile money dominate | Pass | 8 | 6 | 8 | 9 | 7.7 |
| E. Family-group rumour checker | Pass | Fail, fact-checking is saturated | 7 | 5 | 8 | 8 | 6.9 |

## Why A wins

1. **It is one problem, not a bundle.** A scam text, a wrong utility bill and a genuine tax demand look identical to the person receiving them. Each is a message asking them to pay. The person's question is always the same, "is this real, is it right, and what do I do?" A and B and C are the same workflow seen from three angles.
2. **Biggest addressable pain.** It absorbs the top three social media themes (money leaking, families cleaning up after parents, scams) and the two highest-scoring universal problems.
3. **The originality is in the action and the follow-up, not the verdict.** Plain checkers stop at a verdict. A verifies with evidence, acts with approval, then waits and acts again when a deadline nears or a reply arrives. That event-driven pattern was rare among past winners and is still open.
4. **Ground truth exists.** Domain registration dates, threat feeds, official payment details and plain arithmetic give deterministic checks the judges can trust, plus a labelled evaluation set we can measure precision and recall on.
5. **Works for everyone.** Any language, any payment system (cards, M-Pesa, UPI, Pix, bank transfer), any channel that can forward text or a photo.

## Why not the others on their own

- **B** loses originality points because scam verdict tools already exist. Inside A it becomes one branch of a bigger, stronger story.
- **C** is close to Province, Mentelo and HealthPlan AI. Inside A it gains an authenticity check none of them had.
- **D** depends on bank statement access, which differs by country and leaves out cash and mobile-money users.
- **E** sits in the most saturated category and carries political risk.

## Scope guard

A only wins if it stays one artifact and one pipeline. The rule for the build is that **every feature must serve the question "someone wants my money, is this real, is it right, what do I do?"**. Anything else (budgeting, investing, general chat, full subscription management) is out. See [../4.solution/01-product.md](../4.solution/01-product.md).
