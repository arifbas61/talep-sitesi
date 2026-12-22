-- Hizmet adları, Google'da en çok aranan kelimeyi içersin (adresler aynı kalır).
UPDATE services SET name = 'Böcek İlaçlama (haşere, fare)' WHERE slug = 'hasere-ilaclama';
--> statement-breakpoint
UPDATE services SET name = 'Oto Çekici' WHERE slug = 'cekici-hizmeti';
--> statement-breakpoint
UPDATE services SET name = 'Eşya Depolama' WHERE slug = 'depolama';
--> statement-breakpoint
UPDATE services SET name = 'Uyducu (uydu ve anten kurulumu)' WHERE slug = 'uydu-ve-anten-kurulumu';
