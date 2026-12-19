ALTER TABLE applications
  ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'unpaid',
  ADD COLUMN IF NOT EXISTS payment_reference text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS payment_updated_by text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS payment_updated_at timestamptz;

ALTER TABLE applications DROP CONSTRAINT IF EXISTS applications_payment_status_check;
ALTER TABLE applications ADD CONSTRAINT applications_payment_status_check
  CHECK (payment_status IN ('unpaid', 'pending', 'paid', 'refunded', 'not_required'));
