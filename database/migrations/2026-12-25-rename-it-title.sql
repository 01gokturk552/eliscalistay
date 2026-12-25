UPDATE people
SET title = REPLACE(title, 'IT (Bilgi Teknolojileri)', 'IT')
WHERE title LIKE '%IT (Bilgi Teknolojileri)%';
