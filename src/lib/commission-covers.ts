export type CommissionCover = {
  tone: string;
  accent: string;
  kicker: string;
  roman: string;
};

const coverMap: Record<string, CommissionCover> = {
  "mars-2050": {
    tone: "#f5f5f5",
    accent: "#171717",
    kicker: "Gelecek & Uzay",
    roman: "I",
  },
  matrix: {
    tone: "#f2f2f3",
    accent: "#262626",
    kicker: "Felsefe & Yapay Zekâ",
    roman: "II",
  },
  uluslararasi: {
    tone: "#f7f7f7",
    accent: "#0a0a0a",
    kicker: "Diplomasi & Küresel Düzen",
    roman: "III",
  },
  siyaset: {
    tone: "#f4f4f5",
    accent: "#3f3f46",
    kicker: "Siyaset & Yönetişim",
    roman: "IV",
  },
  hukuk: {
    tone: "#f1f1f2",
    accent: "#171717",
    kicker: "Adalet & İnsan Hakları",
    roman: "V",
  },
  ekonomi: {
    tone: "#f6f6f6",
    accent: "#27272a",
    kicker: "Finans & Politikalar",
    roman: "VI",
  },
  "black-mirror": {
    tone: "#efefef",
    accent: "#0a0a0a",
    kicker: "Bilim & İnovasyon",
    roman: "VII",
  },
  toplum: {
    tone: "#f5f5f6",
    accent: "#404040",
    kicker: "Sosyoloji & Psikoloji",
    roman: "VIII",
  },
  kultur: {
    tone: "#f3f3f3",
    accent: "#18181b",
    kicker: "Sanat & Entelektüel Miras",
    roman: "IX",
  },
};

const fallbackCover: CommissionCover = {
  tone: "#f5f5f5",
  accent: "#171717",
  kicker: "Akademik Komisyon",
  roman: "·",
};

export function getCommissionCover(slug: string): CommissionCover {
  return coverMap[slug] || fallbackCover;
}
