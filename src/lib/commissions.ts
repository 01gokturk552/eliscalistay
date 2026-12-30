import type { Commission } from "@/lib/content-types";

export const defaultCommissions: Commission[] = [
  {
    id: "1",
    slug: "kriminoloji",
    name: "Kriminoloji",
    description: "Suç olgusu, toplumsal nedenleri, adli analiz ve ceza politikaları üzerine sorgulayıcı tartışmalar.",
    presidentName: "",
    topics: ["Suç Sosyolojisi", "Adli Analiz", "Ceza Politikaları"],
    sortOrder: 1,
    visible: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "2",
    slug: "felsefe",
    name: "Felsefe",
    description: "Bilgi, varlık, etik ve insan aklının sınırlarını eleştirel bakış açısıyla yeniden sorgulayan masa.",
    presidentName: "",
    topics: ["Epistemoloji", "Etik", "Varlık Felsefesi"],
    sortOrder: 2,
    visible: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "3",
    slug: "noropsikoloji",
    name: "Nöropsikoloji",
    description: "Beyin, biliş, karar alma süreçleri ve insan davranışlarının biyolojik temelleri.",
    presidentName: "",
    topics: ["Bilişsel Süreçler", "Karar Alma", "Bilinç"],
    sortOrder: 3,
    visible: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "4",
    slug: "sosyoloji",
    name: "Sosyoloji",
    description: "Toplumsal yapılar, kimlik, eşitsizlik ve modern dünyadaki kültürel dönüşümler.",
    presidentName: "",
    topics: ["Toplumsal Yapı", "Kimlik", "Modernleşme"],
    sortOrder: 4,
    visible: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "5",
    slug: "siyaset",
    name: "Siyaset",
    description: "İktidar, temsil, demokrasi, devlet teorileri ve çağdaş siyaset gündeminin analizi.",
    presidentName: "",
    topics: ["İktidar & Temsil", "Demokrasi", "Siyaset Teorisi"],
    sortOrder: 5,
    visible: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "6",
    slug: "hukuk",
    name: "Hukuk",
    description: "Adalet kavramı, hukuk devleti, temel hak ve özgürlükler ile normların sorgulanması.",
    presidentName: "",
    topics: ["Hukuk Felsefesi", "Temel Haklar", "Adalet"],
    sortOrder: 6,
    visible: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "7",
    slug: "teoloji",
    name: "Teoloji",
    description: "İnanç sistemleri, kutsal metin yorumları, din-toplum ilişkisi ve anlam arayışı.",
    presidentName: "",
    topics: ["Din Felsefesi", "İnanç Sistemleri", "Hermeneutik"],
    sortOrder: 7,
    visible: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "8",
    slug: "sanat",
    name: "Sanat",
    description: "Estetik, yaratıcılık, sanatın toplumsal işlevi ve çağdaş ifade biçimleri.",
    presidentName: "",
    topics: ["Estetik", "Sanat Eleştirisi", "Çağdaş Sanat"],
    sortOrder: 8,
    visible: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "9",
    slug: "medya",
    name: "Medya",
    description: "Dijital kültür, algoritma etkisi, bilgi kirliliği ve modern iletişim pratikleri.",
    presidentName: "",
    topics: ["Dijital Medya", "Algoritmalar", "Hakikat Sonrası"],
    sortOrder: 9,
    visible: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "10",
    slug: "antropoloji",
    name: "Antropoloji",
    description: "İnsan kültürleri, topluluk pratikleri, evrimsel süreçler ve kültürel çeşitlilik.",
    presidentName: "",
    topics: ["Kültürel Çeşitlilik", "Etnografi", "İnsan & Kültür"],
    sortOrder: 10,
    visible: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "11",
    slug: "ekonomi",
    name: "Ekonomi",
    description: "Piyasalar, gelir dağılımı, kalkınma modelleri ve ekonomik kararların toplumsal etkileri.",
    presidentName: "",
    topics: ["Davranışsal Ekonomi", "Eşitsizlik", "Kalkınma"],
    sortOrder: 11,
    visible: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "12",
    slug: "tarih",
    name: "Tarih",
    description: "Tarihsel kırılma anları, kolektif hafıza ve geçmişin günümüzü şekillendirme biçimi.",
    presidentName: "",
    topics: ["Tarih Yazımı", "Kolektif Hafıza", "Kırılma Noktaları"],
    sortOrder: 12,
    visible: true,
    createdAt: "",
    updatedAt: "",
  },
];

export const defaultCommissionNames = defaultCommissions.map((c) => c.name);

const oldPlaceholderSlugs = [
  "ab-turkiye-iliskileri",
  "adalet-ve-yargi-bagimsizligi",
  "hukuk-ve-anayasal-duzen",
  "guvenlik-ve-savunma-politikalari",
  "siyasi-ekonomi-ve-ideolojik-akimlar",
  "iklim-politikalari-ve-cevre-hukuku",
  "dijital-hukuk-ve-yapay-zeka",
  "bilim-arastirma-ve-yenilik-politikalari",
  "turizm-ekonomisi-ve-bolgesel-kalkinma",
  "mars-2050",
  "matrix",
  "uluslararasi",
  "black-mirror",
  "toplum",
  "kultur",
  "soguk-savas",
];

let commissionsSynced = false;

export async function ensureCurrentCommissions(
  sql: (strings: TemplateStringsArray, ...values: unknown[]) => Promise<unknown[]>,
) {
  if (commissionsSynced) return;
  try {
    for (const c of defaultCommissions) {
      await sql`
        INSERT INTO commissions (slug, name, description, president_name, presidents, topics, sort_order, visible)
        VALUES (
          ${c.slug},
          ${c.name},
          ${c.description},
          ${c.presidentName || ""},
          '[]'::jsonb,
          ${JSON.stringify(c.topics)}::jsonb,
          ${c.sortOrder},
          true
        )
        ON CONFLICT (slug) DO NOTHING
      `;
    }

    await sql`
      UPDATE commissions
      SET visible = false, updated_at = now()
      WHERE slug = ANY(${oldPlaceholderSlugs}) AND visible = true
    `;

    commissionsSynced = true;
  } catch (error) {
    console.error("Failed to sync updated commission names.", error);
  }
}
