-- ELİS Çalıştay: Kendi giriş sistemi, Discord tarzı rol sistemi ve Venny Studio entegrasyon tabloları
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Siteye özgü bağımsız kullanıcı tablosu
CREATE TABLE IF NOT EXISTS auth_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  full_name text NOT NULL,
  phone text NOT NULL DEFAULT '',
  school text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz
);

-- 2. Oturum tablosu (SHA-256 token hash ile)
CREATE TABLE IF NOT EXISTS auth_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash text NOT NULL UNIQUE,
  user_id uuid NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
  user_agent text NOT NULL DEFAULT '',
  ip_address text NOT NULL DEFAULT '',
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_auth_sessions_user_id ON auth_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_auth_sessions_expires_at ON auth_sessions(expires_at);

-- 3. Discord tarzı özel roller tablosu
CREATE TABLE IF NOT EXISTS custom_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  color text NOT NULL DEFAULT '#0ea5e9',
  description text NOT NULL DEFAULT '',
  position integer NOT NULL DEFAULT 10,
  permissions jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_system boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Kullanıcı <-> Rol eşleşme tablosu
CREATE TABLE IF NOT EXISTS user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
  role_id uuid NOT NULL REFERENCES custom_roles(id) ON DELETE CASCADE,
  assigned_by text NOT NULL DEFAULT '',
  assigned_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, role_id)
);

CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role_id ON user_roles(role_id);

-- 5. Venny Studio & Rol İşlem Kayıtları
CREATE TABLE IF NOT EXISTS venny_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL DEFAULT 'admin',
  actor_email text NOT NULL DEFAULT '',
  action text NOT NULL,
  entity text NOT NULL DEFAULT '',
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Varsayılan Discord tarzı roller
INSERT INTO custom_roles (name, color, description, position, permissions, is_system)
VALUES
  (
    'Genel Koordinatör',
    '#38bdf8',
    'Tüm sistem, roller, içerik, finans ve Venny Studio entegrasyonu üzerinde tam yetki.',
    100,
    '["admin.access","roles.manage","users.manage","content.manage","applications.view","applications.review","committees.manage","announcements.publish","finance.manage","sponsors.manage","settings.manage","venny.manage"]'::jsonb,
    true
  ),
  (
    'Genel Sekreterlik',
    '#0284c7',
    'Başvuru takibi, duyuru yönetimi ve içerik koordinasyonu.',
    80,
    '["admin.access","content.manage","applications.view","applications.review","announcements.publish","committees.manage"]'::jsonb,
    true
  ),
  (
    'Akademi Başkanı',
    '#0ea5e9',
    'Komiteler, gündemler ve akademik değerlendirme süreçleri.',
    70,
    '["admin.access","committees.manage","applications.view","applications.review"]'::jsonb,
    false
  ),
  (
    'Finans Sorumlusu',
    '#14b8a6',
    'Ödeme onayları, dekont takibi ve finansal işlemler.',
    65,
    '["admin.access","finance.manage","applications.view"]'::jsonb,
    false
  ),
  (
    'PR & Sponsorluk',
    '#6366f1',
    'Sponsor ilişkileri, duyuru taslakları ve kurumsal iletişim.',
    60,
    '["admin.access","sponsors.manage","announcements.publish"]'::jsonb,
    false
  ),
  (
    'PRESS',
    '#818cf8',
    'Haber, galeri ve basın içerikleri.',
    50,
    '["admin.access","content.manage"]'::jsonb,
    false
  ),
  (
    'İK',
    '#60a5fa',
    'Ekip başvuruları ve insan kaynakları süreçleri.',
    50,
    '["admin.access","applications.view","applications.review"]'::jsonb,
    false
  ),
  (
    'IT',
    '#22d3ee',
    'Teknik yönetim ve sistem ayarları.',
    55,
    '["admin.access","settings.manage","users.manage"]'::jsonb,
    false
  ),
  (
    'Saha Ekibi',
    '#34d399',
    'Giriş kontrolü ve saha operasyonları.',
    40,
    '["admin.access"]'::jsonb,
    false
  ),
  (
    'Katılımcı',
    '#94a3b8',
    'Standart katılımcı hesabı.',
    10,
    '[]'::jsonb,
    true
  )
ON CONFLICT (name) DO NOTHING;
