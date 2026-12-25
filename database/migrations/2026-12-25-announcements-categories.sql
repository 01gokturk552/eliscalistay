ALTER TABLE announcements
  ADD COLUMN IF NOT EXISTS summary text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS categories jsonb NOT NULL DEFAULT '["genel"]'::jsonb,
  ADD COLUMN IF NOT EXISTS published_at timestamptz NOT NULL DEFAULT now();

UPDATE announcements
SET published_at = created_at
WHERE published_at IS NULL AND created_at IS NOT NULL;
