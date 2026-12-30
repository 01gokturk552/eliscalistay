import { getSql } from "@/lib/db";

let coreTablesReady = false;
let coreTablesPromise: Promise<void> | null = null;

function isSchemaRaceError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  return /pg_type_typname_nsp_index|already exists|duplicate key/i.test(msg);
}

export async function ensureCoreTables() {
  if (coreTablesReady) return;
  if (coreTablesPromise) return coreTablesPromise;

  coreTablesPromise = (async () => {
    try {
      await runEnsureCoreTables();
      coreTablesReady = true;
    } catch (err) {
      if (isSchemaRaceError(err)) {
        coreTablesReady = true;
        return;
      }
      throw err;
    } finally {
      coreTablesPromise = null;
    }
  })();

  return coreTablesPromise;
}

async function runEnsureCoreTables() {
  const sql = getSql();

  await sql`CREATE EXTENSION IF NOT EXISTS pgcrypto`.catch(() => {});

  await sql`
    CREATE TABLE IF NOT EXISTS event_settings (
      id integer PRIMARY KEY CHECK (id = 1),
      event_date text NOT NULL DEFAULT '2–3 Ekim 2027',
      event_duration_days integer NOT NULL DEFAULT 2,
      venue text NOT NULL DEFAULT 'Yakında',
      instagram_url text NOT NULL DEFAULT 'https://www.instagram.com/eliscalistay/',
      contact_email text NOT NULL DEFAULT '',
      application_deadline timestamptz,
      application_open boolean NOT NULL DEFAULT true,
      delegate_applications_open boolean NOT NULL DEFAULT true,
      delegate_applications_updated_at timestamptz,
      delegation_applications_open boolean NOT NULL DEFAULT true,
      delegation_applications_updated_at timestamptz,
      team_applications_open boolean NOT NULL DEFAULT true,
      team_applications_updated_at timestamptz,
      application_policy_url text NOT NULL DEFAULT '',
      application_capacity integer,
      participant_capacity integer,
      participation_fee text NOT NULL DEFAULT '',
      delegate_fee integer NOT NULL DEFAULT 0,
      delegation_fee integer NOT NULL DEFAULT 0,
      payment_deadline date,
      included_services text NOT NULL DEFAULT '',
      payment_methods text NOT NULL DEFAULT '',
      refund_policy text NOT NULL DEFAULT '',
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    INSERT INTO event_settings (id, event_date, event_duration_days, venue, instagram_url)
    VALUES (1, '2–3 Ekim 2027', 2, 'Yakında', 'https://www.instagram.com/eliscalistay/')
    ON CONFLICT (id) DO NOTHING
  `;

  await sql`
    UPDATE event_settings
    SET event_date = '2–3 Ekim 2027',
        event_duration_days = 2,
        venue = 'Yakında'
    WHERE id = 1 AND event_date = '23–25 Haziran 2027'
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS announcements (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      title text NOT NULL,
      summary text NOT NULL DEFAULT '',
      body text NOT NULL,
      categories jsonb NOT NULL DEFAULT '["genel"]'::jsonb,
      published_at timestamptz NOT NULL DEFAULT now(),
      author_label text NOT NULL DEFAULT '',
      published boolean NOT NULL DEFAULT false,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;
  await sql`ALTER TABLE announcements ADD COLUMN IF NOT EXISTS summary text NOT NULL DEFAULT ''`.catch(() => {});
  await sql`ALTER TABLE announcements ADD COLUMN IF NOT EXISTS categories jsonb NOT NULL DEFAULT '["genel"]'::jsonb`.catch(() => {});
  await sql`ALTER TABLE announcements ADD COLUMN IF NOT EXISTS published_at timestamptz NOT NULL DEFAULT now()`.catch(() => {});

  await sql`
    CREATE TABLE IF NOT EXISTS applications (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      full_name text NOT NULL,
      email text NOT NULL,
      school_or_workplace text NOT NULL DEFAULT '',
      interest_area text NOT NULL DEFAULT '',
      motivation text NOT NULL DEFAULT '',
      department text,
      department_answers jsonb NOT NULL DEFAULT '{}'::jsonb,
      reference_photo text,
      status text NOT NULL DEFAULT 'pending',
      payment_status text NOT NULL DEFAULT 'unpaid',
      payment_reference text NOT NULL DEFAULT '',
      certificate_number text,
      checked_in_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;
  await sql`ALTER TABLE applications ADD COLUMN IF NOT EXISTS department text`.catch(() => {});
  await sql`ALTER TABLE applications ADD COLUMN IF NOT EXISTS department_answers jsonb NOT NULL DEFAULT '{}'::jsonb`.catch(() => {});
  await sql`ALTER TABLE applications ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'unpaid'`.catch(() => {});
  await sql`ALTER TABLE applications ADD COLUMN IF NOT EXISTS payment_reference text NOT NULL DEFAULT ''`.catch(() => {});
  await sql`ALTER TABLE applications ADD COLUMN IF NOT EXISTS certificate_number text`.catch(() => {});
  await sql`ALTER TABLE applications ADD COLUMN IF NOT EXISTS checked_in_at timestamptz`.catch(() => {});

  await sql`
    CREATE TABLE IF NOT EXISTS people (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      section text NOT NULL CHECK (section IN ('team', 'speaker')),
      name text NOT NULL,
      title text NOT NULL,
      bio text NOT NULL DEFAULT '',
      image_url text NOT NULL DEFAULT '',
      sort_order integer NOT NULL DEFAULT 0,
      visible boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;
  await sql`ALTER TABLE people ADD COLUMN IF NOT EXISTS bio text NOT NULL DEFAULT ''`.catch(() => {});

  await sql`
    CREATE TABLE IF NOT EXISTS panel_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      email text NOT NULL UNIQUE,
      role text NOT NULL CHECK (role IN ('admin', 'president', 'member')),
      department text,
      allowed_ips text[] NOT NULL DEFAULT '{}',
      last_ip text,
      last_seen_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS sponsors (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL,
      logo_url text NOT NULL DEFAULT '',
      website_url text NOT NULL DEFAULT '',
      sort_order integer NOT NULL DEFAULT 0,
      visible boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS commissions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      slug text NOT NULL UNIQUE,
      name text NOT NULL,
      description text NOT NULL DEFAULT '',
      president_name text NOT NULL DEFAULT '',
      presidents jsonb NOT NULL DEFAULT '[]'::jsonb,
      topics jsonb NOT NULL DEFAULT '[]'::jsonb,
      sort_order integer NOT NULL DEFAULT 0,
      visible boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;
  await sql`ALTER TABLE commissions ADD COLUMN IF NOT EXISTS presidents jsonb NOT NULL DEFAULT '[]'::jsonb`.catch(() => {});

  await sql`
    CREATE TABLE IF NOT EXISTS feedback (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL DEFAULT '',
      email text NOT NULL DEFAULT '',
      feedback_type text NOT NULL,
      content text NOT NULL,
      rating integer,
      visible boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS pr_videos (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      title text NOT NULL,
      video_url text NOT NULL,
      caption text NOT NULL DEFAULT '',
      scheduled_at timestamptz NOT NULL,
      status text NOT NULL DEFAULT 'scheduled',
      instagram_media_id text,
      error text,
      created_by text NOT NULL DEFAULT '',
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS pr_inventory (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL,
      description text NOT NULL DEFAULT '',
      photo_url text NOT NULL DEFAULT '',
      sort_order integer NOT NULL DEFAULT 0,
      created_by text NOT NULL DEFAULT '',
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS depot_items (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL,
      quantity integer NOT NULL DEFAULT 0,
      unit text NOT NULL DEFAULT 'adet',
      note text NOT NULL DEFAULT '',
      updated_by text NOT NULL DEFAULT '',
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS mail_campaigns (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      department text NOT NULL,
      subject text NOT NULL,
      body text NOT NULL,
      recipients text[] NOT NULL DEFAULT '{}',
      send_at timestamptz NOT NULL,
      status text NOT NULL DEFAULT 'scheduled',
      error text,
      sent_at timestamptz,
      created_by text NOT NULL DEFAULT '',
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS integrations (
      key text PRIMARY KEY,
      value jsonb NOT NULL,
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS academy_presidents (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      email text NOT NULL UNIQUE,
      name text NOT NULL,
      commission_slug text REFERENCES commissions(slug) ON DELETE SET NULL,
      role text NOT NULL DEFAULT 'president',
      allowed_ips text[] NOT NULL DEFAULT '{}',
      last_ip text,
      last_seen_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS event_schedule (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      day_number integer NOT NULL DEFAULT 1,
      start_time text NOT NULL DEFAULT '',
      end_time text NOT NULL DEFAULT '',
      title text NOT NULL,
      category text NOT NULL DEFAULT 'oturum',
      details text NOT NULL DEFAULT '',
      sort_order integer NOT NULL DEFAULT 0,
      visible boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS legal_pages (
      slug text PRIMARY KEY,
      title text NOT NULL,
      body text NOT NULL DEFAULT '',
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS delegation_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      application_id uuid NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
      full_name text NOT NULL,
      checked_in_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;
}
