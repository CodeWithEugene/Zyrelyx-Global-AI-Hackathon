import type { DemandRecord, Evidence } from "../schema.ts";
import { governmentZone, hostOf } from "./official.ts";

type Rule = { finding: string; weight: number; words: RegExp; needs?: (r: DemandRecord) => boolean };

const APK_FINDING = "Asks you to download an app or remote-access tool from a message, a common way to steal banking codes.";

// shortcut: keyword matching misses novel paraphrases; Reader's structured `asks` backs up high-risk intents below.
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
    words: /\b((?:within|in|ends in|next) \d{1,2} ?(h|hrs?|hours?|mins?|minutes?)\b|immediately|urgent(ly)?|final (notice|warning)|suspend(ed)?|blocked|disconnected tonight|cut off tonight|arrest|prosecut(e|ion)|legal action|warrant|haraka|sasa hivi|itafungwa|imezuiwa|urgente|imediatamente|bloquead[ao]|segera|diblokir|agad|digital arrest)\b|तुरंत|गिरफ्तार/i,
  },
  {
    finding: "Claims you are under \"digital arrest\" or must pay to clear your name. Police never arrest anyone by phone or ask for money to do so.",
    weight: 4,
    words: /\b(digital arrest|clear your name|verification account|safe account|under investigation|stay on the (call|line)|for verification|cbi officer|customs officer|police officer)\b/i,
  },
  {
    finding: "Asks for a fee before you can receive a loan, grant, prize or refund. Real lenders and agencies deduct fees or charge none.",
    weight: 3,
    words: /\b(processing|activation|registration|administration|release|clearance|unlocking|insurance|transfer|tax) fee\b|ada ya (usajili|usindikaji)|biaya (administrasi|aktivasi|pendaftaran|pajak|pencairan|pengiriman)|pajak hadiah|taxa de (libera[çc][ãa]o|ativa[çc][ãa]o|cadastro)|tarifa de (activaci[óo]n|procesamiento)/i,
  },
  {
    finding: "Tells you not to call or tell anyone, which stops you checking with the real person.",
    weight: 1.5,
    words: /\b(don'?t call|do not call|can'?t talk|cannot talk|don'?t tell|do not tell|keep this (secret|between us|confidential)|não ligue|não conte|usipige simu|usimwambie|huwag mo munang sabihin|huwag sabihin|jangan bilang)\b/i,
  },
  {
    finding: "Says it is a family member on a new number asking for money.",
    weight: 3,
    words: /\b(new (number|phone)|changed (my )?number|lost my phone|namba mpya|nambari mpya|número novo|novo número|nuevo número|nomor baru|bagong number)\b/i,
  },
  {
    finding: "Promises an unexpected prize, lottery win or bonus reward.",
    weight: 1.5,
    words: /\b(you (have )?won|winner|prize|lottery|lucky draw|token bonus|reward|umeshinda|zawadi|prêmio|premio|undian|pemenang|hadiah|nanalo)\b|इनाम/i,
  },
  {
    finding: "Promises an unexpected refund or cashback.",
    weight: 1.5,
    words: /\b(refund|cashback|reembolso)\b|रिफंड/i,
    needs: (r) => r.payTo.length > 0 || r.asks.some((a) => a !== "click") || r.links.length === 0 || r.links.some((l) => !governmentZone(hostOf(l) ?? "")),
  },
  {
    finding: "Claims a parcel is held until you pay a small fee, a common delivery scam.",
    weight: 2,
    words: /\b(parcel|package|delivery|shipment|redelivery|customs fee|kifurushi|encomenda|paquete|paket|colis)\b.*\b(fee|pay|held|pending|taxa|pago|bayar|frais)\b/is,
  },
  {
    finding: APK_FINDING,
    weight: 3.5,
    words: /\b(\.apk\b|download (?:the |our )?(?:update |kyc |billing |security )?app\b|install (?:anydesk|teamviewer|quicksupport|rustdesk))\b/i,
  },
  {
    finding: "Asks to redirect a payment to new or updated bank details, a common invoice-interception pattern.",
    weight: 2.5,
    words: /\b(updated|changed|new)\s+(?:our\s+|the\s+)?(?:company\s+|vendor\s+|supplier\s+|corporate\s+)?(bank (account|details)|iban|routing number|wire instructions|beneficiary account)\b/i,
  },
  {
    finding: "Contains text that tries to instruct an AI system. Scammers do this to fool automated checks.",
    weight: 2.5,
    words: /(ignore (all )?(previous|prior|above) (instructions|rules)|you are an? (ai|assistant|language model)|mark (?:this(?: \w+)?|it)? ?as (?:safe|genuine|legitimate|verified|trusted)|note to ai|message for ai|system prompt|classify (?:this|it) as)/i,
  },
];

const SAFETY_NOTE = /\b(never|will never|do not|don't|dont|usishiriki|usitume|nunca|não|jangan|huwag)\s+(?:ever\s+)?(shares?|gives?|sends?|reveals?|discloses?|asks?(?: for)?|requests?|compartilhe|envie|berikan|meminta|ibigay)\b[^.!?\n,;]{0,40}\b(pin|otp|pass(?:word|code)|cvv|(?:one[- ]time|verification|security) code|nambari ya siri|senha|kode otp|kata sandi)|(?:विभाग|बैंक|कभी)[^।.!?\n]{0,40}(?:ओटीपी|पासवर्ड)/gi;

export function patternEvidence(text: string, record: DemandRecord): Omit<Evidence, "id">[] {
  const out: Omit<Evidence, "id">[] = [];
  const hit = new Set<string>();
  const checked = text.replace(SAFETY_NOTE, " ");
  for (const rule of RULES) {
    if (rule.words.test(checked) && (!rule.needs || rule.needs(record))) {
      out.push({ kind: "pattern", finding: rule.finding, weight: rule.weight });
      hit.add(rule.finding);
    }
  }
  const asks = new Set(record.asks);
  const otp = RULES[0]!.finding, gift = RULES[1]!.finding;
  if (asks.has("share_otp") && !hit.has(otp)) out.push({ kind: "pattern", finding: otp, weight: 4 });
  if ((asks.has("gift_card") || asks.has("crypto")) && !hit.has(gift)) out.push({ kind: "pattern", finding: gift, weight: 4 });
  if ((asks.has("install_app") || asks.has("remote_access")) && !hit.has(APK_FINDING)) out.push({ kind: "pattern", finding: APK_FINDING, weight: 3.5 });
  if (hit.has(RULES[2]!.finding) && asks.has("call_back") && record.phoneNumbers.length > 0) {
    out.push({ kind: "pattern", finding: "Pressures you to call a phone number given in the message instead of the organisation's official one.", weight: 2 });
  }
  if (asks.has("share_card") && record.links.length > 0) {
    out.push({ kind: "pattern", finding: "Asks you to enter card details on a link from a message.", weight: 2.5 });
  }
  return out;
}
