CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS event_settings (
  id integer PRIMARY KEY CHECK (id = 1),
  event_date text NOT NULL,
  venue text NOT NULL,
  instagram_url text NOT NULL,
  application_deadline timestamptz,
  application_open boolean NOT NULL DEFAULT true,
  application_policy_url text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO event_settings (id, event_date, venue, instagram_url)
VALUES (
  1,
  '17–18 Nisan 2027',
  'Bağcılar Belediyesi Başkanlık Salonu (Yeni Hizmet Binası)',
  'https://www.instagram.com/medianext.zirve/'
)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  body text NOT NULL,
  author_label text NOT NULL DEFAULT '',
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  school_or_workplace text NOT NULL,
  interest_area text NOT NULL,
  motivation text NOT NULL,
  department text CONSTRAINT applications_department_check
    CHECK (department IS NULL OR department IN ('PR', 'SAHA', 'IT', 'FINANS', 'IK', 'DELEGE')),
  department_answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  reference_photo text,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'reviewing', 'accepted', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE applications
  ADD COLUMN IF NOT EXISTS department text;

ALTER TABLE applications
  ADD COLUMN IF NOT EXISTS department_answers jsonb NOT NULL DEFAULT '{}'::jsonb;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'applications_department_check'
      AND conrelid = 'applications'::regclass
  ) THEN
    ALTER TABLE applications
      ADD CONSTRAINT applications_department_check
      CHECK (department IS NULL OR department IN ('PR', 'SAHA', 'IT', 'FINANS', 'IK', 'DELEGE'));
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS people (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section text NOT NULL CHECK (section IN ('team', 'speaker')),
  name text NOT NULL,
  title text NOT NULL,
  image_url text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS panel_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  role text NOT NULL CHECK (role IN ('admin', 'president', 'member')),
  department text CHECK (department IS NULL OR department IN ('PR', 'SAHA', 'IT', 'FINANS', 'IK')),
  allowed_ips text[] NOT NULL DEFAULT '{}',
  last_ip text,
  last_seen_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sponsors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  logo_url text NOT NULL DEFAULT '',
  website_url text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pr_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  video_url text NOT NULL,
  caption text NOT NULL DEFAULT '',
  scheduled_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'scheduled'
    CHECK (status IN ('scheduled', 'publishing', 'published', 'failed', 'cancelled')),
  instagram_media_id text,
  error text,
  created_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pr_inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  photo_url text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  created_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS depot_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  quantity integer NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  unit text NOT NULL DEFAULT 'adet',
  note text NOT NULL DEFAULT '',
  updated_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS mail_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  department text NOT NULL CHECK (department IN ('FINANS', 'IK')),
  subject text NOT NULL,
  body text NOT NULL,
  recipients text[] NOT NULL DEFAULT '{}',
  send_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'scheduled'
    CHECK (status IN ('scheduled', 'sending', 'sent', 'failed', 'cancelled')),
  error text,
  sent_at timestamptz,
  created_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS integrations (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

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

INSERT INTO commissions (slug, name, description, president_name, topics, sort_order)
VALUES
  ('program', 'Program Komisyonu', 'Etkinlik programını, konuşmacıları ve atölyeleri planlayan komisyon.', 'Ahmet Yılmaz', '["Konuşmacı davetleri ve iletişimi", "Program akışı planlama", "Atölye oturumları tasarımı", "Zaman çizelgesi yönetimi", "Etkinlik akışı koordinasyonu"]'::jsonb, 1),
  ('iletisim', 'İletişim Komisyonu', 'Dış ilişkiler, sponsorluklar ve medya iletişiminden sorumlu komisyon.', 'Zeynep Demir', '["Sponsor görüşmeleri", "Medya basın bülteni", "Sosyal medya yönetimi", "Basın açıklamaları", "Dış ilişkiler"]'::jsonb, 2),
  ('teknik', 'Teknik Komisyonu', 'Ses, ışık ve sahne düzenlemelerinden sorumlu teknik ekip.', 'Mehmet Kaya', '["Ses sistemi kurulumu", "Işık tasarımı", "Sahne düzenlemeleri", "Teknik ekip koordinasyonu", "Ekipman yönetimi"]'::jsonb, 3),
  ('konaklama', 'Konaklama Komisyonu', 'Katılımcı konaklaması ve lojistik koordinasyonundan sorumlu komisyon.', 'Ayşe Çelik', '["Konaklama yerleri tespiti", "Lojistik planlama", "Ulaşım koordinasyonu", "Konaklama yönetimi", "Katılımcı karşılanması"]'::jsonb, 4),
  ('guvenlik', 'Güvenlik Komisyonu', 'Etkinlik güvenliği ve acil durum yönetiminden sorumlu komisyon.', 'Caner Öztürk', '["Güvenlik planlaması", "Acil durum senaryoları", "Güvenlik ekibi koordinasyonu", "Risk değerlendirmesi", "Katılımcı güvenliği"]'::jsonb, 5),
  ('sosyal-medya', 'Sosyal Medya Komisyonu', 'Sosyal medya içerikleri ve dijital pazarlamadan sorumlu komisyon.', 'Elif Şahin', '["Sosyal medya stratejisi", "İçerik üretimi", "Dijital pazarlama", "Topluluk yönetimi", "Hashtag kampanyaları"]'::jsonb, 6)
ON CONFLICT (slug) DO NOTHING;

CREATE TABLE IF NOT EXISTS academy_presidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  name text NOT NULL,
  commission_slug text REFERENCES commissions(slug) ON DELETE SET NULL,
  role text NOT NULL DEFAULT 'president' CHECK (role IN ('president', 'co_president')),
  allowed_ips text[] NOT NULL DEFAULT '{}',
  last_ip text,
  last_seen_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
