// Hizmet rehberleri: /hizmet/:slug sayfasında gösterilir (SEO içeriği).
// Fiyat rakamı yazılmaz; gerçek teklif verisi biriktikçe fiyat rehberleri ayrıca eklenecek.

import { REHBERLER_INSAAT } from "./rehberler-insaat";
import { REHBERLER_EV } from "./rehberler-ev";
import { REHBERLER_ISLETME } from "./rehberler-isletme";
import { REHBERLER_ARAMA } from "./rehberler-arama";

export type RehberBolum = { baslik: string; paragraflar?: string[]; maddeler?: string[] };
export type Rehber = {
  guncelleme: string; // YYYY-MM-DD
  ozet: string; // meta açıklama + giriş paragrafı
  bolumler: RehberBolum[];
  sorulacaklar: string[]; // firmaya sorulacak sorular
  sss: { q: string; a: string }[];
};

export const REHBERLER: Record<string, Rehber> = {
  "boya-badana": {
    guncelleme: "2026-12-18",
    ozet:
      "Boya badana yaptırmadan önce bilmen gerekenler: işin kapsamı, kaç gün süreceği, boya seçimi, fiyatı neyin belirlediği ve ustaya sorman gereken sorular.",
    bolumler: [
      {
        baslik: "Boya badana işi neleri kapsar?",
        paragraflar: [
          "Boya badana yalnızca duvara boya sürmekten ibaret değildir. İyi bir işin büyük kısmı hazırlıktır: eşyaların korunması, yüzeyin temizlenmesi, çatlak ve deliklerin macunla doldurulması, zımparalama ve gerekirse astar.",
          "Teklif alırken firmanın hangi adımları fiyata dahil ettiğini mutlaka sor. İki teklif arasındaki fark çoğu zaman bu hazırlık adımlarından gelir.",
        ],
        maddeler: [
          "Mobilya ve zeminin naylon ve bantla korunması",
          "Kabaran boyanın kazınması, çatlakların macunlanması",
          "Zımpara ve toz alma",
          "Astar (yeni sıva, rutubet izi veya koyu renkten açığa geçişte gerekir)",
          "Genellikle iki kat son kat boya",
          "Tavan, kapı, kasa ve kalorifer peteği boyası (ayrıca belirtilmezse dahil olmayabilir)",
          "İş bitince temizlik ve eşyaların yerine konması",
        ],
      },
      {
        baslik: "Ne kadar sürer?",
        paragraflar: [
          "Boş bir dairede iş daha hızlı ilerler, eşyalı evde koruma ve taşıma zaman alır. Macun ve astar gereken duvarlarda her katın kuruması beklenir, bu yüzden aceleyle yapılan iş kısa sürede kendini belli eder.",
          "Firmaya kaç kişilik ekiple geleceğini ve işin kaç gün süreceğini yazılı olarak sor. Evde yaşamaya devam edeceksen odaların sırayla boyanmasını isteyebilirsin.",
        ],
      },
      {
        baslik: "Fiyatı neler belirler?",
        maddeler: [
          "Boyanacak alan: oda sayısı yerine metrekare veya duvar alanı üzerinden fiyat daha adil olur",
          "Duvarın durumu: macun, alçı ve rutubet onarımı işi uzatır",
          "Boyanın türü ve markası: silinebilir, mat, ipek mat, antibakteriyel gibi seçenekler fiyatı değiştirir",
          "Boyayı kimin alacağı: malzeme dahil mi, sadece işçilik mi",
          "Tavan, kapı ve pencere doğramaları gibi ek yüzeyler",
          "Renk değişimi: koyudan açığa geçişte fazladan kat gerekir",
        ],
      },
      {
        baslik: "Boya seçerken dikkat edilecekler",
        paragraflar: [
          "Mutfak, koridor ve çocuk odası gibi sık temas edilen yerlerde silinebilir boya uzun vadede daha ekonomiktir. Banyo ve rutubetli alanlarda küf önleyici ürünler tercih edilir. Tavanlarda genellikle mat beyaz kullanılır, ışığı eşit yayar.",
          "Boyayı ustaya bırakıyorsan teklifte boyanın marka ve ürün adının yazmasını iste. Böylece farklı teklifleri gerçekten karşılaştırabilirsin.",
        ],
      },
    ],
    sorulacaklar: [
      "Fiyata macun, zımpara ve astar dahil mi?",
      "Hangi marka ve ürünü kullanacaksınız, kaç kat atacaksınız?",
      "Tavan, kapı ve kalorifer petekleri fiyata dahil mi?",
      "Eşyaları kim koruyacak ve taşıyacak?",
      "İş kaç gün sürer, kaç kişi gelir?",
      "İş bitince temizlik yapıyor musunuz?",
      "İşçiliğe garanti veriyor musunuz, fatura kesiyor musunuz?",
    ],
    sss: [
      { q: "Boya badana için evi boşaltmak gerekir mi?", a: "Gerekmez. Eşyalar odanın ortasında toplanıp örtülür. Ama boş evde iş daha hızlı biter ve genellikle daha uygun fiyatlı olur." },
      { q: "Astar her zaman şart mı?", a: "Hayır. Yeni sıva, alçı onarımı, rutubet izi ya da koyu renkten açık renge geçişte gerekir. Sağlam ve aynı tonda boyalı duvarda çoğu zaman gerekmez." },
      { q: "Boya kokusu ne kadar sürer?", a: "Su bazlı boyalarda koku genellikle bir iki gün içinde azalır. Bu sürede odayı havalandırmak yeterlidir." },
      { q: "Kışın boya yapılır mı?", a: "Yapılır. Önemli olan ortamın çok soğuk ve nemli olmaması, boyanın kuruyabilmesi için odanın ısıtılıp havalandırılmasıdır." },
    ],
  },

  "evden-eve-nakliyat": {
    guncelleme: "2026-12-18",
    ozet:
      "Evden eve nakliyatta firma seçerken bakılacaklar: hizmetin kapsamı, sigorta, ekspertiz, taşıma günü planı ve nakliyeciye sorman gereken sorular.",
    bolumler: [
      {
        baslik: "Evden eve nakliyat hizmeti neleri kapsar?",
        paragraflar: [
          "Profesyonel nakliyat firmaları eşyaları paketler, söküp takılması gerekenleri söker, taşır ve yeni evde yerleştirir. Hangi işlerin fiyata dahil olduğu firmadan firmaya değişir, bu yüzden teklifleri madde madde karşılaştırmak gerekir.",
        ],
        maddeler: [
          "Eşyaların ambalajlanması (koli, balonlu naylon, battaniye)",
          "Mobilya sökme ve kurma (dolap, yatak, masa)",
          "Asansörlü taşıma (yüksek katlarda dış cephe asansörü)",
          "Kapalı kasa araçla taşıma",
          "Yeni evde yerleştirme ve ambalajların toplanması",
          "Beyaz eşya ve avize sökme takma (çoğu firmada ayrıca belirtilir)",
        ],
      },
      {
        baslik: "Ekspertiz neden önemli?",
        paragraflar: [
          "Güvenilir bir firma fiyat vermeden önce eşyaları yerinde ya da görüntülü görüşmeyle görmek ister. Eşya miktarı, kat, asansör durumu ve aracın binaya yaklaşabileceği mesafe fiyatı doğrudan etkiler.",
          "Telefonda eşyaları görmeden kesin fiyat veren firmaya dikkat et; taşıma günü ek ücret çıkma ihtimali yüksektir. Talebini oluştururken fotoğraf eklersen firmalar daha doğru teklif verir.",
        ],
      },
      {
        baslik: "Fiyatı neler belirler?",
        maddeler: [
          "Eşya miktarı ve evin büyüklüğü",
          "Mesafe: aynı şehir içi mi, şehirlerarası mı",
          "Kat ve asansör durumu, dış cephe asansörü ihtiyacı",
          "Paketleme hizmetinin dahil olup olmadığı",
          "Taşınma tarihi: ay başı, ay sonu ve hafta sonları daha yoğundur",
          "Piyano, kasa, büyük akvaryum gibi özel eşyalar",
        ],
      },
      {
        baslik: "Taşınma gününden önce yapılacaklar",
        maddeler: [
          "Taşıma tarihini ve saatini yazılı olarak teyit et",
          "Değerli eşyaları, belgeleri ve takıları kendin taşı",
          "Buzdolabını bir gün önceden boşalt ve kapıyı açık bırak",
          "Yeni evde hangi eşyanın hangi odaya gideceğini kolilerin üzerine yaz",
          "Eski ve yeni binanın yönetimine taşınma saatini bildir, asansör ve park yeri için izin al",
          "Elektrik, su ve doğalgaz aboneliklerini önceden ayarla",
        ],
      },
      {
        baslik: "Sigorta ve sözleşme",
        paragraflar: [
          "Taşıma sırasında oluşabilecek hasar için firmanın sigortası olup olmadığını ve neyi kapsadığını sor. Anlaşmayı yazılı sözleşmeyle yap; sözleşmede tarih, adresler, dahil hizmetler ve toplam fiyat açıkça yazmalıdır.",
        ],
      },
    ],
    sorulacaklar: [
      "Fiyata paketleme, sökme takma ve yerleştirme dahil mi?",
      "Eşyaları görmeden mi fiyat veriyorsunuz, ekspertiz yapıyor musunuz?",
      "Taşıma sigortanız var mı, neyi kapsıyor?",
      "Kapalı kasa araç mı kullanıyorsunuz, kaç kişi gelecek?",
      "Dış cephe asansörü gerekirse ücreti ayrı mı?",
      "Yazılı sözleşme ve fatura veriyor musunuz?",
      "Taşıma günü ek ücret çıkabilecek durumlar neler?",
    ],
    sss: [
      { q: "Nakliyat için ne kadar önceden firma ayarlamalıyım?", a: "Mümkünse iki üç hafta önceden. Ay başı, ay sonu ve yaz aylarında firmalar daha erken dolar." },
      { q: "Paketlemeyi kendim yapsam fiyat düşer mi?", a: "Genellikle düşer. Ama kırılacak eşyalarda hasar sorumluluğu konusunda firmayla önceden anlaşman gerekir." },
      { q: "Şehirlerarası taşımada eşyalar ne zaman ulaşır?", a: "Mesafeye ve aracın başka yük alıp almadığına bağlıdır. Teslim tarihini sözleşmeye yazdır." },
      { q: "Hasar olursa ne yapmalıyım?", a: "Teslim sırasında hasarı fotoğraflayıp tutanağa yazdır ve firmaya hemen yazılı bildir. Sigorta başvurusu için bu kayıt gerekir." },
    ],
  },

  "ev-temizligi": {
    guncelleme: "2026-12-18",
    ozet:
      "Ev temizliği yaptırmadan önce bilmen gerekenler: genel temizlikle detaylı temizlik farkı, malzemeyi kimin getireceği, süre ve firmaya sorman gereken sorular.",
    bolumler: [
      {
        baslik: "Ev temizliği türleri",
        maddeler: [
          "Düzenli temizlik: haftalık ya da iki haftada bir; toz alma, süpürme, silme, banyo ve mutfak",
          "Detaylı (genel) temizlik: dolap içleri, cam ve çerçeveler, fayans araları, kapı ve süpürgelikler",
          "Taşınma öncesi veya sonrası temizlik: boş evde her yüzeyin baştan sona temizlenmesi",
          "Bayram veya mevsim temizliği: perde, halı ve yüksek yerleri de kapsayan kapsamlı temizlik",
        ],
      },
      {
        baslik: "Fiyata neler dahil olmalı?",
        paragraflar: [
          "Teklif alırken hangi odaların ve hangi işlerin kapsama girdiğini netleştir. \"Ev temizliği\" ifadesi bir firma için camları içerirken diğeri için içermeyebilir.",
          "Temizlik malzemesini ve ekipmanı (makine, merdiven, mikrofiber bezler) kimin getireceğini de sor. Firma getiriyorsa fiyat biraz artar ama sonuç daha tutarlı olur.",
        ],
      },
      {
        baslik: "Ne kadar sürer?",
        paragraflar: [
          "Süre evin büyüklüğüne, kirlilik durumuna ve gelen kişi sayısına göre değişir. Detaylı ve taşınma temizlikleri düzenli temizlikten belirgin şekilde uzun sürer. Firmaya kaç kişiyle geleceğini ve yaklaşık kaç saat süreceğini sor.",
        ],
      },
      {
        baslik: "Güven ve düzen için",
        maddeler: [
          "İlk temizlikte evde bulunmaya çalış ve beklentilerini yerinde göster",
          "Değerli eşyaları ve belgeleri ortada bırakma",
          "Hassas yüzeyleri (mermer, ahşap parke, lake dolap) önceden belirt",
          "Düzenli temizlikte mümkünse hep aynı ekibin gelmesini iste",
          "İş bitince evi birlikte kontrol et, eksik varsa o an söyle",
        ],
      },
    ],
    sorulacaklar: [
      "Temizlik malzemesi ve ekipman sizden mi?",
      "Cam, dolap içi ve fırın temizliği fiyata dahil mi?",
      "Kaç kişi gelecek, kaç saat sürer?",
      "Çalışanlarınız sigortalı mı?",
      "Hasar olursa nasıl karşılıyorsunuz?",
      "Düzenli temizlikte aynı kişi mi gelir?",
    ],
    sss: [
      { q: "Temizlik sırasında evde olmam gerekir mi?", a: "Zorunlu değil, ama ilk temizlikte evde olmak beklentilerini anlatmak için faydalıdır." },
      { q: "Taşınma temizliği ile normal temizlik arasındaki fark nedir?", a: "Taşınma temizliği boş evde yapılır ve dolap içleri, camlar, fayans araları dahil her yüzeyi kapsar. Bu yüzden daha uzun sürer." },
      { q: "Düzenli temizlik ne sıklıkla yapılmalı?", a: "Çoğu ev için haftada bir veya iki haftada bir yeterlidir. Evcil hayvan ve küçük çocuk varsa daha sık tercih edilebilir." },
    ],
  },
};

const TUM_REHBERLER: Record<string, Rehber> = { ...REHBERLER, ...REHBERLER_INSAAT, ...REHBERLER_EV, ...REHBERLER_ISLETME, ...REHBERLER_ARAMA };

export function getRehber(slug: string): Rehber | undefined {
  return TUM_REHBERLER[slug];
}

export const REHBER_SLUGLARI = Object.keys(TUM_REHBERLER);
