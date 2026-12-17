CREATE TABLE IF NOT EXISTS commissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text NOT NULL,
  president_name text NOT NULL DEFAULT '',
  topics jsonb NOT NULL DEFAULT '[]'::jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO commissions (slug, name, description, president_name, topics, sort_order, visible)
VALUES
  ('mars-2050', 'Mars 2050 Komisyonu', 'Uzay, gelecek ve Mars çalışmaları', '', '["Uzay Hukuku", "Fütürizm", "Gelecek Çalışmaları"]'::jsonb, 1, true),
  ('matrix', 'Matrix Komisyonu', 'Felsefe, bilinç ve yapay zekâ etiği', '', '["Felsefe", "Epistemoloji", "Yapay Zekâ Etiği"]'::jsonb, 2, true),
  ('uluslararasi', 'Uluslararası İlişkiler Komisyonu', 'Küresel siyaset, diplomasi ve uluslararası güvenlik', '', '["Küresel Siyaset", "Diplomasi", "Uluslararası Güvenlik"]'::jsonb, 3, true),
  ('siyaset', 'Siyaset Komisyonu', 'Siyaset bilimi ve kamu yönetimi', '', '["Siyaset Bilimi", "Kamu Yönetimi", "Seçim Sistemleri"]'::jsonb, 4, true),
  ('hukuk', 'Hukuk ve İnsan Hakları Komisyonu', 'Hukuk, adalet ve insan hakları', '', '["Evrensel Hukuk", "İnsan Hakları", "Uluslararası Hukuk"]'::jsonb, 5, true),
  ('ekonomi', 'Ekonomi Komisyonu', 'Ekonomi, finans ve ekonomik politikalar', '', '["Ekonomi", "Finans", "Ekonomi Politik"]'::jsonb, 6, true),
  ('black-mirror', 'Bilim ve Teknoloji Komisyonu', 'Bilim, teknoloji ve yenilik', '', '["Bilim", "Teknoloji", "Yapay Zekâ"]'::jsonb, 7, true),
  ('toplum', 'Toplum ve Psikoloji Komisyonu', 'Toplum, sosyoloji ve psikoloji', '', '["Sosyoloji", "Sosyal Psikoloji", "Toplumsal Dönüşüm"]'::jsonb, 8, true),
  ('kultur', 'Kültür ve Sanat Komisyonu', 'Kültür, sanat ve yaratıcı ifade', '', '["Kültür", "Sanat", "Dijital Kültür"]'::jsonb, 9, true)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  topics = EXCLUDED.topics,
  sort_order = EXCLUDED.sort_order,
  visible = true,
  updated_at = now();

UPDATE commissions
SET visible = false,
    updated_at = now()
WHERE slug NOT IN (
  'mars-2050', 'matrix', 'uluslararasi', 'siyaset', 'hukuk',
  'ekonomi', 'black-mirror', 'toplum', 'kultur'
);
