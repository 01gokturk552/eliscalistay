WITH seed(name, title, sort_order) AS (
  VALUES
    ('Yiğit Efe Sevir', 'Genel Koordinatör', 1),
    ('Eylül Şahin', 'Genel Koordinatör', 2),
    ('Elif Nil Çamoğlu', 'Genel Sekreter', 3),
    ('Kerem Aytekin', 'Genel Sekreter', 4),
    ('Eylül Saral', 'Organizasyon Başkanı', 5),
    ('Akif Efe Altunsoy', 'IT (Bilgi Teknolojileri) · Başkan', 6),
    ('Ebrar Aygün', 'IT (Bilgi Teknolojileri) · Başkan', 7),
    ('Belinay Ceylin Koç', 'Finans · Başkan', 8),
    ('Hilal Aylin', 'Finans · Başkan', 9),
    ('Zehra Şayir', 'PR (Halkla İlişkiler) · Başkan', 10),
    ('Yiğit Hatipoğlu', 'PR (Halkla İlişkiler) · Başkan', 11),
    ('Öykü Aydın', 'Saha ve Operasyon · Başkan', 12),
    ('Nisan Kılıç', 'Saha ve Operasyon · Başkan', 13),
    ('Zeynep Kethüda', 'Akademi · Başkan', 14),
    ('Berken Bahadır Kışlakçı', 'Akademi · Başkan', 15),
    ('Melek Dede', 'Güvenlik · Başkan', 16),
    ('Gökalp Yiğit Gültekin', 'Press (Basın) · Başkan', 17),
    ('Tuana Naz Abacı', 'Press (Basın) · Başkan', 18)
)
INSERT INTO people (section, name, title, sort_order, visible)
SELECT 'team', seed.name, seed.title, seed.sort_order, true
FROM seed
WHERE NOT EXISTS (
  SELECT 1 FROM people existing
  WHERE existing.section = 'team' AND existing.name = seed.name
);
