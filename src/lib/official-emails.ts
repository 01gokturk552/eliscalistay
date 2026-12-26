export type OfficialEmailUnit = {
  unit: string;
  address: string;
  addresses: readonly string[];
  description: string;
};

export const OFFICIAL_EMAILS = {
  event: {
    unit: "Genel İletişim",
    address: "info@elisulusalforum.com.tr",
    addresses: [
      "info@elisulusalforum.com.tr",
      "geneliletisim@elisulusalforum.com.tr",
    ],
    description:
      "Etkinlikle ilgili genel sorular, delege ve delegasyon süreçleri, program, tarih ve konum bilgileri.",
  },
  finance: {
    unit: "Finans Ekibi",
    address: "finans@elisulusalforum.com.tr",
    addresses: ["finans@elisulusalforum.com.tr"],
    description:
      "Sponsorluk görüşmeleri, teklif ve iş birlikleri, ödeme, ücret ve finansal süreçlere ilişkin yazışmalar.",
  },
  hr: {
    unit: "İnsan Kaynakları",
    address: "insankaynaklari@elisulusalforum.com.tr",
    addresses: ["insankaynaklari@elisulusalforum.com.tr"],
    description:
      "Ekip başvuruları, başvuru kabul ve ret bildirimleri, mülakat/değerlendirme süreçleri ve ekip içi sorumluluklar.",
  },
  organization: {
    unit: "Organizasyon Ekibi",
    address: "organizasyon@elisulusalforum.com.tr",
    addresses: ["organizasyon@elisulusalforum.com.tr"],
    description:
      "Saha koordinasyonu, operasyonel süreçler, lojistik planlama ve organizasyonel yazışmalar.",
  },
} as const;

export const OFFICIAL_EMAIL_LIST: readonly OfficialEmailUnit[] = [
  OFFICIAL_EMAILS.event,
  OFFICIAL_EMAILS.finance,
  OFFICIAL_EMAILS.hr,
  OFFICIAL_EMAILS.organization,
] as const;
