# Differentiation and rubric map

## Against incumbents

| | Scam.org and security apps | Chatbots | Bill and subscription apps | **SecondLook** |
|---|---|---|---|---|
| Handles scams | Yes | Sometimes | No | **Yes** |
| Checks real bills are correct | No | Unreliably | Partly, needs bank link | **Yes, deterministic arithmetic** |
| Explains genuine demands in your language | No | Yes, ungrounded | No | **Yes, grounded in evidence** |
| Shows evidence for every claim | Rarely | No | No | **Yes, enforced** |
| Takes the next step | No | No | Some cancel | **Yes, drafts with approval** |
| Follows up later | No | No | No | **Yes, durable workflow** |
| Works anywhere, any payment rail | Mostly | Yes | Rich countries | **Yes, authority packs per country** |
| Usable by other agents | No | No | No | **Yes, MCP tool** |

## Against this hackathon's field

The 34 visible entries are mostly business tools. The closest pattern is "agents plus a verifier that checks quotes", which is everywhere. SecondLook uses verification as a base, but its pitch is consumer protection, actions with approval and follow-up. No visible entry serves ordinary people's money decisions.

## Rubric map

| Criterion | Weight | What the judge will see |
|---|---|---|
| Technical Architecture and Engineering Depth | 35% | Architecture diagram in the README. Durable workflow per case. Typed shared schemas. Quarantined reader. Deterministic scorer. Citation checker. Retries, timeouts, fallback provider, rate limits, spend cap. Tests and CI. MCP server. Clean commit history from 1 Dec. |
| Innovation and Originality | 25% | One agent for scams, wrong bills and genuine demands together. Computed verdict that injections cannot flip. Evidence-cited explanations. Follow-up that wakes up later. Country authority packs as data. |
| Real-World Utility and Scalability | 25% | A problem every person has, with numbers. Any language, any payment rail. New country by adding a data file. Cost per case under 2 cents. Latency figures under real input. |
| Execution and Demo Clarity | 15% | Live URL that works without login. Three scenarios end to end in the video, including one failure handled. Reproducible eval numbers. Accurate README and Devpost text. |

## Lessons from past winners applied

| Lesson | How it shows up |
|---|---|
| Number first, person second | Video and Devpost open with 57% and $442B, then a parent forwarding a fake text |
| Name the incumbent and its failure | "Scam checkers stop at a verdict. Chatbots guess. Nobody follows up." |
| One deep mechanism | The evidence ledger with a computed verdict |
| Human in the loop as a feature | Approval card on every action, shown in the video |
| Real data | Real public scam texts, real official domains, real tariffs |
| Under 3 minutes | Scripted to about 2m50s |
| No lobbying, no overclaiming | Limits section in the README and write-up |
