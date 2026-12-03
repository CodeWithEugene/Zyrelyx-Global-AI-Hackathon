# Phase 1 Data Model: SecondLook Canonical Entities

**Date**: 2026-12-03 | **Spec**: [spec.md](./spec.md)

## 1. `Case` (D1 `cases` table & API response)

| Field (`Entity.field`) | Type & Constraints | Validation / Rules |
|---|---|---|
| `Case.id` | `string`, `20..36` hex/slug chars, PK | Deterministic SHA-256 over `redactedText \| fullFileSha256 \| language \| country` for normal checks; session-isolated ID for sample forks. |
| `Case.status` | `"running" \| "waiting_approval" \| "following_up" \| "done" \| "failed"` | Required state machine status. |
| `Case.input_text` | `string`, `1..8000` chars | Redacted via `redact()` before storage; `"(attachment)"` when text empty. |
| `Case.language` | `string`, `^[a-z]{2}$`, default `"en"` | Target ISO 639-1 language for `Explanation` and `ActionDraft` text. |
| `Case.country` | `string \| null`, `^[A-Z]{2}$` or `null` | Optional ISO 3166-1 alpha-2 recipient country override. |
| `Case.record` | `DemandRecord \| null` | JSON-serialized Reader output. |
| `Case.verdict` | `Verdict \| null` | JSON-serialized deterministic scorer output (`confidence` rounded to 2 decimals `0.00..0.97`). |
| `Case.explanation` | `Explanation \| null` | JSON-serialized verified explanation (`sentences` each citing `>=1` valid `EvidenceItem.id`). |
| `Case.follow_up_at` | `string \| null` (ISO datetime) | Populated only while `status === "following_up"`. |

## 2. `DemandRecord` (Quarantined Reader Output)

| Field (`Entity.field`) | Type & Constraints | Validation / Rules |
|---|---|---|
| `DemandRecord.claimedSender` | `string \| null`, max `200` chars | Organization or person the message claims to come from. |
| `DemandRecord.claimedCategory` | `"tax" \| "utility" \| "bank" \| "delivery" \| "government_fine" \| "telecom" \| "healthcare" \| "family" \| "invoice" \| "other"` | Required enum. |
| `DemandRecord.amount` | `number \| null` | Numeric amount demanded or offered. |
| `DemandRecord.currency` | `string \| null`, max `12` chars | ISO code or local symbol (`KSh`, `₹`, `R$`, `£`, `$`, etc.). |
| `DemandRecord.payTo` | `PayTarget[]` | Array of `{ kind: "paybill" \| "till" \| "upi" \| "pix" \| "iban" \| "account" \| "phone" \| "url" \| "crypto" \| "gift_card" \| "other", value: string, accountRef: string \| null }`. |
| `DemandRecord.deadline` | `string \| null` | `YYYY-MM-DD` when calendar date stated, otherwise `null` (relative urgency stays in text/patterns). |
| `DemandRecord.links` | `string[]`, max `10` evaluated (`<=5` network probed) | Verbatim URLs present in text or attachment. |
| `DemandRecord.phoneNumbers` | `string[]` | Verbatim callback/sender numbers. |
| `DemandRecord.bill` | `BillMath \| null` | Optional `{ lineItems: { description, amount }[], statedTotal, meter: { prev, curr, units, rate, charged } \| null }`. |
| `DemandRecord.asks` | `("credentials_or_otp" \| "gift_card_or_crypto" \| " secrecy" \| "install_app" \| "remote_access" \| "urgent_payment" \| "click_link")[]` | Normalized behavioral signals extracted by Reader. |
| `DemandRecord.summary` | `string`, `1..400` chars | One neutral English sentence summarizing the message. |
| `DemandRecord.extractedText` | `string`, `0..6000` chars | Verbatim visible transcript from attached image/PDF (`""` when text-only), redacted via `redact()` before downstream use. |

## 3. `EvidenceItem` (D1 `evidence` table)

| Field (`Entity.field`) | Type & Constraints | Validation / Rules |
|---|---|---|
| `EvidenceItem.id` | `string`, `^E[1-9]\d*$` | Unique within `case_id` (`PRIMARY KEY (case_id, id)`). |
| `EvidenceItem.kind` | `"link" \| "official" \| "pattern" \| "math" \| "sceptic" \| "system"` | Required category. |
| `EvidenceItem.finding` | `string`, `1..500` chars | Plain factual statement with zero leaked prompt instructions. |
| `EvidenceItem.weight` | `number`, `-5.0..+5.0` | Positive pushes toward `scam`; negative pushes toward `genuine`; `0` informational/math. |
| `EvidenceItem.source` | `string \| null` | Official URL, `"math-error"` sentinel for arithmetic discrepancy, or `null`. |

## 4. `ActionDraft` (D1 `actions` table)

| Field (`Entity.field`) | Type & Constraints | Validation / Rules |
|---|---|---|
| `ActionDraft.id` | `string`, `^A[1-9]\d*$` | Unique within `case_id`. |
| `ActionDraft.type` | `"report_fraud" \| "warn_family" \| "dispute" \| "reply" \| "calendar" \| "follow_up"` | Determined by deterministic `plannedActions()`, never invented by LLM. |
| `ActionDraft.title` | `string`, `1..160` chars | Short action heading in `Case.language`. |
| `ActionDraft.body` | `string`, `1..4000` chars | Sanitized via `stripForeignContacts()` on both initial creation and follow-up escalation. |
| `ActionDraft.target` | `string \| null` | Official channel URL/shortcode strictly from `CountryAuthorityPack`, or `null`. |
| `ActionDraft.status` | `"pending_approval" \| "approved" \| "rejected"` | Defaults to `"pending_approval"`; transitions once via `POST /api/cases/:id/actions/:aid`. |

## 5. `WorkflowStepLog` (D1 `steps` table)

| Field (`Entity.field`) | Type & Constraints | Validation / Rules |
|---|---|---|
| `WorkflowStepLog.name` | `string` | Step identifier (`read`, `check links`, `check patterns, official details and arithmetic`, `sceptic review`, `explain`, `draft actions`, `follow up`). |
| `WorkflowStepLog.status` | `"ok" \| "failed"` | Step completion state. |
| `WorkflowStepLog.detail` | `string`, `0..1000` chars | Human-readable step note (such as follow-up resolution/escalation summary), rendered in UI when non-empty. |
| `WorkflowStepLog.ms` | `integer >= 0` | Wall-clock duration in milliseconds. |
| `WorkflowStepLog.tokens_in` / `tokens_out` | `integer >= 0` | Cumulative Anthropic input/output tokens. |
| `WorkflowStepLog.cost_usd` | `number >= 0` | Calculated step model cost in USD. |
