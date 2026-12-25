export const OFFICIAL_EMAILS = {
  event: {
    unit: "Etkinlik Yönetimi",
    address: "elisulusalforumgeneliletişim@gmail.com",
    description:
      "Etkinlikle ilgili genel sorular, delege ve delegasyon süreçleri, program, tarih, konum ve organizasyon konuları.",
  },
  hr: {
    unit: "İnsan Kaynakları",
    address: "elisulusalforuminsankaynaklarıiletişim@gmail.com",
    description:
      "Ekip başvuruları, başvuru kabul ve ret bildirimleri, mülakat/değerlendirme süreçleri ve ekip içi sorumluluklar.",
  },
  finance: {
    unit: "Finans Ekibi",
    address: "elisulusalforumfinansiletişim@gmail.com",
    description:
      "Sponsorluk görüşmeleri, teklif ve iş birlikleri, ödeme, ücret ve finansal süreçlere ilişkin yazışmalar.",
  },
} as const;

export const OFFICIAL_EMAIL_LIST = [
  OFFICIAL_EMAILS.event,
  OFFICIAL_EMAILS.hr,
  OFFICIAL_EMAILS.finance,
] as const;
