export type OfficialEmailUnit = {
  unit: string;
  address: string;
  addresses: readonly string[];
  description: string;
};

export const OFFICIAL_EMAILS = {
  event: {
    unit: "Genel İletişim",
    address: "eliscalistay@gmail.com",
    addresses: ["eliscalistay@gmail.com"],
    description:
      "Etkinlikle ilgili genel sorular, delege ve delegasyon süreçleri, program, tarih ve konum bilgileri.",
  },
  finance: {
    unit: "Finans Ekibi",
    address: "eliscalistay@gmail.com",
    addresses: ["eliscalistay@gmail.com"],
    description:
      "Sponsorluk görüşmeleri, teklif ve iş birlikleri, ödeme, ücret ve finansal süreçlere ilişkin yazışmalar.",
  },
  hr: {
    unit: "İnsan Kaynakları",
    address: "eliscalistay@gmail.com",
    addresses: ["eliscalistay@gmail.com"],
    description:
      "Ekip başvuruları, başvuru kabul ve ret bildirimleri, mülakat/değerlendirme süreçleri ve ekip içi sorumluluklar.",
  },
  organization: {
    unit: "Organizasyon Ekibi",
    address: "eliscalistay@gmail.com",
    addresses: ["eliscalistay@gmail.com"],
    description:
      "Saha koordinasyonu, operasyonel süreçler, lojistik planlama ve organizasyonel yazışmalar.",
  },
} as const;

export const OFFICIAL_EMAIL_LIST: readonly OfficialEmailUnit[] = [
  OFFICIAL_EMAILS.event,
] as const;
