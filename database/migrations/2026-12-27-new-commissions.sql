-- Update legacy 9 commission names to the current ELİS Ulusal Forum 2027 commissions.
-- Only matches the previous legacy slugs/names so existing presidents, photos,
-- IDs, and any subsequent admin edits are preserved safely.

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
    WHEN 1 THEN 'Avrupa Birliği ve Türkiye İlişkileri Komisyonu'
    WHEN 2 THEN 'Adalet Sistemleri ve Yargı Bağımsızlığı Komisyonu'
    WHEN 3 THEN 'Hukuk ve Anayasal Düzen Komisyonu'
    WHEN 4 THEN 'Güvenlik ve Savunma Politikaları Komisyonu'
    WHEN 5 THEN 'Siyasi Ekonomisi ve İdeolojik Akımlar Komisyonu'
    WHEN 6 THEN 'İklim Politikaları ve Çevre Hukuku Komisyonu'
    WHEN 7 THEN 'Dijital Hukuk ve Yapay Zekâ Komisyonu'
    WHEN 8 THEN 'Bilim, Araştırma ve Yenilik Politikaları Komisyonu'
    WHEN 9 THEN 'Turizm Ekonomisi ve Bölgesel Kalkınma Komisyonu'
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
WHERE
  slug IN ('mars-2050','matrix','uluslararasi','siyaset','hukuk','ekonomi','black-mirror','toplum','kultur')
  OR name IN (
    'Mars 2050 Komisyonu',
    'Matrix Komisyonu',
    'Uluslararası İlişkiler Komisyonu',
    'Siyaset Komisyonu',
    'Hukuk ve İnsan Hakları Komisyonu',
    'Ekonomi Komisyonu',
    'Bilim ve Teknoloji Komisyonu',
    'Toplum ve Psikoloji Komisyonu',
    'Kültür ve Sanat Komisyonu'
  );
