# The solution, SecondLook

> **Before you pay, take a second look.**

Forward anything that asks you for money, a text, an email, a letter or a bill. SecondLook checks whether it is real and whether it is correct using real evidence, explains it in your language, drafts the next step for your approval, and comes back before the deadline or when a reply arrives. It never moves money and never sends anything without your yes.

"SecondLook" is a working name.

## Files

| File | What it covers |
|---|---|
| [01-product.md](01-product.md) | What it does step by step, what it never does, scope and priorities |
| [02-architecture.md](02-architecture.md) | Diagram, agents and their permissions, shared data shapes, the core mechanism, failure handling |
| [03-tech-stack.md](03-tech-stack.md) | Stack choices, evidence sources, country authority packs, cost |
| [04-safety-trust-and-ethics.md](04-safety-trust-and-ethics.md) | Hard rules enforced in code, privacy, accessibility, stated limits |
| [05-evaluation-plan.md](05-evaluation-plan.md) | Labelled set, metrics, how results are produced and published |
| [06-differentiation-and-rubric-map.md](06-differentiation-and-rubric-map.md) | Against incumbents and the field, and what each judge criterion will see |
| [07-demo-and-submission-story.md](07-demo-and-submission-story.md) | Video script, Devpost write-up outline, gallery, judge quick start |

## The idea in one picture

```mermaid
flowchart LR
  A[Anything asking for money] --> B[Read safely]
  B --> C[Gather evidence in parallel]
  C --> D[Sceptic challenges]
  D --> E[Verdict computed from evidence]
  E --> F[Explain in your language]
  F --> G[Draft next step]
  G --> H{Your approval}
  H --> I[Follow up at deadline or on reply]
```
