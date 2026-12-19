ALTER TABLE applications DROP CONSTRAINT IF EXISTS applications_department_check;
ALTER TABLE applications ADD CONSTRAINT applications_department_check
  CHECK (department IS NULL OR department IN ('PR','SAHA','IT','FINANS','IK','PRESS','AKADEMI','DELEGE','DELEGASYON'));

CREATE TABLE IF NOT EXISTS delegation_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  full_name text NOT NULL CHECK (length(full_name) BETWEEN 2 AND 120),
  checked_in_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS delegation_members_application_idx ON delegation_members(application_id, created_at);

CREATE TABLE IF NOT EXISTS payment_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_oid text NOT NULL UNIQUE,
  application_id uuid NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  amount_kurus integer NOT NULL CHECK (amount_kurus > 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','failed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS payment_orders_application_idx ON payment_orders(application_id, created_at DESC);
