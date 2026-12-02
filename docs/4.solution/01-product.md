# The product

**Working name. SecondLook.** Tagline, *"Before you pay, take a second look."* The name is a placeholder and can change without touching the design.

## One sentence

Forward anything that asks you for money, and SecondLook tells you whether it is real and correct, shows the evidence, explains it in your language, drafts the next step for your approval, and comes back when the deadline nears.

## What it does, step by step

1. **You send it something.** Paste a message, upload a screenshot, photo or PDF of a letter or bill, or (stretch) forward an email. Pick your language and country, or let it guess.
2. **It reads it safely.** A reader model with no tools turns the content into a typed record (who claims to be asking, how much, paid where, by when, links, phone numbers, line items). Hidden instructions in the content cannot trigger anything because this model can do nothing except fill the record.
3. **It gathers evidence in parallel.** Deterministic tools check the links (domain age, threat lists, certificate history), compare the payment details and sender with the official details for that agency or company, recompute the bill's arithmetic from its own line items and tariff, and look for known scam patterns.
4. **A sceptic argues the other side.** A second agent tries to prove the opposite verdict using only the evidence found. This catches over-confident calls.
5. **The verdict is computed, not guessed.** A deterministic scorer turns the evidence into one of four verdicts with a confidence level.
   - **Scam**
   - **Genuine but incorrect**
   - **Genuine**
   - **Not sure, here is how to check**
6. **It explains in plain language.** In your language, at a simple reading level, every sentence tied to a piece of evidence you can expand. A checker rejects any sentence that cites evidence that does not exist.
7. **It drafts the next step and waits for your yes.** Only actions from a fixed allow-list.
   - Report to the right fraud portal for your country, with the exact steps or a pre-filled text
   - A warning message for your family group
   - A dispute letter to the provider, with the recomputed figures
   - A reply to a genuine agency
   - A calendar reminder file for the deadline
   - A follow-up check
8. **It follows up.** A durable workflow sleeps until a few days before the deadline, or until you paste a reply, then reviews the case and proposes what to do next (pay, escalate to the regulator or ombudsman, close).

## What it never does

- Moves money or asks for card numbers, PINs, passwords or one-time codes
- Sends anything without your explicit approval
- Claims certainty, so every verdict has a confidence level and the evidence behind it
- Gives legal advice, only information and drafts, with the line drawn where DoNotPay crossed it
- Names a real business as a scam without evidence, so verdicts are about the message, not the brand

## In scope for the hackathon build

| Feature | Priority |
|---|---|
| Web app with paste, image and PDF input | Must |
| Typed extraction by a tool-less reader model | Must |
| Link evidence (unshorten, RDAP domain age, URLhaus, Safe Browsing, crt.sh) | Must |
| Official-details match using curated "authority packs" for about 8 countries | Must |
| Deterministic bill arithmetic check | Must |
| Scam pattern checks (urgency, new number, gift cards, OTP requests, lookalike names) | Must |
| Sceptic agent and deterministic verdict scorer | Must |
| Evidence-cited explanation in the user's language, with citation checker | Must |
| Approval-gated action drafts and .ics reminders | Must |
| Durable follow-up workflow | Must, it is the originality |
| Live agent trace, cost and latency per case in the UI | Must |
| Evaluation set and one-command eval with published precision and recall | Must |
| Demo mode that replays saved cases if a model API fails | Must |
| MCP server exposing `check_demand` | Should |
| Email-forward intake | Could |
| WhatsApp or Telegram channel | Stretch |
| Family "guardian" mode where a trusted contact approves | Stretch |

## Out of scope

Budgeting, investing, linking bank accounts, managing subscriptions as an ongoing service, voice-clone detection, general chat. Each would dilute the one question the product answers.
