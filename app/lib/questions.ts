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
