import type { Commission } from "@/lib/content-types";

export const defaultCommissions: Commission[] = [
  {
    id: "1",
    slug: "ab-turkiye-iliskileri",
    name: "Avrupa Birliği ve Türkiye İlişkileri Komitesi",
    description: "Avrupa Birliği ve Türkiye arasındaki diplomatik, siyasi ve ekonomik ilişkiler",
    presidentName: "",
    topics: ["AB Müktesebatı", "Diplomasi", "Dış Politika"],
    sortOrder: 1,
    visible: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "2",
    slug: "adalet-ve-yargi-bagimsizligi",
    name: "Adalet Sistemleri ve Yargı Bağımsızlığı Komitesi",
    description: "Adalet sistemleri, hukuk devleti ve yargı bağımsızlığı ilkeleri",
    presidentName: "",
    topics: ["Hukuk Devleti", "Yargı Bağımsızlığı", "Adalet Reformu"],
    sortOrder: 2,
    visible: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "3",
    slug: "hukuk-ve-anayasal-duzen",
    name: "Hukuk ve Anayasal Düzen Komitesi",
    description: "Anayasa hukuku, temel haklar ve kurumsal denge mekanizmaları",
    presidentName: "",
    topics: ["Anayasa Hukuku", "Temel Haklar", "Kuvvetler Ayrılığı"],
    sortOrder: 3,
    visible: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "4",
    slug: "guvenlik-ve-savunma-politikalari",
    name: "Güvenlik ve Savunma Politikaları Komitesi",
    description: "Ulusal ve uluslararası güvenlik, savunma stratejileri ve kriz yönetimi",
    presidentName: "",
    topics: ["Uluslararası Güvenlik", "Savunma Stratejileri", "Kriz Yönetimi"],
    sortOrder: 4,
    visible: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "5",
    slug: "siyasi-ekonomi-ve-ideolojik-akimlar",
    name: "Siyasi Ekonomisi ve İdeolojik Akımlar Komitesi",
    description: "Siyasal iktisat, kamu politikaları ve çağdaş ideolojik akımlar",
    presidentName: "",
    topics: ["Siyasal İktisat", "İdeolojiler", "Kamu Politikaları"],
    sortOrder: 5,
    visible: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "6",
    slug: "iklim-politikalari-ve-cevre-hukuku",
    name: "İklim Politikaları ve Çevre Hukuku Komitesi",
    description: "İklim değişikliğiyle mücadele, sürdürülebilirlik ve çevre hukuku",
    presidentName: "",
    topics: ["İklim Krizi", "Çevre Hukuku", "Sürdürülebilirlik"],
    sortOrder: 6,
    visible: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "7",
    slug: "dijital-hukuk-ve-yapay-zeka",
    name: "Dijital Hukuk ve Yapay Zekâ Komitesi",
    description: "Yapay zekâ regülasyonu, veri güvenliği ve dijital haklar",
    presidentName: "",
    topics: ["Yapay Zekâ Etiği", "Veri Güvenliği", "Dijital Haklar"],
    sortOrder: 7,
    visible: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "8",
    slug: "bilim-arastirma-ve-yenilik-politikalari",
    name: "Bilim, Araştırma ve Yenilik Politikaları Komitesi",
    description: "Bilim politikaları, Ar-Ge ekosistemleri ve teknolojik yenilik",
    presidentName: "",
    topics: ["Bilim Politikaları", "Ar-Ge", "Teknolojik Yenilik"],
    sortOrder: 8,
    visible: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "9",
    slug: "turizm-ekonomisi-ve-bolgesel-kalkinma",
    name: "Turizm Ekonomisi ve Bölgesel Kalkınma Komitesi",
    description: "Sürdürülebilir turizm ekonomisi, yerel potansiyel ve bölgesel kalkınma",
    presidentName: "",
    topics: ["Turizm Ekonomisi", "Bölgesel Kalkınma", "Kültürel Miras"],
    sortOrder: 9,
    visible: true,
    createdAt: "",
    updatedAt: "",
  },
];

export const defaultCommissionNames = defaultCommissions.map((c) => c.name);

const legacySlugs = [
  "mars-2050",
  "matrix",
  "uluslararasi",
  "siyaset",
  "hukuk",
  "ekonomi",
  "black-mirror",
  "toplum",
  "kultur",
];

const legacyNames = [
  "Mars 2050 Komisyonu",
  "Matrix Komisyonu",
  "Uluslararası İlişkiler Komisyonu",
  "Siyaset Komisyonu",
  "Hukuk ve İnsan Hakları Komisyonu",
  "Ekonomi Komisyonu",
  "Bilim ve Teknoloji Komisyonu",
  "Toplum ve Psikoloji Komisyonu",
  "Kültür ve Sanat Komisyonu",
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
          ${c.visible !== false}
        )
        ON CONFLICT (slug) DO NOTHING
      `;
    }

    await sql`
      UPDATE commissions
      SET
        slug = CASE sort_order
          WHEN 1 THEN 'ab-turkiye-iliskileri'
          WHEN 2 THEN 'adalet-ve-yargi-bagimsizligi'
          WHEN 3 THEN 'hukuk-ve-anayasal-duzen'
          WHEN 4 THEN 'guvenlik-ve-savunma-politikalari'
          WHEN 5 THEN 'siyasi-ekonomi-ve-ideolojik-akimlar'
          WHEN 6 THEN 'iklim-politikalari-ve-cevre-hukuku'
          WHEN 7 THEN 'dijital-hukuk-ve-yapay-zeka'
          WHEN 8 THEN 'bilim-arastirma-ve-yenilik-politikalari'
          WHEN 9 THEN 'turizm-ekonomisi-ve-bolgesel-kalkinma'
          ELSE slug
        END,
        name = CASE sort_order
          WHEN 1 THEN 'Avrupa Birliği ve Türkiye İlişkileri Komitesi'
          WHEN 2 THEN 'Adalet Sistemleri ve Yargı Bağımsızlığı Komitesi'
          WHEN 3 THEN 'Hukuk ve Anayasal Düzen Komitesi'
          WHEN 4 THEN 'Güvenlik ve Savunma Politikaları Komitesi'
          WHEN 5 THEN 'Siyasi Ekonomisi ve İdeolojik Akımlar Komitesi'
          WHEN 6 THEN 'İklim Politikaları ve Çevre Hukuku Komitesi'
          WHEN 7 THEN 'Dijital Hukuk ve Yapay Zekâ Komitesi'
          WHEN 8 THEN 'Bilim, Araştırma ve Yenilik Politikaları Komitesi'
          WHEN 9 THEN 'Turizm Ekonomisi ve Bölgesel Kalkınma Komitesi'
          ELSE name
        END,
        description = CASE sort_order
          WHEN 1 THEN 'Avrupa Birliği ve Türkiye arasındaki diplomatik, siyasi ve ekonomik ilişkiler'
          WHEN 2 THEN 'Adalet sistemleri, hukuk devleti ve yargı bağımsızlığı ilkeleri'
          WHEN 3 THEN 'Anayasa hukuku, temel haklar ve kurumsal denge mekanizmaları'
          WHEN 4 THEN 'Ulusal ve uluslararası güvenlik, savunma stratejileri ve kriz yönetimi'
          WHEN 5 THEN 'Siyasal iktisat, kamu politikaları ve çağdaş ideolojik akımlar'
          WHEN 6 THEN 'İklim değişikliğiyle mücadele, sürdürülebilirlik ve çevre hukuku'
          WHEN 7 THEN 'Yapay zekâ regülasyonu, veri güvenliği ve dijital haklar'
          WHEN 8 THEN 'Bilim politikaları, Ar-Ge ekosistemleri ve teknolojik yenilik'
          WHEN 9 THEN 'Sürdürülebilir turizm ekonomisi, yerel potansiyel ve bölgesel kalkınma'
          ELSE description
        END,
        topics = CASE sort_order
          WHEN 1 THEN '["AB Müktesebatı", "Diplomasi", "Dış Politika"]'::jsonb
          WHEN 2 THEN '["Hukuk Devleti", "Yargı Bağımsızlığı", "Adalet Reformu"]'::jsonb
          WHEN 3 THEN '["Anayasa Hukuku", "Temel Haklar", "Kuvvetler Ayrılığı"]'::jsonb
          WHEN 4 THEN '["Uluslararası Güvenlik", "Savunma Stratejileri", "Kriz Yönetimi"]'::jsonb
          WHEN 5 THEN '["Siyasal İktisat", "İdeolojiler", "Kamu Politikaları"]'::jsonb
          WHEN 6 THEN '["İklim Krizi", "Çevre Hukuku", "Sürdürülebilirlik"]'::jsonb
          WHEN 7 THEN '["Yapay Zekâ Etiği", "Veri Güvenliği", "Dijital Haklar"]'::jsonb
          WHEN 8 THEN '["Bilim Politikaları", "Ar-Ge", "Teknolojik Yenilik"]'::jsonb
          WHEN 9 THEN '["Turizm Ekonomisi", "Bölgesel Kalkınma", "Kültürel Miras"]'::jsonb
          ELSE topics
        END,
        updated_at = now()
      WHERE slug = ANY(${legacySlugs}) OR name = ANY(${legacyNames})
    `;
    commissionsSynced = true;
  } catch (error) {
    console.error("Failed to sync updated commission names.", error);
  }
}
