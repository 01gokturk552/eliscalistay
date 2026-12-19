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
  '23–25 Haziran 2027',
  'Bağcılar Belediyesi Başkanlık Salonu (Yeni Hizmet Binası)',
  'https://www.instagram.com/eliscalistay/'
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
    CHECK (department IS NULL OR department IN ('PR', 'SAHA', 'IT', 'FINANS', 'IK', 'PRESS', 'AKADEMI', 'DELEGE', 'DELEGASYON')),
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
      CHECK (department IS NULL OR department IN ('PR', 'SAHA', 'IT', 'FINANS', 'IK', 'PRESS', 'AKADEMI', 'DELEGE', 'DELEGASYON'));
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
  ('mars-2050', 'Mars 2050 Komisyonu', 'Uzay, gelecek ve Mars çalışmaları', '', '["Uzay Hukuku", "Fütürizm", "Gelecek Çalışmaları"]'::jsonb, 1),
  ('matrix', 'Matrix Komisyonu', 'Felsefe, bilinç ve yapay zekâ etiği', '', '["Felsefe", "Epistemoloji", "Yapay Zekâ Etiği"]'::jsonb, 2),
  ('uluslararasi', 'Uluslararası İlişkiler Komisyonu', 'Küresel siyaset, diplomasi ve uluslararası güvenlik', '', '["Küresel Siyaset", "Diplomasi", "Uluslararası Güvenlik"]'::jsonb, 3),
  ('siyaset', 'Siyaset Komisyonu', 'Siyaset bilimi ve kamu yönetimi', '', '["Siyaset Bilimi", "Kamu Yönetimi", "Seçim Sistemleri"]'::jsonb, 4),
  ('hukuk', 'Hukuk ve İnsan Hakları Komisyonu', 'Hukuk, adalet ve insan hakları', '', '["Evrensel Hukuk", "İnsan Hakları", "Uluslararası Hukuk"]'::jsonb, 5),
  ('ekonomi', 'Ekonomi Komisyonu', 'Ekonomi, finans ve ekonomik politikalar', '', '["Ekonomi", "Finans", "Ekonomi Politik"]'::jsonb, 6),
  ('black-mirror', 'Bilim ve Teknoloji Komisyonu', 'Bilim, teknoloji ve yenilik', '', '["Bilim", "Teknoloji", "Yapay Zekâ"]'::jsonb, 7),
  ('toplum', 'Toplum ve Psikoloji Komisyonu', 'Toplum, sosyoloji ve psikoloji', '', '["Sosyoloji", "Sosyal Psikoloji", "Toplumsal Dönüşüm"]'::jsonb, 8),
  ('kultur', 'Kültür ve Sanat Komisyonu', 'Kültür, sanat ve yaratıcı ifade', '', '["Kültür", "Sanat", "Dijital Kültür"]'::jsonb, 9)
ON CONFLICT (slug) DO NOTHING;

UPDATE commissions SET visible = false WHERE slug = 'soguk-savas';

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

CREATE TABLE IF NOT EXISTS feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  feedback_type text NOT NULL CHECK (feedback_type IN ('criticism', 'suggestion', 'idea', 'other')),
  content text NOT NULL,
  rating integer CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5)),
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
