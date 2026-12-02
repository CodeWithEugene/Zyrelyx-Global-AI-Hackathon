// Shared data shapes. The client imports these types too (type-only), so this file has no runtime deps.

export type Channel = "sms" | "email" | "whatsapp" | "letter" | "bill" | "other";
export type Ask = "pay" | "click" | "share_otp" | "share_card" | "call_back" | "reply" | "install_app" | "gift_card" | "crypto";

export type PaymentTarget = {
  kind: "paybill" | "till" | "mobile_number" | "upi" | "pix" | "bank_account" | "card_form" | "crypto" | "gift_card" | "other";
  value: string;
  accountName: string | null;
};

export type DemandRecord = {
  language: string; // ISO 639-1 of the message
  country: string | null; // ISO 3166-1 alpha-2, guessed from content
  channel: Channel;
  claimedSender: string | null;
  amount: { value: number; currency: string } | null;
  payTo: PaymentTarget[];
  links: string[];
  phoneNumbers: string[];
  emails: string[];
  deadline: string | null; // ISO date
  lineItems: { label: string; amount: number }[];
  statedTotal: number | null;
  meter: { previous: number; current: number; rate: number | null; charged: number | null } | null;
  asks: Ask[];
  summary: string; // one neutral sentence in English
};

export type EvidenceKind = "link" | "pattern" | "official" | "math" | "sceptic" | "system";

export type Evidence = {
  id: string; // "E1"
  kind: EvidenceKind;
  finding: string;
  weight: number; // + towards scam, - towards genuine; math errors carry 0 here and set `mathError`
  mathError?: boolean;
  source?: string;
};

export type VerdictLabel = "scam" | "genuine_incorrect" | "genuine" | "unsure";

export type Verdict = {
  label: VerdictLabel;
  confidence: number; // 0..1
  score: number; // net evidence weight
  reasons: string[]; // evidence ids, strongest first
};

export type Explanation = {
  language: string;
  headline: string;
  sentences: { text: string; evidence: string[] }[];
  deadline: string | null;
  templated: boolean; // true when the model output failed the citation check
};

export type ActionType = "report_fraud" | "warn_family" | "dispute" | "reply" | "calendar" | "follow_up";

export type ActionDraft = {
  id: string;
  type: ActionType;
  title: string;
  body: string;
  target: string | null; // only from the authority pack
  status: "pending_approval" | "approved" | "rejected";
};

export const VERDICT_LABELS: Record<VerdictLabel, string> = {
  scam: "Scam",
  genuine_incorrect: "Real, but the amount looks wrong",
  genuine: "Looks genuine",
  unsure: "Not sure yet",
};
