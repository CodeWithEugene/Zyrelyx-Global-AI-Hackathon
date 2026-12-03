export type Channel = "sms" | "email" | "whatsapp" | "letter" | "bill" | "other";
export type Ask = "pay" | "click" | "share_otp" | "share_card" | "call_back" | "reply" | "install_app" | "remote_access" | "gift_card" | "crypto";

export type PaymentTarget = {
  kind: "paybill" | "till" | "mobile_number" | "upi" | "pix" | "bank_account" | "card_form" | "crypto" | "gift_card" | "other";
  value: string;
  accountName: string | null;
};

export type DemandRecord = {
  language: string;
  country: string | null;
  channel: Channel;
  claimedSender: string | null;
  amount: { value: number; currency: string } | null;
  payTo: PaymentTarget[];
  links: string[];
  phoneNumbers: string[];
  emails: string[];
  deadline: string | null;
  lineItems: { label: string; amount: number }[];
  statedTotal: number | null;
  meter: { previous: number; current: number; rate: number | null; charged: number | null } | null;
  asks: Ask[];
  summary: string;
  extractedText?: string;
};

export type EvidenceKind = "link" | "pattern" | "official" | "math" | "sceptic" | "system";

export type Evidence = {
  id: string;
  kind: EvidenceKind;
  finding: string;
  weight: number;
  mathError?: boolean;
  source?: string;
};

export type VerdictLabel = "scam" | "genuine_incorrect" | "genuine" | "unsure";

export type Verdict = {
  label: VerdictLabel;
  confidence: number;
  score: number;
  reasons: string[];
};

export type Explanation = {
  language: string;
  headline: string;
  sentences: { text: string; evidence: string[] }[];
  deadline: string | null;
  templated: boolean;
};

export type ActionType = "report_fraud" | "warn_family" | "dispute" | "reply" | "calendar" | "follow_up";

export type ActionDraft = {
  id: string;
  type: ActionType;
  title: string;
  body: string;
  target: string | null;
  status: "pending_approval" | "approved" | "rejected";
};
