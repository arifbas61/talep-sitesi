// Başlangıç verisi: sektörler, hizmetler, iller. ilk migration: drizzle/0001_seed_catalog.sql
const slug = (s) =>
  s.toLocaleLowerCase("tr-TR")
    .replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u")
    .replace(/&/g, "ve").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const sectors = [
  ["İnşaat ve Tadilat", "🏗️", "Ev ve iş yeri tadilatı, boya, tesisat, yalıtım", ["Boya Badana", "Komple Ev Tadilatı", "Banyo Tadilatı", "Mutfak Tadilatı", "Elektrik Tesisatı", "Su Tesisatı", "Isı Yalıtımı (Mantolama)", "Alçıpan ve Asma Tavan", "Parke ve Zemin Döşeme", "Çatı Tamiri ve Yapımı", "PVC ve Alüminyum Doğrama"]],
  ["Nakliyat ve Lojistik", "🚚", "Evden eve nakliyat, yük taşıma, depolama", ["Evden Eve Nakliyat", "Ofis Taşıma", "Şehirler Arası Nakliyat", "Parça Eşya Taşıma", "Kargo ve Kurye", "Depolama", "Uluslararası Lojistik", "Soğuk Zincir Taşıma"]],
  ["Temizlik", "🧹", "Ev, ofis ve inşaat sonrası temizlik", ["Ev Temizliği", "Ofis Temizliği", "İnşaat Sonrası Temizlik", "Koltuk Yıkama", "Halı Yıkama", "Cam Temizliği", "Dezenfeksiyon ve İlaçlama"]],
  ["Otomotiv", "🚗", "Araç bakım, onarım ve kiralama", ["Araç Bakım ve Servis", "Kaporta ve Boya", "Oto Ekspertiz", "Lastik ve Jant", "Araç Kiralama", "Çekici Hizmeti"]],
  ["Bilişim ve Yazılım", "💻", "Web, mobil uygulama, yazılım ve IT hizmetleri", ["Web Sitesi Yapımı", "E-ticaret Sitesi", "Mobil Uygulama Geliştirme", "Özel Yazılım", "IT Destek ve Bakım", "Siber Güvenlik", "Sunucu ve Bulut Hizmetleri"]],
  ["Reklam ve Tasarım", "🎨", "Grafik tasarım, dijital pazarlama, baskı", ["Logo ve Kurumsal Kimlik", "Sosyal Medya Yönetimi", "Dijital Reklam (Google, Meta)", "SEO Hizmeti", "Fotoğraf ve Video Çekimi", "Matbaa ve Baskı", "Tabela ve Reklam Panosu"]],
  ["Organizasyon ve Etkinlik", "🎉", "Düğün, toplantı, etkinlik hizmetleri", ["Düğün Organizasyonu", "Kurumsal Etkinlik", "Catering", "Ses ve Işık Sistemleri", "Doğum Günü Organizasyonu", "Fuar Stand Tasarımı"]],
  ["Eğitim ve Danışmanlık", "📚", "Özel ders, kurs ve profesyonel danışmanlık", ["Özel Ders", "Yabancı Dil Eğitimi", "Mali Müşavirlik", "Hukuki Danışmanlık", "İş Sağlığı ve Güvenliği", "İnsan Kaynakları Danışmanlığı"]],
  ["Üretim ve Endüstri", "🏭", "Fason üretim, makine, metal ve ambalaj", ["Fason Üretim", "Metal İşleme ve Kaynak", "CNC ve Lazer Kesim", "Ambalaj Üretimi", "Makine Bakım ve Onarım", "Endüstriyel Otomasyon"]],
  ["Ev Hizmetleri ve Tamir", "🔧", "Beyaz eşya, klima, çilingir ve tadilat ustaları", ["Klima Montaj ve Bakım", "Kombi Bakım ve Tamiri", "Beyaz Eşya Tamiri", "Mobilya Montajı", "Çilingir", "Bahçe Bakımı", "Haşere İlaçlama"]],
];

const cities = ["Adana","Adıyaman","Afyonkarahisar","Ağrı","Amasya","Ankara","Antalya","Artvin","Aydın","Balıkesir","Bilecik","Bingöl","Bitlis","Bolu","Burdur","Bursa","Çanakkale","Çankırı","Çorum","Denizli","Diyarbakır","Edirne","Elazığ","Erzincan","Erzurum","Eskişehir","Gaziantep","Giresun","Gümüşhane","Hakkari","Hatay","Isparta","Mersin","İstanbul","İzmir","Kars","Kastamonu","Kayseri","Kırklareli","Kırşehir","Kocaeli","Konya","Kütahya","Malatya","Manisa","Kahramanmaraş","Mardin","Muğla","Muş","Nevşehir","Niğde","Ordu","Rize","Sakarya","Samsun","Siirt","Sinop","Sivas","Tekirdağ","Tokat","Trabzon","Tunceli","Şanlıurfa","Uşak","Van","Yozgat","Zonguldak","Aksaray","Bayburt","Karaman","Kırıkkale","Batman","Şırnak","Bartın","Ardahan","Iğdır","Yalova","Karabük","Kilis","Osmaniye","Düzce"];

const q = (s) => (s == null ? "NULL" : `'${String(s).replace(/'/g, "''")}'`);
const out = ["-- Otomatik üretildi: scripts/seed-data.mjs", "DELETE FROM services;", "DELETE FROM sectors;", "DELETE FROM cities;"];
sectors.forEach(([name, icon, desc, svcs], i) => {
  const sid = i + 1;
  out.push(`INSERT INTO sectors (id, name, slug, icon, description, sort) VALUES (${sid}, ${q(name)}, ${q(slug(name))}, ${q(icon)}, ${q(desc)}, ${i});`);
  svcs.forEach((s, j) => out.push(`INSERT INTO services (sector_id, name, slug, sort) VALUES (${sid}, ${q(s)}, ${q(slug(s))}, ${j});`));
});
cities.forEach((c, i) => out.push(`INSERT INTO cities (id, name, slug) VALUES (${i + 1}, ${q(c)}, ${q(slug(c))});`));
console.log(out.join("\n"));
