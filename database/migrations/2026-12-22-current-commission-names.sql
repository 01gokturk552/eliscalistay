UPDATE commissions
SET name = CASE slug
  WHEN 'mars-2050' THEN 'Mars 2050 Komisyonu'
  WHEN 'matrix' THEN 'Matrix Komisyonu'
  WHEN 'uluslararasi' THEN 'Uluslararası İlişkiler Komisyonu'
  WHEN 'siyaset' THEN 'Siyaset Komisyonu'
  WHEN 'hukuk' THEN 'Hukuk ve İnsan Hakları Komisyonu'
  WHEN 'ekonomi' THEN 'Ekonomi Komisyonu'
  WHEN 'black-mirror' THEN 'Bilim ve Teknoloji Komisyonu'
  WHEN 'toplum' THEN 'Toplum ve Psikoloji Komisyonu'
  WHEN 'kultur' THEN 'Kültür ve Sanat Komisyonu'
END,
updated_at = now()
WHERE slug IN ('mars-2050','matrix','uluslararasi','siyaset','hukuk','ekonomi','black-mirror','toplum','kultur');
