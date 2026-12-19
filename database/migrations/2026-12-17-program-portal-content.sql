ALTER TABLE event_settings
  ADD COLUMN IF NOT EXISTS contact_email text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS event_duration_days integer NOT NULL DEFAULT 3,
  ADD COLUMN IF NOT EXISTS application_capacity integer,
  ADD COLUMN IF NOT EXISTS participant_capacity integer,
  ADD COLUMN IF NOT EXISTS participation_fee text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS included_services text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS payment_methods text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS refund_policy text NOT NULL DEFAULT '';

ALTER TABLE people
  ADD COLUMN IF NOT EXISTS bio text NOT NULL DEFAULT '';

ALTER TABLE applications
  ADD COLUMN IF NOT EXISTS tracking_token_hash text,
  ADD COLUMN IF NOT EXISTS checked_in_at timestamptz,
  ADD COLUMN IF NOT EXISTS certificate_number text UNIQUE,
  ADD COLUMN IF NOT EXISTS certificate_issued_at timestamptz;

CREATE TABLE IF NOT EXISTS event_schedule (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day_number integer NOT NULL CHECK (day_number BETWEEN 1 AND 3),
  start_time text NOT NULL DEFAULT '',
  end_time text NOT NULL DEFAULT '',
  title text NOT NULL,
  category text NOT NULL DEFAULT 'other'
    CHECK (category IN ('opening', 'conference', 'committee', 'meal', 'break', 'closing', 'other')),
  details text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  feedback_type text NOT NULL
    CHECK (feedback_type IN ('criticism', 'suggestion', 'idea', 'other', 'contact', 'partnership')),
  content text NOT NULL,
  rating integer CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5)),
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE feedback DROP CONSTRAINT IF EXISTS feedback_feedback_type_check;
ALTER TABLE feedback ADD CONSTRAINT feedback_feedback_type_check
  CHECK (feedback_type IN ('criticism', 'suggestion', 'idea', 'other', 'contact', 'partnership'));

CREATE TABLE IF NOT EXISTS application_checkins (
  application_id uuid PRIMARY KEY REFERENCES applications(id) ON DELETE CASCADE,
  checked_in_at timestamptz NOT NULL DEFAULT now(),
  checked_in_by text NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS legal_pages (
  slug text PRIMARY KEY,
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO legal_pages (slug, title, body)
VALUES
  ('privacy', 'Gizlilik Politikası', 'Bu metin yönetim panelinden güncellenmelidir.'),
  ('cookies', 'Çerez Politikası', 'Kullanılan çerezler ve saklama süreleri yönetim panelinden güncellenmelidir.'),
  ('terms', 'Kullanım Koşulları', 'Bu metin yayınlanmadan önce organizasyon tarafından gözden geçirilmelidir.'),
  ('photo-video', 'Fotoğraf ve Video Bilgilendirmesi', 'Etkinlikte fotoğraf ve video kaydı kullanımı hakkında organizasyonun güncel bilgilendirmesi burada yayımlanmalıdır.'),
  ('guardian-consent', 'Veli İzni', '18 yaşından küçük katılımcılar için veli izin süreci ve gerekli belgeler organizasyon tarafından belirlenip burada yayımlanmalıdır.')
ON CONFLICT (slug) DO NOTHING;
