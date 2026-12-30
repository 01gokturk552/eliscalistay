export type CommissionCover = {
  tone: string;
  accent: string;
  kicker: string;
  roman: string;
};

const coverMap: Record<string, CommissionCover> = {
  kriminoloji: { tone: "#eef6ff", accent: "#06142e", kicker: "Suç & Adli Analiz", roman: "I" },
  felsefe: { tone: "#e0f2fe", accent: "#0284c7", kicker: "Akıl & Etik", roman: "II" },
  noropsikoloji: { tone: "#f0f9ff", accent: "#0ea5e9", kicker: "Beyin & Biliş", roman: "III" },
  sosyoloji: { tone: "#e6f4ff", accent: "#0c2650", kicker: "Toplum & Kimlik", roman: "IV" },
  siyaset: { tone: "#eef6ff", accent: "#06142e", kicker: "İktidar & Temsil", roman: "V" },
  hukuk: { tone: "#dff2ff", accent: "#0284c7", kicker: "Adalet & Norm", roman: "VI" },
  teoloji: { tone: "#f0f8ff", accent: "#0c2650", kicker: "İnanç & Anlam", roman: "VII" },
  sanat: { tone: "#e0f2fe", accent: "#0ea5e9", kicker: "Estetik & İfade", roman: "VIII" },
  medya: { tone: "#eef8ff", accent: "#0284c7", kicker: "Dijital Kültür", roman: "IX" },
  antropoloji: { tone: "#e6f4ff", accent: "#06142e", kicker: "İnsan & Kültür", roman: "X" },
  ekonomi: { tone: "#dff2ff", accent: "#0c2650", kicker: "Piyasa & Toplum", roman: "XI" },
  tarih: { tone: "#f0f9ff", accent: "#0284c7", kicker: "Hafıza & Zaman", roman: "XII" },
};

const fallbackCover: CommissionCover = {
  tone: "#eef8ff",
  accent: "#06142e",
  kicker: "Akademik Komite",
  roman: "·",
};

export function getCommissionCover(slug: string): CommissionCover {
  return coverMap[slug] || fallbackCover;
}
