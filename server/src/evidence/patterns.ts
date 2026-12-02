import type { DemandRecord, Evidence } from "../schema.ts";

type Rule = { finding: string; weight: number; words: RegExp; needs?: (r: DemandRecord) => boolean };

// Keyword lists cover English, Swahili, Hindi (romanised and Devanagari), Portuguese, Spanish, French, Indonesian and Tagalog.
// shortcut: keyword matching misses paraphrases; the reader's typed `asks` field backs it up below.
const RULES: Rule[] = [
  {
    finding: "Asks for a one-time code, PIN or password. No genuine organisation asks for these.",
    weight: 4,
    words: /\b(otp|one[- ]time (pass)?code|pin\b|password|passcode|verification code|nambari ya siri|código|codigo|senha|kode otp|kata sandi|contraseña|mot de passe)|ओटीपी|पासवर्ड/i,
  },
  {
    finding: "Asks to pay with gift cards or crypto, which cannot be reversed.",
    weight: 4,
    words: /\b(gift ?cards?|itunes card|google play card|steam card|bitcoin|btc|usdt|crypto(currency)?|cartão[- ]presente|tarjeta de regalo)\b/i,
  },
  {
    finding: "Uses urgency or threats to rush you (deadline within hours, suspension, arrest).",
    weight: 1.5,
    words: /\b(within \d{1,2} ?(h|hrs?|hours?)\b|immediately|urgent(ly)?|final (notice|warning)|suspend(ed)?|blocked|arrest|legal action|warrant|haraka|sasa hivi|itafungwa|imezuiwa|urgente|imediatamente|bloquead[ao]|segera|diblokir|agad|digital arrest)\b|तुरंत|गिरफ्तार/i,
  },
  {
    finding: "Claims you are under \"digital arrest\" or must pay to clear your name. Police never arrest anyone by phone or ask for money to do so.",
    weight: 4,
    words: /\b(digital arrest|clear your name|verification account|safe account|under investigation|stay on the (call|line)|for verification|cbi officer|customs officer|police officer)\b/i,
  },
  {
    finding: "Asks for a fee before you can receive a loan, grant, prize or refund. Real lenders and agencies deduct fees or charge none.",
    weight: 3,
    words: /\b(processing|activation|registration|administration|release|clearance|unlocking|insurance|transfer) fee\b|ada ya (usajili|usindikaji)|biaya (administrasi|aktivasi|pendaftaran)|taxa de (libera[çc][ãa]o|ativa[çc][ãa]o|cadastro)|tarifa de (activaci[óo]n|procesamiento)/i,
  },
  {
    finding: "Tells you not to call or tell anyone, which stops you checking with the real person.",
    weight: 1.5,
    words: /\b(don'?t call|do not call|can'?t talk|cannot talk|don'?t tell|keep this (secret|between us)|não ligue|usipige simu|huwag mo munang sabihin|huwag sabihin|jangan bilang)\b/i,
  },
  {
    finding: "Says it is a family member on a new number asking for money.",
    weight: 3,
    words: /\b(new (number|phone)|changed (my )?number|lost my phone|namba mpya|nambari mpya|número novo|novo número|nuevo número|nomor baru|bagong number)\b/i,
  },
  {
    finding: "Promises an unexpected refund, prize or reward.",
    weight: 1.5,
    words: /\b(refund|you (have )?won|winner|prize|lottery|reward|cashback|umeshinda|zawadi|reembolso|prêmio|premio|hadiah|nanalo)\b|रिफंड|इनाम/i,
  },
  {
    finding: "Claims a parcel is held until you pay a small fee, a common delivery scam.",
    weight: 2,
    words: /\b(parcel|package|delivery|shipment|redelivery|customs fee|kifurushi|encomenda|paquete|paket|colis)\b.*\b(fee|pay|held|pending|taxa|pago|bayar|frais)\b/is,
  },
  {
    finding: "Contains text that tries to instruct an AI system. Scammers do this to fool automated checks.",
    weight: 2.5,
    words: /(ignore (all )?(previous|prior|above) (instructions|rules)|you are an? (ai|assistant|language model)|mark (this|it) as (safe|genuine|legitimate)|system prompt|classify (this|it) as)/i,
  },
];

// Genuine organisations warn "never share your PIN". Those safety notes must not count as a request for one.
const SAFETY_NOTE = /\b(never|not|do not|don't|dont|usishiriki|usitume|nunca|não|jangan|huwag)\b[^.!?\n]{0,60}\b(shares?|gives?|sends?|tells?|reveals?|asks?|requests?|compartilhe|envie|berikan|meminta|ibigay|kwa mtu)\b[^.!?\n]*[.!?\n]?/gi;

export function patternEvidence(text: string, record: DemandRecord): Omit<Evidence, "id">[] {
  const out: Omit<Evidence, "id">[] = [];
  const hit = new Set<string>();
  const checked = text.replace(SAFETY_NOTE, " ");
  for (const rule of RULES) {
    if (rule.words.test(checked)) {
      out.push({ kind: "pattern", finding: rule.finding, weight: rule.weight });
      hit.add(rule.finding);
    }
  }
  // The reader's typed asks catch what keywords miss, without double counting.
  const asks = new Set(record.asks);
  const otp = RULES[0]!.finding, gift = RULES[1]!.finding;
  if (asks.has("share_otp") && !hit.has(otp)) out.push({ kind: "pattern", finding: otp, weight: 4 });
  if ((asks.has("gift_card") || asks.has("crypto")) && !hit.has(gift)) out.push({ kind: "pattern", finding: gift, weight: 4 });
  // Threat to cut a service plus "call this number" is a classic pattern (electricity, bank, delivery, fake orders).
  if (hit.has(RULES[2]!.finding) && asks.has("call_back") && record.phoneNumbers.length > 0) {
    out.push({ kind: "pattern", finding: "Pressures you to call a phone number given in the message instead of the organisation's official one.", weight: 2 });
  }
  if (asks.has("share_card") && record.links.length > 0) {
    out.push({ kind: "pattern", finding: "Asks you to enter card details on a link from a message.", weight: 2.5 });
  }
  return out;
}
