# Problem statement

## The one-paragraph version (for Devpost and the video)

Last year 57% of adults worldwide were targeted by a scam and 23% lost money, an estimated $442 billion (GASA and Feedzai, 46,000 people in 42 countries). The scams look exactly like the real demands we all get, the tax notice, the electricity bill, the parcel fee, the "your account will be closed" message. So people decide alone, in seconds, often in a second language, whether to pay. They pay fakes, they pay real bills that are wrong, and they miss real deadlines because they assumed the letter was a scam. Existing tools answer only one narrow question ("is this link malicious?"), give a verdict without evidence, and stop there. Nobody checks whether a real bill is correct, explains what a genuine demand means, or helps with what to do next.

## The core question

> **"Someone wants my money. Is it real, is it right, and what do I do now?"**

Every person on Earth asks this, usually several times a month.

## Three faces of the same problem

| What arrives | What goes wrong today | Cost |
|---|---|---|
| **A fake demand.** "Your parcel is held, pay 2.99 to release it." "Tax refund pending, verify your account." A WhatsApp from a "son with a new number". | People pay, or hand over card and ID details. 51% of Indian victims never report it. Families find out weeks later. | $442B a year globally. India ₹850 crore to "digital arrest" alone in 2026. Kenya mobile-money fraud Sh1.09bn January to November 2026. US over-60s lose $3B reported, up to $119B estimated. |
| **A real demand that is wrong.** An estimated electricity reading, a duplicate charge, a subscription that should have ended, a late fee on a bill that was paid. | People pay because disputing is confusing and slow. Reddit's most engaged money threads are exactly this (22,900 and 18,000 points). | Families report saving $140 to $1,200 a month once someone finally audits the bills. |
| **A real demand that is right.** A genuine tax notice, a court summons, a council fine, an insurer's request. | People ignore it as a probable scam, or do not understand it in their language, and miss the deadline. Penalties follow. | 739M adults lack basic literacy. Hundreds of millions read official letters in a second language. 1.4B people have an unmet civil or administrative justice need. |

## Who suffers most

- **Everyone**, because scams now copy real brands, real agencies and real voices well.
- **Older adults**, who lose the most per person and whose children clean up afterwards.
- **People reading in a second language**, migrants, low-literacy readers.
- **Mobile-first users in the Global South**, where scams arrive by SMS, WhatsApp and mobile money, and phone-level protections (Google's on-device detection) do not reach most phones.

## Why existing tools fall short

| Tool | What it does | What it misses |
|---|---|---|
| Scam.org (GASA with OpenAI, Mar 2026) | Paste a message, get a verdict in 50+ languages | Stops at a verdict. Does not check real bills, explain genuine demands or take any action. |
| Google scam detection in Messages and calls | On-device warnings | Recent Pixel and Galaxy phones only, call screening US only |
| Norton Genie, McAfee, Bitdefender Scamio, Trend Micro, Truecaller, ScamAdviser | Link, number or domain reputation | Verdict without a visible evidence trail. No follow-up. A consumer test found no app perfect. |
| General chatbots | Summarise a letter | No grounding in official sources, no authenticity check, no deadline tracking, confidently wrong at times |
| Bill audit and subscription apps (Rocket Money and similar) | Track subscriptions from linked bank accounts | Rich countries only, need bank linking, do not handle letters, scams or mobile money |
| DoNotPay | Promised automated disputes | FTC order in January 2025 for overclaiming. Shows the line not to cross (information and drafts, never legal advice). |

## What "solved" looks like

A person forwards anything that asks them for money and, within about a minute, gets:

1. **A verdict with its evidence**, for example "the link's domain was registered 3 days ago", "the account number is not on the agency's official payment page", "this bill's total is 1,240 more than the meter readings it lists".
2. **A plain explanation in their own language**, what it is, what happens if they ignore it, the deadline.
3. **The next step, drafted and waiting for their yes**, a report to the right national fraud portal, a warning for the family group, a dispute letter, a reply to the agency, a calendar reminder.
4. **A follow-up**, the agent comes back before the deadline, or when a reply arrives, and decides what to do next.

Nothing is sent and no money moves without the person's approval.

## How we will measure it

| Measure | Target for the hackathon build |
|---|---|
| Verdict precision and recall on a labelled set of fake, wrong and genuine demands | Published, reproducible with one command. Target at least 90% recall on scams with under 10% false alarms on genuine items. |
| Arithmetic errors found in wrong bills | 100% of planted errors in the test set, because the check is deterministic |
| Time from forward to verdict | Under 60 seconds at the 90th percentile |
| Cost per check | Shown in the UI, target under 2 US cents |
| Actions sent without approval | Zero, enforced in code and covered by a test |

The numbers in the submission will be whatever the evaluation script actually produces. Inventing metrics is a disqualification offence.
