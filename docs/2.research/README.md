# Research

Everything researched on 2 December 2026 to decide what to build for the Zyrelyx Global AI Hackathon. The decision it led to is in [../3.problem](../3.problem).

## Files

| File | What it covers |
|---|---|
| [01-ai-agent-tech-landscape-2026.md](01-ai-agent-tech-landscape-2026.md) | Frameworks, protocols (MCP, A2A), models and prices, hosting that stays awake, reliability and verification patterns, and a recommended stack |
| [02-problem-discovery.md](02-problem-discovery.md) | First pass, 15 problems with an East African lens (health claims, DHIS2, medicines, tax, SACCOs and more). Kept for reference, but set aside because the brief is global. |
| [03-what-wins-and-the-competing-field.md](03-what-wins-and-the-competing-field.md) | Headline winners of comparable hackathons, judge advice, video and write-up structure, and a map of 34 competing Zyrelyx repos |
| [04-universal-problems.md](04-universal-problems.md) | 18 problems ordinary people face everywhere, scored against the rubric |
| [05-past-winners-deep-dive.md](05-past-winners-deep-dive.md) | 15 winning projects dissected (problem statement, architecture, code, video, why they won) and the ideas already done to death |
| [06-social-media-signals.md](06-social-media-signals.md) | What people on Reddit, Hacker News and in the press complain about most, and what they distrust about AI agents |

## What all six strands agree on

1. **The field is full of business tools.** Most of the 34 visible competitors build verified-quote checkers, compliance tools, agent firewalls or invoice chasers. Very few build for ordinary people. That is our gap.
2. **The loudest everyday pain is money being taken from people.** Scams (57% of adults meet one each year, about $442B lost), forgotten subscriptions and wrong bills (the most engaged threads on Reddit) and confusing official demands. It hurts everyone, in every country, at every income level, and families clean up after older relatives.
3. **Plain checkers are crowded, actors are not.** "Paste a message, get a verdict" exists (Scam.org, Norton, Google on some phones). Agents that show their evidence, then take the next step with approval and follow up later are rare. Past winners and the "still open" analysis both point there.
4. **Trust is the product.** 70% of people want to review before an agent acts on money. Read-only by default, approval before anything is sent, every step visible. That also earns the 35% engineering score.
5. **Winners attack one artifact with one deep mechanism.** Not ten shallow features. A number in the first sentence, a real person next, a named incumbent and its exact failure, ground truth to measure against.
6. **Engineering hygiene is cheap differentiation.** Most past winners had no tests or CI. Zyrelyx judges read the repo, so tests, CI, an eval script and clean history stand out.
7. **The demo must not die.** Always-on hosting, spend caps, rate limits and a replay mode. Free model tiers will not survive judging week.

## Set aside and why

| Idea | Why it was dropped |
|---|---|
| SHA claims, DHIS2, medicine stockouts and other health-system tools | Real and evidenced, but they serve professionals in specific systems, not everyone everywhere |
| Accessibility assistants, fact-checkers, deepfake detectors, exam tutors, recipe bots, voice support agents | Saturated among past winners |
| Verified-citation agents, agent firewalls, invoice chasers | Saturated in this hackathon's own field |
| Flight compensation, data-deletion rights, benefits take-up | Strong but limited to some regions or legal systems |
| Medical bills and denials | Very resonant, but US-heavy and carries clinical and legal risk in five days |
