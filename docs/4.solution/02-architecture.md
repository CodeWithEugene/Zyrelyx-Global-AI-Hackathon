# Architecture

## Shape

```mermaid
flowchart TD
  U[User: paste, photo, PDF, email, MCP call] --> API[API Worker: auth-free, rate-limited, Turnstile]
  API --> WF[Case Workflow: durable, one per case]

  subgraph Untrusted zone
    R[Reader agent: no tools, typed output only]
  end
  WF --> R
  R -->|DemandRecord JSON, schema-validated| WF

  subgraph Evidence tools, run in parallel, deterministic
    L[Link checker: unshorten, RDAP, URLhaus, Safe Browsing, crt.sh]
    O[Official match: authority packs by country]
    M[Bill math: recompute totals from line items and tariff]
    P[Pattern checker: urgency, new number, OTP, gift cards, lookalikes]
  end
  WF --> L & O & M & P
  L & O & M & P -->|Evidence items with ids| LED[(Evidence ledger)]

  LED --> S[Sceptic agent: argues the opposite verdict, must cite evidence ids]
  S --> LED
  LED --> V[Verdict scorer: deterministic weights to verdict plus confidence]
  V --> X[Explainer agent: user language, every sentence cites evidence ids]
  X --> C[Citation checker: rejects unknown ids, retries once, else falls back to template]
  C --> A[Action planner: allow-listed drafts only]
  A --> G{Human approval}
  G -->|approve| OUT[Draft shown or .ics or report steps, logged]
  G -->|reject or edit| OUT
  OUT --> F[Follow-up step: sleep until deadline minus N days or until reply arrives]
  F --> WF

  WF --> DB[(Case store: cases, evidence, steps, costs, approvals)]
  DB --> UI[Web UI: live trace, verdict, evidence, actions]
```

## Agents and what each is allowed to do

| Agent | Model | Tools | Output | Why separate |
|---|---|---|---|---|
| Reader | Fast model (Haiku 5.5), vision on | None | `DemandRecord` validated by a schema | Quarantine. It touches untrusted text, so it can do nothing but fill a form. This is the dual-LLM pattern for prompt-injection defence. |
| Evidence tools | No model | HTTP lookups, local data, arithmetic | `Evidence[]` with id, kind, finding, weight, source URL | Deterministic, cheap, explainable, testable |
| Sceptic | Fast model | Read-only access to the evidence ledger | Counter-argument citing evidence ids, optional "missing check" requests | Fights over-confidence. A requested missing check triggers at most one extra tool round. |
| Verdict scorer | No model | None | Verdict, confidence, top reasons | The verdict is computed from evidence weights, so the model cannot be talked into "safe" |
| Explainer | Stronger model (Sonnet 5.5) | None | Sentences in the user's language, each with evidence ids | Clear language is a model's strength, while facts come only from the ledger |
| Action planner | Stronger model | Allow-listed draft templates and the authority pack | `ActionDraft[]`, each `pending_approval` | Can only choose from a fixed set of action types, never free-form sends |
| Follow-up | Workflow step, models reused | Same as above | New evidence, new drafts | Event-driven re-evaluation, the rare pattern past winners lacked |

## Core data shapes (TypeScript, defined once and shared by client and server)

```ts
type DemandRecord = {
  language: string;                 // detected, e.g. "sw", "hi", "pt"
  country: string | null;           // ISO 3166, guessed or user-chosen
  channel: "sms" | "email" | "whatsapp" | "letter" | "bill" | "other";
  claimedSender: string | null;     // "Kenya Power", "HMRC", "your son"
  amount: { value: number; currency: string } | null;
  payTo: PaymentTarget[];           // paybill/till, UPI handle, Pix key, IBAN, card form, crypto, gift card
  links: string[];
  phoneNumbers: string[];
  deadline: string | null;          // ISO date
  lineItems: { label: string; quantity?: number; unitPrice?: number; amount: number }[];
  meterReadings?: { previous: number; current: number; estimated: boolean };
  asks: ("pay" | "click" | "share_otp" | "share_card" | "call_back" | "reply" | "install_app")[];
};

type Evidence = {
  id: string;                       // "E3"
  kind: "link" | "official_match" | "math" | "pattern" | "sceptic";
  finding: string;                  // "Domain registered 4 days ago"
  weight: number;                   // signed, + towards scam, - towards genuine
  source?: string;                  // URL or dataset that proves it
  raw?: unknown;                    // tool response kept for the trace
};

type Verdict = {
  label: "scam" | "genuine_incorrect" | "genuine" | "unsure";
  confidence: number;               // 0..1, from the scorer
  reasons: string[];                // evidence ids, strongest first
};

type ActionDraft = {
  id: string;
  type: "report_fraud" | "warn_family" | "dispute" | "reply" | "calendar" | "follow_up";
  body: string;
  target?: string;                  // portal URL or recipient label, from the authority pack only
  status: "pending_approval" | "approved" | "rejected" | "edited";
};
```

## The deep mechanism (what the 35% is really for)

Past winners each had one well-explained engineering idea. Ours is the **evidence ledger with a computed verdict**.

1. Facts enter the system only through tools, each one recorded with a source.
2. The verdict is a deterministic function of evidence weights, so no prompt, injected or otherwise, can flip it.
3. Every sentence the user reads must cite ledger ids, and a checker enforces this before display.
4. Every action target (portal URL, regulator) comes from the curated authority pack, never from the model or the message.
5. The whole case is a durable workflow, so it survives restarts, resumes after approval and wakes up for follow-ups.

This makes the system auditable, testable and resistant to prompt injection, which is exactly where the judge comment on CrossBeam said hackathon builds usually fall short.

## Failure handling

| Failure | Handling |
|---|---|
| Model rate limit or 5xx | SDK retries, then per-step retry with backoff and jitter, then fallback to a second provider |
| Model returns invalid JSON | Schema validation, one repair retry, then the step fails visibly and the case shows "unsure" |
| Evidence tool down or slow | Per-tool timeout (3 seconds), recorded as "check unavailable" evidence with zero weight, verdict confidence lowered |
| Explainer cites unknown evidence | Rejected, one retry, then a template explanation built directly from the ledger |
| Prompt injection in content | Reader has no tools and fixed output, verdict is computed, injection attempt itself becomes evidence |
| Duplicate submission | Case id from a content hash, so a repeat returns the stored case |
| Cost runaway | Per-case token budget, daily spend cap stored in the database, per-IP rate limit, Turnstile |
| Process restart mid-case | Workflow steps are durable and idempotent, keyed by case id plus step name |
| Total model outage during judging | Demo mode replays recorded cases with a visible "replay" badge |
