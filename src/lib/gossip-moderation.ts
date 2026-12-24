export type GossipCategory =
  | "itiraf"
  | "ani"
  | "dusunce"
  | "komik"
  | "genel";

export const gossipCategoryLabels: Record<GossipCategory, string> = {
  itiraf: "Anonim İtiraf",
  ani: "Eğlenceli Anı",
  dusunce: "Etkinlik Düşüncesi",
  komik: "Komik Olay",
  genel: "Genel Mesaj",
};

const BLOCKED_WORDS = [
  "amk",
  "aq",
  "mk",
  "sik",
  "siktir",
  "orospu",
  "piç",
  "pic",
  "yarrak",
  "göt",
  "pezevenk",
  "gerizekalı",
  "aptal",
  "salak",
  "mal",
  "oç",
  "şerefsiz",
  "puşt",
  "kahpe",
  "ibne",
  "sürtük",
];

const PHONE_REGEX = /(\+?90[\s-]?)?0?\s?5\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}/;
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const TC_REGEX = /\b[1-9]\d{10}\b/;

export function moderateGossipContent(text: string): {
  ok: boolean;
  reason?: string;
} {
  const cleaned = text.trim();
  if (cleaned.length < 10) {
    return { ok: false, reason: "Paylaşım en az 10 karakter olmalıdır." };
  }
  if (cleaned.length > 600) {
    return { ok: false, reason: "Paylaşım en fazla 600 karakter olabilir." };
  }

  if (PHONE_REGEX.test(cleaned)) {
    return {
      ok: false,
      reason: "Kişisel gizlilik için telefon numarası paylaşılamaz.",
    };
  }
  if (EMAIL_REGEX.test(cleaned)) {
    return {
      ok: false,
      reason: "Kişisel gizlilik için e-posta adresi paylaşılamaz.",
    };
  }
  if (TC_REGEX.test(cleaned)) {
    return {
      ok: false,
      reason: "Kişisel kimlik numarası paylaşılamaz.",
    };
  }

  const lower = cleaned.toLocaleLowerCase("tr-TR");
  const words = lower.split(/[^a-zçğıöşü0-9]+/).filter(Boolean);
  for (const blocked of BLOCKED_WORDS) {
    if (words.includes(blocked)) {
      return {
        ok: false,
        reason: "İçerikte uygunsuz veya hakaret içeren ifade tespit edildi. Lütfen düzenleyin.",
      };
    }
  }

  return { ok: true };
}
