const { neon } = require('@neondatabase/serverless');

const sql = neon(process.env.DATABASE_URL);

async function setupDatabase() {
  console.log('Database kurulumu başlatılıyor...');

  try {
    // Event settings
    await sql`CREATE EXTENSION IF NOT EXISTS pgcrypto`;
    console.log('✅ pgcrypto eklendi');

    await sql`
      CREATE TABLE IF NOT EXISTS event_settings (
        id integer PRIMARY KEY CHECK (id = 1),
        event_date text NOT NULL,
        venue text NOT NULL,
        instagram_url text NOT NULL,
        application_deadline timestamptz,
        application_open boolean NOT NULL DEFAULT true,
        application_policy_url text NOT NULL DEFAULT '',
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `;
    console.log('✅ event_settings tablosu oluşturuldu');

    await sql`
      INSERT INTO event_settings (id, event_date, venue, instagram_url)
      VALUES (1, '17–18 Nisan 2027', 'Bağcılar Belediyesi Başkanlık Salonu (Yeni Hizmet Binası)', 'https://www.instagram.com/medianext.zirve/')
      ON CONFLICT (id) DO NOTHING
    `;
    console.log('✅ event_settings varsayılan verileri eklendi');

    // Announcements
    await sql`
      CREATE TABLE IF NOT EXISTS announcements (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        title text NOT NULL,
        body text NOT NULL,
        author_label text NOT NULL DEFAULT '',
        published boolean NOT NULL DEFAULT false,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `;
    console.log('✅ announcements tablosu oluşturuldu');

    // Applications
    await sql`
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
      )
    `;
    console.log('✅ applications tablosu oluşturuldu');

    // People
    await sql`
      CREATE TABLE IF NOT EXISTS people (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        section text NOT NULL CHECK (section IN ('team', 'speaker')),
        name text NOT NULL,
        title text NOT NULL,
        image_url text NOT NULL DEFAULT '',
        sort_order integer NOT NULL DEFAULT 0,
        visible boolean NOT NULL DEFAULT true,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `;
    console.log('✅ people tablosu oluşturuldu');

    // Panel members
    await sql`
      CREATE TABLE IF NOT EXISTS panel_members (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        email text NOT NULL UNIQUE,
        role text NOT NULL CHECK (role IN ('admin', 'president', 'member')),
        department text CHECK (department IS NULL OR department IN ('PR', 'SAHA', 'IT', 'FINANS', 'IK')),
        allowed_ips text[] NOT NULL DEFAULT '{}',
        last_ip text,
        last_seen_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `;
    console.log('✅ panel_members tablosu oluşturuldu');

    // Sponsors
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
    console.log('✅ sponsors tablosu oluşturuldu');

    // PR videos
    await sql`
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
      )
    `;
    console.log('✅ pr_videos tablosu oluşturuldu');

    // PR inventory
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
    console.log('✅ pr_inventory tablosu oluşturuldu');

    // Depot items
    await sql`
      CREATE TABLE IF NOT EXISTS depot_items (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name text NOT NULL,
        quantity integer NOT NULL DEFAULT 0 CHECK (quantity >= 0),
        unit text NOT NULL DEFAULT 'adet',
        note text NOT NULL DEFAULT '',
        updated_by text NOT NULL DEFAULT '',
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `;
    console.log('✅ depot_items tablosu oluşturuldu');

    // Mail campaigns
    await sql`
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
      )
    `;
    console.log('✅ mail_campaigns tablosu oluşturuldu');

    // Integrations
    await sql`
      CREATE TABLE IF NOT EXISTS integrations (
        key text PRIMARY KEY,
        value jsonb NOT NULL,
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `;
    console.log('✅ integrations tablosu oluşturuldu');

    // Commissions
    await sql`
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
      )
    `;
    console.log('✅ commissions tablosu oluşturuldu');

    await sql`
      INSERT INTO commissions (slug, name, description, president_name, topics, sort_order)
      VALUES
        ('mars-2050', 'Mars 2050 Komisyonu', 'Uzay Hukuku, Fütürizm ve Gelecek Çalışmaları', '', '["Uzay Hukuku", "Fütürizm", "Gelecek Çalışmaları", "Uzay Madenciliği", "Gezegen Kolonileşmesi"]'::jsonb, 1),
        ('matrix', 'Matrix Komisyonu', 'Felsefe, Epistemoloji ve Yapay Zekâ Etiği', '', '["Felsefe", "Epistemoloji", "Yapay Zekâ Etiği", "Bilinç Teorisi", "Ontoloji"]'::jsonb, 2),
        ('black-mirror', 'Black Mirror Komisyonu', 'Bilim, Teknoloji Etiği ve Dijital Sosyoloji', '', '["Bilim Etiği", "Teknoloji Etiği", "Dijital Sosyoloji", "Veri Gizliliği", "Yapay Zekâ"]'::jsonb, 3),
        ('uluslararasi', 'Uluslararası İlişkiler ve Jeopolitik Komisyonu', 'Küresel Siyaset, Diplomasi ve Uluslararası Güvenlik', '', '["Küresel Siyaset", "Diplomasi", "Uluslararası Güvenlik", "Jeopolitik", "Bölgesel Çatışmalar"]'::jsonb, 4),
        ('siyaset', 'Siyaset ve Kamu Politikaları Komisyonu', 'Siyaset Bilimi, Kamu Yönetimi ve Yönetim Organizasyonu', '', '["Siyaset Bilimi", "Kamu Yönetimi", "Yönetim Organizasyonu", "Seçim Sistemleri", "Kamu Politikaları"]'::jsonb, 5),
        ('hukuk', 'Hukuk ve İnsan Hakları Komisyonu', 'Evrensel Hukuk, Siber Hukuk ve Ceza Adaleti', '', '["Evrensel Hukuk", "Siber Hukuk", "Ceza Adaleti", "İnsan Hakları", "Uluslararası Hukuk"]'::jsonb, 6),
        ('ekonomi', 'Ekonomi ve Küresel Finans Komisyonu', 'Dijital Ekonomi, Finansal Teknolojiler ve Ekonomi Politik', '', '["Dijital Ekonomi", "Finansal Teknolojiler", "Ekonomi Politik", "Kripto Para", "Merkez Bankası"]'::jsonb, 7),
        ('toplum', 'Toplum ve Psikoloji Komisyonu', 'Sosyoloji, Sosyal Psikoloji ve Toplumsal Dönüşüm', '', '["Sosyoloji", "Sosyal Psikoloji", "Toplumsal Dönüşüm", "Kültürel Antropoloji", "Sosyal Adalet"]'::jsonb, 8),
        ('kultur', 'Kültür ve Sanat Komisyonu', 'Sanat Felsefesi, Dijital Kültür ve Telif Hukuku', '', '["Sanat Felsefesi", "Dijital Kültür", "Telif Hukuku", "Sanat Esinleme", "Kültürel Miras"]'::jsonb, 9),
        ('soguk-savas', 'Soğuk Savaş Komisyonu', 'Yakın Çağ Siyasi Tarihi, İdeolojiler ve Stratejik Analiz', '', '["Yakın Çağ Siyasi Tarihi", "İdeolojiler", "Stratejik Analiz", "Soğuk Savaş", "Jeopolitik"]'::jsonb, 10)
      ON CONFLICT (slug) DO NOTHING
    `;
    console.log('✅ commissions varsayılan verileri eklendi');

    // Academy presidents
    await sql`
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
      )
    `;
    console.log('✅ academy_presidents tablosu oluşturuldu');

    // Feedback
    await sql`
      CREATE TABLE IF NOT EXISTS feedback (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name text NOT NULL DEFAULT '',
        email text NOT NULL DEFAULT '',
        feedback_type text NOT NULL CHECK (feedback_type IN ('criticism', 'suggestion', 'idea', 'other')),
        content text NOT NULL,
        rating integer CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5)),
        visible boolean NOT NULL DEFAULT true,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `;
    console.log('✅ feedback tablosu oluşturuldu');

    console.log('\n✅ Tüm database kurulumu başarıyla tamamlandı!');
  } catch (error) {
    console.error('❌ Kurulum hatası:', error);
    process.exit(1);
  }
}

setupDatabase();

