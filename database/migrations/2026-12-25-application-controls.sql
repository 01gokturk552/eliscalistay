-- Independent open/close controls for Delege, Delegasyon, and Ekip applications.
-- Preserves all existing application records and initializes new flags from the
-- previous global application_open setting so no closed application opens accidentally.

ALTER TABLE event_settings
  ADD COLUMN IF NOT EXISTS delegate_applications_open boolean,
  ADD COLUMN IF NOT EXISTS delegate_applications_updated_at timestamptz,
  ADD COLUMN IF NOT EXISTS delegation_applications_open boolean,
  ADD COLUMN IF NOT EXISTS delegation_applications_updated_at timestamptz,
  ADD COLUMN IF NOT EXISTS team_applications_open boolean,
  ADD COLUMN IF NOT EXISTS team_applications_updated_at timestamptz;

UPDATE event_settings
SET
  delegate_applications_open = COALESCE(delegate_applications_open, application_open, true),
  delegation_applications_open = COALESCE(delegation_applications_open, application_open, true),
  team_applications_open = COALESCE(team_applications_open, application_open, true)
WHERE
  delegate_applications_open IS NULL
  OR delegation_applications_open IS NULL
  OR team_applications_open IS NULL;

ALTER TABLE event_settings
  ALTER COLUMN delegate_applications_open SET DEFAULT true,
  ALTER COLUMN delegation_applications_open SET DEFAULT true,
  ALTER COLUMN team_applications_open SET DEFAULT true;
