export type CommissionCover = {
  tone: string;
  accent: string;
  kicker: string;
  roman: string;
};

const coverMap: Record<string, CommissionCover> = {
  "mars-2050": {
    tone: "#f7f5f2",
    accent: "#9a7b4f",
    kicker: "Gelecek & Uzay",
    roman: "I",
  },
  matrix: {
    tone: "#f4f4f5",
    accent: "#3f3f46",
    kicker: "Felsefe & Yapay Zekâ",
    roman: "II",
  },
  uluslararasi: {
    tone: "#f5f6f7",
    accent: "#52525b",
    kicker: "Diplomasi & Küresel Düzen",
    roman: "III",
  },
  siyaset: {
    tone: "#f7f6f3",
    accent: "#856a44",
    kicker: "Siyaset & Yönetişim",
    roman: "IV",
  },
  hukuk: {
    tone: "#f6f5f3",
    accent: "#9a7b4f",
    kicker: "Adalet & İnsan Hakları",
    roman: "V",
  },
  ekonomi: {
    tone: "#f5f6f4",
    accent: "#5c5346",
    kicker: "Finans & Politikalar",
    roman: "VI",
  },
  "black-mirror": {
    tone: "#f3f4f6",
    accent: "#27272a",
    kicker: "Bilim & İnovasyon",
    roman: "VII",
  },
  toplum: {
    tone: "#f8f6f4",
    accent: "#7c6852",
    kicker: "Sosyoloji & Psikoloji",
    roman: "VIII",
  },
  kultur: {
    tone: "#f6f5f6",
    accent: "#8c7250",
    kicker: "Sanat & Entelektüel Miras",
    roman: "IX",
  },
};

const fallbackCover: CommissionCover = {
  tone: "#f6f6f5",
  accent: "#9a7b4f",
  kicker: "Akademik Komisyon",
  roman: "·",
};

export function getCommissionCover(slug: string): CommissionCover {
  return coverMap[slug] || fallbackCover;
}
