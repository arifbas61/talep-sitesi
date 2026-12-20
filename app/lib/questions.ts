// Talep sihirbazında hizmete göre sorulan sorular (istemci ve sunucuda kullanılır).
// Önce hizmetin kendi soruları, yoksa sektörün genel soruları kullanılır.

export type Question = {
  id: string;
  label: string;
  type: "single" | "multi" | "number";
  options?: string[];
  unit?: string;
  required?: boolean;
};

const BY_SECTOR: Record<string, Question[]> = {
  "bakim-ve-ev-yardimi": [
    { id: "kim", label: "Kim için?", type: "single", options: ["Ev işleri", "Bebek / küçük çocuk", "Okul çağı çocuk", "Yaşlı", "Hasta / bakıma muhtaç"], required: true },
    { id: "siklik", label: "Ne sıklıkla?", type: "single", options: ["Tek seferlik", "Haftada 1-2 gün", "Hafta içi her gün", "Yatılı"], required: true },
    { id: "baslangic", label: "Ne zaman başlasın?", type: "single", options: ["Hemen", "Bu hafta içinde", "Bu ay içinde", "Henüz belli değil"] },
  ],
  "saglik-ve-guzellik": [
    { id: "yer", label: "Hizmeti nerede almak istersin?", type: "single", options: ["Evimde", "Uzmanın yerinde", "Online (görüntülü)", "Fark etmez"], required: true },
    { id: "kim", label: "Kim için?", type: "single", options: ["Kendim", "Çocuğum", "Yaşlı yakınım", "Başka biri"] },
  ],
  "evcil-hayvan": [
    { id: "hayvan", label: "Hangi hayvan?", type: "single", options: ["Köpek", "Kedi", "Kuş", "Diğer"], required: true },
    { id: "boy", label: "Boyutu", type: "single", options: ["Küçük", "Orta", "Büyük"] },
    { id: "adet", label: "Kaç hayvan?", type: "number" },
  ],
  "insaat-ve-tadilat": [
    { id: "mekan", label: "İş nerede yapılacak?", type: "single", options: ["Daire", "Müstakil ev / villa", "Ofis / dükkan", "Bina ortak alanı", "Diğer"], required: true },
    { id: "alan", label: "Yaklaşık kaç metrekare?", type: "number", unit: "m²" },
    { id: "malzeme", label: "Malzemeyi kim alacak?", type: "single", options: ["Usta/firma alsın", "Ben alacağım", "Görüşerek karar verelim"], required: true },
  ],
  "nakliyat-ve-lojistik": [
    { id: "yuk", label: "Ne taşınacak?", type: "single", options: ["Ev eşyası", "Ofis eşyası", "Birkaç parça eşya", "Ticari yük / palet", "Diğer"], required: true },
    { id: "varis", label: "Nereye taşınacak? (il / ilçe)", type: "single", options: ["Aynı il içinde", "Başka bir ile", "Yurt dışına"], required: true },
  ],
  temizlik: [
    { id: "mekan", label: "Nerenin temizliği?", type: "single", options: ["Ev", "Ofis / iş yeri", "Dükkan / mağaza", "Bina ortak alanı"], required: true },
    { id: "siklik", label: "Ne sıklıkla?", type: "single", options: ["Tek seferlik", "Haftada bir", "İki haftada bir", "Ayda bir"], required: true },
  ],
  otomotiv: [
    { id: "arac", label: "Araç tipi", type: "single", options: ["Otomobil", "SUV / arazi", "Hafif ticari", "Kamyon / ağır vasıta", "Motosiklet"], required: true },
    { id: "yil", label: "Model yılı", type: "number" },
  ],
  "bilisim-ve-yazilim": [
    { id: "kim", label: "Kimin için?", type: "single", options: ["Şahsım için", "Küçük işletme", "Orta / büyük şirket", "Kamu / dernek"], required: true },
    { id: "durum", label: "Projenin durumu", type: "single", options: ["Sıfırdan yapılacak", "Var olan geliştirilecek", "Bakım / destek"], required: true },
  ],
  "reklam-ve-tasarim": [
    { id: "kim", label: "Kimin için?", type: "single", options: ["Şahsım için", "Küçük işletme", "Orta / büyük şirket"], required: true },
    { id: "sure", label: "Tek iş mi, sürekli mi?", type: "single", options: ["Tek seferlik iş", "Aylık sürekli hizmet"], required: true },
  ],
  "organizasyon-ve-etkinlik": [
    { id: "kisi", label: "Kaç kişi katılacak?", type: "number", unit: "kişi", required: true },
    { id: "mekan", label: "Mekan durumu", type: "single", options: ["Mekan hazır", "Mekan da bulunsun", "Açık hava"], required: true },
  ],
  "egitim-ve-danismanlik": [
    { id: "kim", label: "Kimin için?", type: "single", options: ["Kendim", "Çocuğum", "Şirketim / çalışanlarım"], required: true },
    { id: "bicim", label: "Nasıl olsun?", type: "single", options: ["Yüz yüze", "Online", "Fark etmez"], required: true },
  ],
  "uretim-ve-endustri": [
    { id: "adet", label: "Yaklaşık adet / miktar", type: "number", required: true },
    { id: "teknik", label: "Teknik çizim ya da numune var mı?", type: "single", options: ["Teknik çizim var", "Numune var", "İkisi de var", "Yok, birlikte çıkaralım"], required: true },
    { id: "fatura", label: "Fatura gerekiyor mu?", type: "single", options: ["Evet, şirket adına", "Evet, şahsım adına", "Hayır"], required: true },
  ],
  "ev-hizmetleri-ve-tamir": [
    { id: "mekan", label: "Nerede?", type: "single", options: ["Daire", "Müstakil ev", "İş yeri"], required: true },
  ],
  "tamir-ve-teknik-servis": [
    { id: "kim", label: "Cihaz nerede kullanılıyor?", type: "single", options: ["Evde", "Restoran / kafe / otel", "Fabrika / atölye", "Ofis / mağaza", "Diğer"], required: true },
    { id: "nerede", label: "Tamir nerede yapılsın?", type: "single", options: ["Yerinde (servis gelsin)", "Cihazı servise götürebilirim", "Fark etmez"], required: true },
    { id: "garanti", label: "Cihaz garantili mi?", type: "single", options: ["Garantisi bitti", "Hâlâ garantili", "Bilmiyorum"], required: true },
    { id: "adet", label: "Kaç cihaz?", type: "number", unit: "adet" },
  ],
  "gida-toptanciligi-ve-tedarik": [
    { id: "isletme", label: "İşletmenin türü ne?", type: "single", options: ["Restoran / lokanta", "Kafe / pastane", "Otel", "Market / bakkal", "Catering / yemek şirketi", "Fırın", "Diğer"], required: true },
    { id: "siklik", label: "Ne sıklıkla alım yapacaksın?", type: "single", options: ["Tek seferlik", "Her gün", "Haftada bir-iki", "Ayda bir"], required: true },
    { id: "teslimat", label: "Teslimat nasıl olsun?", type: "single", options: ["Adresime teslim edilsin", "Depodan kendim alırım", "Fark etmez"], required: true },
    { id: "fatura", label: "Fatura türü", type: "single", options: ["Kurumsal fatura (şirket)", "Şahıs faturası"], required: true },
  ],
};

/** Sihirbazdaki genel adımların başlıkları; bazı sektörlerde farklı sorulur. */
export function wizardLabels(sectorSlug: string) {
  if (sectorSlug === "gida-toptanciligi-ve-tedarik") {
    return { when: "İlk teslimat ne zaman lazım?", place: "Teslimat hangi ile ve ilçeye?", description: "Hangi ürünlerden ne kadar istiyorsun?", example: "Örnek: Haftada 40 kg beyaz peynir, 20 kg kaşar ve 300 yumurta. Soğuk zincirle teslim olsun." };
  }
  if (sectorSlug === "tamir-ve-teknik-servis") {
    return { when: "Ne zaman yapılsın?", place: "Cihaz nerede?", description: "Cihazı ve arızayı anlat", example: "Örnek: 6 gözlü endüstriyel ocağın iki gözü yanmıyor, gaz geliyor ama ateş almıyor. Marka ve modeli şu." };
  }
  return null;
}

const BY_SERVICE: Record<string, Question[]> = {
  "fayans-ve-seramik-doseme": [
    { id: "yer", label: "Nereye döşenecek?", type: "multi", options: ["Banyo", "Mutfak", "Salon / oda zemini", "Balkon / teras", "Dış cephe / bahçe"], required: true },
    { id: "alan", label: "Yaklaşık kaç metrekare?", type: "number", unit: "m²", required: true },
    { id: "sokum", label: "Eski fayans sökülecek mi?", type: "single", options: ["Evet", "Hayır, boş yüzey", "Üzerine döşenecek"], required: true },
    { id: "malzeme", label: "Malzemeyi kim alacak?", type: "single", options: ["Usta/firma alsın", "Ben alacağım"], required: true },
  ],
  "cam-balkon": [
    { id: "tip", label: "Cam balkon tipi", type: "single", options: ["Katlanır", "Sürme", "Isıcamlı", "Fikrim yok, önerilsin"], required: true },
    { id: "uzunluk", label: "Balkon uzunluğu yaklaşık kaç metre?", type: "number", unit: "m" },
    { id: "kat", label: "Kaçıncı kat?", type: "number" },
  ],
  "mutfak-dolabi-yapimi": [
    { id: "kapsam", label: "Ne yapılacak?", type: "single", options: ["Sıfırdan komple mutfak", "Sadece dolap kapakları yenileme", "Ek dolap"], required: true },
    { id: "malzeme", label: "Kapak malzemesi", type: "single", options: ["Lake", "Akrilik", "Membran", "Laminat", "Masif ahşap", "Önerilsin"] },
    { id: "uzunluk", label: "Mutfak tezgah uzunluğu yaklaşık kaç metre?", type: "number", unit: "m" },
    { id: "tezgah", label: "Tezgah da yapılsın mı?", type: "single", options: ["Evet", "Hayır"] },
  ],
  "dogalgaz-tesisati": [
    { id: "is", label: "Ne yapılacak?", type: "single", options: ["Yeni tesisat ve proje", "Kombi bağlantısı", "Tesisat tadilatı / taşıma", "Gaz kaçağı kontrolü"], required: true },
    { id: "mekan", label: "Mekan", type: "single", options: ["Daire", "Müstakil ev", "İş yeri"], required: true },
    { id: "oda", label: "Kaç petek / oda?", type: "number" },
  ],
  "elektrikci": [
    { id: "is", label: "Ne lazım?", type: "multi", options: ["Arıza / sigorta atıyor", "Priz veya anahtar", "Avize / lamba", "Kablo yenileme", "Sigorta kutusu (pano)", "Komple elektrik tesisatı"], required: true },
    { id: "acil", label: "Ne kadar acil?", type: "single", options: ["Bugün", "Bu hafta", "Acelesi yok"], required: true },
  ],
  "tikaniklik-acma": [
    { id: "yer", label: "Tıkanıklık nerede?", type: "multi", options: ["Lavabo", "Klozet", "Banyo / duş gideri", "Mutfak gideri", "Ana kanalizasyon / rögar"], required: true },
    { id: "acil", label: "Ne kadar acil?", type: "single", options: ["Hemen, su taşıyor", "Bugün", "Bu hafta"], required: true },
  ],
  "pimapen-ve-pencere-tamiri": [
    { id: "sorun", label: "Sorun ne?", type: "multi", options: ["Kapanmıyor / sıkışıyor", "Kol veya menteşe kırık", "Fitil / hava alıyor", "Cam kırık", "Ayar gerekiyor"], required: true },
    { id: "adet", label: "Kaç pencere / kapı?", type: "number", required: true },
  ],
  "su-kacagi-tespiti": [
    { id: "belirti", label: "Ne fark ettin?", type: "multi", options: ["Faturada artış", "Duvarda / tavanda nem", "Alt kata su sızıyor", "Sayaç dönüyor"], required: true },
    { id: "kirma", label: "Bulunduktan sonra tamir de yapılsın mı?", type: "single", options: ["Evet, tamir de", "Sadece tespit"], required: true },
  ],
  "guvenlik-kamerasi-kurulumu": [
    { id: "adet", label: "Kaç kamera?", type: "number", required: true },
    { id: "yer", label: "Nereye?", type: "single", options: ["Ev", "İş yeri / dükkan", "Site / apartman", "Depo / fabrika"], required: true },
    { id: "izleme", label: "Telefondan izleme olsun mu?", type: "single", options: ["Evet", "Hayır"] },
  ],
  "petek-temizligi": [
    { id: "adet", label: "Kaç petek?", type: "number", required: true },
    { id: "yontem", label: "Yöntem", type: "single", options: ["Makineyle ilaçlı temizlik", "Önerilsin"] },
    { id: "kombi", label: "Kombi bakımı da yapılsın mı?", type: "single", options: ["Evet", "Hayır"] },
  ],
  "bos-ev-temizligi": [
    { id: "oda", label: "Ev kaç oda?", type: "single", options: ["1+0 / 1+1", "2+1", "3+1", "4+1 ve üzeri"], required: true },
    { id: "durum", label: "Evin durumu", type: "single", options: ["Taşınma sonrası, normal kirli", "Tadilat sonrası (boya, toz)", "Çok kirli / uzun süre boş kaldı"], required: true },
  ],
  "hamal-hizmeti": [
    { id: "kisi", label: "Kaç hamal lazım?", type: "number", required: true },
    { id: "is", label: "Ne taşınacak?", type: "single", options: ["Eşya yükleme / indirme", "Kat çıkarma (asansörsüz)", "Malzeme / inşaat malzemesi", "Diğer"], required: true },
    { id: "sure", label: "Tahmini süre", type: "single", options: ["1-2 saat", "Yarım gün", "Tam gün"] },
  ],
  "havalimani-ve-vip-transfer": [
    { id: "yon", label: "Transfer", type: "single", options: ["Havalimanına", "Havalimanından", "Gidiş dönüş", "Şehir içi VIP"], required: true },
    { id: "kisi", label: "Kaç kişi?", type: "number", required: true },
    { id: "arac", label: "Araç tipi", type: "single", options: ["Binek", "Vito / minivan", "Minibüs", "Fark etmez"] },
  ],
  "direksiyon-dersi-ve-surucu-kursu": [
    { id: "is", label: "Ne lazım?", type: "single", options: ["Ehliyet kursu (sıfırdan)", "Ehliyetim var, direksiyon pratiği", "Sınavdan kaldım, ek ders"], required: true },
    { id: "vites", label: "Vites", type: "single", options: ["Manuel", "Otomatik"], required: true },
  ],
  "sinav-koclugu": [
    { id: "sinav", label: "Hangi sınav?", type: "single", options: ["LGS", "YKS (TYT/AYT)", "KPSS", "ALES / DGS", "Diğer"], required: true },
    { id: "sekil", label: "Nasıl?", type: "single", options: ["Yüz yüze", "Online", "Fark etmez"], required: true },
  ],
  "ev-yardimcisi": [
    { id: "siklik", label: "Ne sıklıkla?", type: "single", options: ["Tek seferlik", "Haftada 1 gün", "Haftada 2-3 gün", "Hafta içi her gün", "Yatılı"], required: true },
    { id: "oda", label: "Ev kaç oda?", type: "single", options: ["1+1", "2+1", "3+1", "4+1 ve üzeri"], required: true },
    { id: "isler", label: "Hangi işler?", type: "multi", options: ["Temizlik", "Ütü", "Yemek", "Çocuk takibi"] },
  ],
  "cocuk-bakicisi": [
    { id: "yas", label: "Çocuğun yaşı", type: "single", options: ["0-1 yaş", "1-3 yaş", "3-6 yaş", "6 yaş üzeri"], required: true },
    { id: "siklik", label: "Çalışma şekli", type: "single", options: ["Gündüzlü, hafta içi", "Yatılı", "Saatlik / akşam", "Hafta sonu"], required: true },
    { id: "cocuk", label: "Kaç çocuk?", type: "number" },
  ],
  "yasli-ve-hasta-bakicisi": [
    { id: "durum", label: "Bakım gereken kişinin durumu", type: "single", options: ["Kendi işini görüyor, refakat yeter", "Yarı bağımlı", "Yatağa bağımlı", "Ameliyat sonrası"], required: true },
    { id: "siklik", label: "Çalışma şekli", type: "single", options: ["Gündüzlü", "Yatılı", "Gece refakat", "Hastanede refakat"], required: true },
  ],
  "psikolog-ve-terapi": [
    { id: "kim", label: "Kim için?", type: "single", options: ["Kendim", "Çift terapisi", "Çocuk / ergen", "Aile"], required: true },
    { id: "sekil", label: "Görüşme şekli", type: "single", options: ["Yüz yüze", "Online", "Fark etmez"], required: true },
  ],
  "kuafor-gelin-saci-ve-makyaj": [
    { id: "is", label: "Ne lazım?", type: "multi", options: ["Gelin saçı", "Gelin makyajı", "Nişan / davet saçı ve makyajı", "Evde kuaför"], required: true },
    { id: "yer", label: "Nerede?", type: "single", options: ["Evde / otelde", "Salonda"], required: true },
    { id: "kisi", label: "Kaç kişi?", type: "number" },
  ],
  "kopek-egitimi-ve-gezdirme": [
    { id: "is", label: "Ne lazım?", type: "single", options: ["Temel itaat eğitimi", "Davranış sorunu", "Günlük gezdirme", "Yavru eğitimi"], required: true },
    { id: "boy", label: "Köpeğin boyutu", type: "single", options: ["Küçük", "Orta", "Büyük"], required: true },
  ],
  "grafik-tasarim": [
    { id: "is", label: "Ne tasarlanacak?", type: "multi", options: ["Logo", "Kurumsal kimlik", "Sosyal medya görselleri", "Afiş / broşür / katalog", "Ambalaj / etiket", "Menü"], required: true },
    { id: "teslim", label: "Ne zamana lazım?", type: "single", options: ["Bu hafta", "Bu ay", "Acelesi yok"] },
  ],
  "kamyonet-ve-panelvan-nakliye": [
    { id: "yuk", label: "Ne taşınacak?", type: "single", options: ["Birkaç parça eşya", "Öğrenci / 1+1 ev", "Ticari mal / koli", "Beyaz eşya"], required: true },
    { id: "hamal", label: "Taşıma yardımı lazım mı?", type: "single", options: ["Evet, şoför yardım etsin", "Hayır, sadece araç"], required: true },
  ],
  "boya-badana": [
    { id: "mekan", label: "Neresi boyanacak?", type: "single", options: ["Daire (içi)", "Müstakil ev (içi)", "Ofis / dükkan", "Dış cephe"], required: true },
    { id: "oda", label: "Kaç oda?", type: "single", options: ["1+0 / 1+1", "2+1", "3+1", "4+1 ve üzeri", "Sadece birkaç duvar"], required: true },
    { id: "tavan", label: "Tavanlar da boyanacak mı?", type: "single", options: ["Evet", "Hayır"], required: true },
    { id: "malzeme", label: "Boyayı kim alacak?", type: "single", options: ["Usta alsın", "Ben alacağım"], required: true },
    { id: "esya", label: "Ev boş mu?", type: "single", options: ["Boş", "Eşyalı"], required: true },
  ],
  "evden-eve-nakliyat": [
    { id: "ev", label: "Evin büyüklüğü", type: "single", options: ["1+0 / 1+1", "2+1", "3+1", "4+1 ve üzeri"], required: true },
    { id: "varis", label: "Nereye?", type: "single", options: ["Aynı il içinde", "Başka bir ile"], required: true },
    { id: "kat_cikis", label: "Çıkış adresi kaçıncı kat?", type: "number", unit: ". kat" },
    { id: "asansor", label: "Asansör var mı?", type: "single", options: ["İki adreste de var", "Sadece birinde var", "Yok"], required: true },
    { id: "paket", label: "Paketleme de yapılsın mı?", type: "single", options: ["Evet, her şeyi paketlesinler", "Sadece kırılacakları", "Hayır, ben paketlerim"], required: true },
  ],
  "ev-temizligi": [
    { id: "ev", label: "Evin büyüklüğü", type: "single", options: ["1+0 / 1+1", "2+1", "3+1", "4+1 ve üzeri"], required: true },
    { id: "banyo", label: "Kaç banyo?", type: "single", options: ["1", "2", "3 ve üzeri"], required: true },
    { id: "siklik", label: "Ne sıklıkla?", type: "single", options: ["Tek seferlik", "Haftada bir", "İki haftada bir", "Ayda bir"], required: true },
    { id: "ekstra", label: "Ekstra işler", type: "multi", options: ["Cam silme", "Ütü", "Buzdolabı içi", "Fırın içi", "Balkon"] },
  ],
  "komple-ev-tadilati": [
    { id: "ev", label: "Evin büyüklüğü", type: "single", options: ["1+1", "2+1", "3+1", "4+1 ve üzeri"], required: true },
    { id: "alan", label: "Yaklaşık kaç metrekare?", type: "number", unit: "m²" },
    { id: "isler", label: "Neler yapılacak?", type: "multi", options: ["Mutfak", "Banyo", "Zemin", "Boya", "Elektrik", "Su tesisatı", "Kapı / pencere", "Alçıpan"], required: true },
    { id: "proje", label: "Proje / çizim var mı?", type: "single", options: ["Var", "Yok, tasarım da yapılsın"], required: true },
  ],
  "klima-montaj-ve-bakim": [
    { id: "is", label: "Ne yapılacak?", type: "single", options: ["Yeni klima montajı", "Bakım / temizlik", "Arıza tamiri", "Söküm / taşıma"], required: true },
    { id: "adet", label: "Kaç klima?", type: "number", unit: "adet", required: true },
    { id: "btu", label: "Klimanın gücü", type: "single", options: ["9.000 BTU", "12.000 BTU", "18.000 BTU", "24.000 BTU ve üzeri", "Bilmiyorum"] },
  ],
  "kombi-bakim-ve-tamiri": [
    { id: "is", label: "Ne yapılacak?", type: "single", options: ["Yıllık bakım", "Arıza tamiri", "Yeni kombi montajı", "Petek temizliği"], required: true },
    { id: "marka", label: "Kombinin markası", type: "single", options: ["Vaillant", "Demirdöküm", "Bosch", "ECA", "Baymak", "Buderus", "Diğer / bilmiyorum"] },
  ],
  "web-sitesi-yapimi": [
    { id: "tur", label: "Ne tür bir site?", type: "single", options: ["Tanıtım / kurumsal site", "Blog / içerik sitesi", "Randevu / rezervasyon", "Diğer"], required: true },
    { id: "sayfa", label: "Yaklaşık kaç sayfa?", type: "single", options: ["1-5", "6-15", "16 ve üzeri", "Bilmiyorum"], required: true },
    { id: "icerik", label: "Yazı ve görseller hazır mı?", type: "single", options: ["Hazır", "Kısmen hazır", "Hazırlanması gerekiyor"], required: true },
    { id: "ekstra", label: "Ek istekler", type: "multi", options: ["Alan adı ve barındırma", "SEO", "Çok dilli", "Yönetim paneli"] },
  ],
  "koltuk-yikama": [
    { id: "takim", label: "Ne yıkanacak?", type: "multi", options: ["Koltuk takımı", "Köşe koltuk", "Tekli koltuk", "Sandalye", "Yatak", "Araç koltuğu"], required: true },
    { id: "kisilik", label: "Toplam kaç kişilik oturma?", type: "number", unit: "kişilik" },
  ],
  "parca-esya-tasima": [
    { id: "esya", label: "Ne taşınacak?", type: "multi", options: ["Buzdolabı", "Çamaşır makinesi", "Koltuk", "Yatak / baza", "Dolap", "Koliler", "Diğer"], required: true },
    { id: "varis", label: "Nereye?", type: "single", options: ["Aynı il içinde", "Başka bir ile"], required: true },
  ],
  "su-tesisati": [
    { id: "is", label: "Sorun ne?", type: "single", options: ["Su kaçağı", "Tıkanıklık", "Musluk / batarya değişimi", "Komple tesisat yenileme", "Diğer"], required: true },
    { id: "acil", label: "Acil mi?", type: "single", options: ["Evet, hemen", "Birkaç gün içinde olur"], required: true },
  ],
  "ozel-ders": [
    { id: "ders", label: "Hangi ders?", type: "single", options: ["Matematik", "Fen bilimleri", "Türkçe / edebiyat", "İngilizce", "LGS hazırlık", "YKS hazırlık", "Müzik", "Diğer"], required: true },
    { id: "seviye", label: "Seviye", type: "single", options: ["İlkokul", "Ortaokul", "Lise", "Üniversite", "Yetişkin"], required: true },
    { id: "bicim", label: "Nasıl olsun?", type: "single", options: ["Yüz yüze", "Online", "Fark etmez"], required: true },
    { id: "saat", label: "Haftada kaç saat?", type: "number", unit: "saat" },
  ],
  "dugun-organizasyonu": [
    { id: "kisi", label: "Kaç davetli?", type: "number", unit: "kişi", required: true },
    { id: "tur", label: "Ne tür bir tören?", type: "single", options: ["Düğün", "Nişan", "Kına", "Söz / isteme"], required: true },
    { id: "hizmet", label: "Neler gerekiyor?", type: "multi", options: ["Mekan", "Yemek", "Müzik / DJ", "Süsleme", "Fotoğraf / video", "Gelin arabası"], required: true },
  ],
};

export function questionsFor(serviceSlug: string, sectorSlug: string): Question[] {
  return BY_SERVICE[serviceSlug] ?? BY_SECTOR[sectorSlug] ?? [];
}

export const WHEN_OPTIONS = ["Bir an önce", "Bu hafta içinde", "Bu ay içinde", "Belirli bir tarihte", "Tarih esnek"] as const;

/** Açıklamanın gerçek bir iş tarifi olup olmadığını kabaca kontrol eder. Sorun varsa mesaj döner. */
export function descriptionProblem(text: string) {
  const t = text.trim();
  if (t.length < 20) return "Biraz daha detay yaz (en az 20 karakter). Firmalar ne kadar bilgi alırsa o kadar doğru fiyat verir.";
  if (t.length > 3000) return "Açıklama en fazla 3000 karakter olabilir.";
  const lower = t.toLocaleLowerCase("tr-TR");
  if (/^(deneme|test|asdf|qwe|xxx|aaa)/.test(lower) || /(.)\1{6,}/.test(lower)) return "Açıklama gerçek bir iş tarifi gibi görünmüyor. İhtiyacını kendi cümlelerinle anlat.";
  if (new Set(lower.replace(/\s/g, "")).size < 8) return "Açıklama çok kısa ya da tekrarlı. İşi biraz daha anlat.";
  if (/(\+?90|0)?\s*5\d{2}\s*\d{3}\s*\d{2}\s*\d{2}/.test(t) || /[\w.+-]+@[\w-]+\.\w{2,}/.test(t)) {
    return "Güvenliğin için açıklamaya telefon ya da e-posta yazma. Teklif kabul ettiğinde iletişim bilgilerin paylaşılır.";
  }
  return null;
}
