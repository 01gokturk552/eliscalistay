UPDATE commissions
SET name = 'Mars 2050 Komisyonu',
    sort_order = 1,
    visible = true,
    updated_at = now()
WHERE slug = 'mars-2050';

UPDATE commissions
SET name = 'Matrix Komisyonu',
    sort_order = 2,
    visible = true,
    updated_at = now()
WHERE slug = 'matrix';

UPDATE commissions
SET name = 'Uluslararası İlişkiler Komisyonu',
    sort_order = 3,
    visible = true,
    updated_at = now()
WHERE slug = 'uluslararasi';

UPDATE commissions
SET name = 'Siyaset Komisyonu',
    sort_order = 4,
    visible = true,
    updated_at = now()
WHERE slug = 'siyaset';

UPDATE commissions
SET name = 'Hukuk ve İnsan Hakları Komisyonu',
    sort_order = 5,
    visible = true,
    updated_at = now()
WHERE slug = 'hukuk';

UPDATE commissions
SET name = 'Ekonomi Komisyonu',
    sort_order = 6,
    visible = true,
    updated_at = now()
WHERE slug = 'ekonomi';

UPDATE commissions
SET name = 'Bilim ve Teknoloji Komisyonu',
    description = 'Bilim, teknoloji ve yenilik',
    topics = '["Bilim", "Teknoloji", "Yapay Zekâ"]'::jsonb,
    sort_order = 7,
    visible = true,
    updated_at = now()
WHERE slug = 'black-mirror';

UPDATE commissions
SET name = 'Toplum ve Psikoloji Komisyonu',
    sort_order = 8,
    visible = true,
    updated_at = now()
WHERE slug = 'toplum';

UPDATE commissions
SET name = 'Kültür ve Sanat Komisyonu',
    sort_order = 9,
    visible = true,
    updated_at = now()
WHERE slug = 'kultur';

UPDATE commissions
SET visible = false,
    updated_at = now()
WHERE slug = 'soguk-savas';
