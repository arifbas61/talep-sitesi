import type { Rehber } from "./rehberler";

export const REHBERLER_ISLETME: Record<string, Rehber> = {
  "endustriyel-mutfak-ekipmanlari-tamiri": {
    guncelleme: "2026-12-18",
    ozet:
      "Restoran ve otel mutfaklarında endüstriyel ekipman tamiri: hangi cihazlar, hızlı servis, bakım sözleşmesi, yedek parça ve servise sorman gereken sorular.",
    bolumler: [
      {
        baslik: "Hangi ekipmanlar için servis alınır?",
        maddeler: [
          "Endüstriyel ocak, ızgara ve fritöz",
          "Konveksiyonel ve kombi fırınlar",
          "Endüstriyel bulaşık makineleri",
          "Soğutucu tezgah, dolap ve şoklayıcılar",
          "Davlumbaz ve havalandırma sistemleri",
          "Kahve makinesi, buz makinesi ve hazırlık ekipmanları",
        ],
      },
      {
        baslik: "İşletmede zaman paradır",
        paragraflar: [
          "Bir fırının ya da bulaşık makinesinin servis saatinde arızalanması doğrudan satış kaybı demektir. Servis seçerken aynı gün müdahale imkânını, hafta sonu ve akşam çalışıp çalışmadığını ve sık kullanılan yedek parçaları stokta tutup tutmadığını sor.",
        ],
      },
      {
        baslik: "Periyodik bakım sözleşmesi",
        paragraflar: [
          "Düzenli bakım arıza sıklığını azaltır, enerji tüketimini düşürür ve gıda güvenliği denetimlerinde işini kolaylaştırır. Birden fazla cihazın varsa aylık veya üç aylık bakım sözleşmesi tek tek çağırmaktan daha ekonomik olabilir. Sözleşmede müdahale süresi, kapsanan cihazlar ve parça ücretleri açıkça yazmalıdır.",
        ],
      },
      {
        baslik: "Gazlı cihazlarda güvenlik",
        paragraflar: [
          "Gazlı ocak ve fırınlarda bağlantı ve emniyet ventili işlemleri yetkili ve belgeli personel tarafından yapılmalıdır. Gaz kaçağı kontrolünün her bakımda yapıldığından emin ol.",
        ],
      },
    ],
    sorulacaklar: [
      "Hangi marka ve modellerde deneyiminiz var?",
      "Aynı gün veya acil müdahale yapabiliyor musunuz?",
      "Yedek parçaları stokta tutuyor musunuz, orijinal mi?",
      "Periyodik bakım sözleşmesi sunuyor musunuz, müdahale süresi ne?",
      "Gazlı cihazlar için yetki belgeniz var mı?",
      "Fatura kesiyor ve parça garantisi veriyor musunuz?",
    ],
    sss: [
      { q: "Servis saatinde gelebilecek bir usta bulabilir miyim?", a: "Talebinde acil olduğunu ve uygun saatleri belirt; akşam ve hafta sonu çalışan firmalar buna göre teklif verir." },
      { q: "Bakım sözleşmesi neleri kapsar?", a: "Genellikle düzenli kontroller, temizlik, ayar ve küçük parçaları kapsar. Büyük parçalar çoğu zaman ayrıca ücretlendirilir; sözleşmede açıkça yazmalıdır." },
    ],
  },

  "sut-ve-sut-urunleri-toptancisi": {
    guncelleme: "2026-12-18",
    ozet:
      "İşletmen için süt ve süt ürünleri toptancısı seçerken bakılacaklar: soğuk zincir, teslimat sıklığı, ürün çeşidi, fatura ve toptancıya sorman gereken sorular.",
    bolumler: [
      {
        baslik: "Kimler toptan süt ürünü alır?",
        paragraflar: [
          "Restoran, kafe, pastane, otel, yemek fabrikası, market ve okul kantinleri süt, yoğurt, ayran, tereyağı, krema ve peynir gibi ürünleri düzenli olarak toptan alır. Doğru tedarikçi hem maliyeti düşürür hem de ürün kalitesini sabit tutar.",
        ],
      },
      {
        baslik: "Soğuk zincir her şeydir",
        paragraflar: [
          "Süt ürünleri sıcaklığa çok hassastır. Tedarikçinin soğutmalı araçla teslim ettiğinden, depoda ve yolda sıcaklığın korunduğundan emin ol. Teslimde ürün sıcaklığını ve son kullanma tarihlerini kontrol et; uygun değilse teslim almama hakkını sözleşmeye yaz.",
        ],
      },
      {
        baslik: "Tedarikçi seçerken bakılacaklar",
        maddeler: [
          "Ürünlerin üretici ve marka bilgisi, işletme kayıt ve onay belgeleri",
          "Teslimat sıklığı ve saat aralığı (sabah erken teslim kahvaltı servisi için önemli)",
          "Minimum sipariş miktarı",
          "Fiyatın ne sıklıkla güncellendiği",
          "İade ve değişim koşulları",
          "Fatura türü ve vade imkânı",
        ],
      },
    ],
    sorulacaklar: [
      "Soğutmalı araçla mı teslim ediyorsunuz?",
      "Haftada kaç gün ve hangi saatlerde teslimat yapıyorsunuz?",
      "Minimum sipariş miktarı nedir?",
      "Hangi markalarla çalışıyorsunuz, ürün belgeleri var mı?",
      "Fiyatlar ne kadar süre sabit kalıyor?",
      "Vade ve fatura koşullarınız nedir?",
    ],
    sss: [
      { q: "Doğrudan üreticiden mi, toptancıdan mı almalıyım?", a: "Büyük hacimlerde üretici daha uygun olabilir. Toptancı ise farklı markaları tek siparişte ve küçük miktarlarda sunar." },
      { q: "Teslimde neleri kontrol etmeliyim?", a: "Ürün sıcaklığını, ambalajın sağlamlığını ve son kullanma tarihlerini kontrol et. Sorunları irsaliyeye yazdır." },
    ],
  },

  "hal-meyve-sebze-toptancisi": {
    guncelleme: "2026-12-18",
    ozet:
      "İşletmen için hal ve meyve sebze toptancısı seçerken bilmen gerekenler: günlük teslimat, kalite ve kalibre, mevsimsel fiyat, fatura ve toptancıya sorman gereken sorular.",
    bolumler: [
      {
        baslik: "Haldan almak mı, tedarikçiyle çalışmak mı?",
        paragraflar: [
          "Hale her gün gitmek zaman ve araç gerektirir. Hal komisyoncuları ve meyve sebze tedarikçileri siparişi işletmene teslim eder; sen sadece listeyi gönderirsin. Restoran, otel ve kafeler için bu genellikle daha verimlidir.",
        ],
      },
      {
        baslik: "Kalite ve standart",
        paragraflar: [
          "Aynı ürünün farklı kalite ve kalibreleri vardır. Domatesin, patatesin ya da limonun hangi boy ve sınıfta istendiğini baştan konuş; böylece her gün aynı ürünü alırsın ve maliyetin öngörülebilir olur. Bozuk veya ezik çıkan ürünlerin nasıl değiştirileceği de önceden belli olmalı.",
        ],
      },
      {
        baslik: "Fiyat neden değişir?",
        paragraflar: [
          "Meyve ve sebze fiyatları mevsime, hava koşullarına ve hale gelen ürün miktarına göre günden güne değişir. Tedarikçiden günlük veya haftalık fiyat listesi isteyebilir, mevsim ürünleriyle menünü planlayarak maliyeti düşürebilirsin.",
        ],
      },
      {
        baslik: "Teslimat ve fatura",
        maddeler: [
          "Sabah erken teslimat, öğle servisine hazırlık için önemlidir",
          "Siparişin bir gün önceden hangi saate kadar verilmesi gerektiğini öğren",
          "Teslimde tartı ve sayım kontrolü yap",
          "Fatura veya müstahsil makbuzu ile irsaliyeyi mutlaka al",
        ],
      },
    ],
    sorulacaklar: [
      "Her gün teslimat yapıyor musunuz, saat kaçta?",
      "Siparişi en geç ne zamana kadar vermeliyim?",
      "Fiyat listesini ne sıklıkla gönderiyorsunuz?",
      "Kalite ve boy standardını nasıl sağlıyorsunuz?",
      "Bozuk çıkan ürünü nasıl değiştiriyorsunuz?",
      "Fatura kesiyor musunuz, vade imkânı var mı?",
    ],
    sss: [
      { q: "Küçük işletmeler de toptan alabilir mi?", a: "Evet. Birçok tedarikçi kafe ve küçük restoranlara da teslimat yapar; minimum sipariş tutarını sor." },
      { q: "Mevsim dışı ürünler neden pahalı?", a: "Sera üretimi, ithalat ve depolama maliyetleri nedeniyle. Menüde mevsim ürünlerine ağırlık vermek maliyeti düşürür." },
    ],
  },

  "restoran-ve-kafe-toptan-tedarik-horeca": {
    guncelleme: "2026-12-18",
    ozet:
      "Restoran, otel ve kafeler için toptan tedarik (HoReCa): tek tedarikçiden toplu alım, ürün grupları, teslimat, fiyat ve tedarikçiye sorman gereken sorular.",
    bolumler: [
      {
        baslik: "HoReCa tedariki nedir?",
        paragraflar: [
          "HoReCa; otel, restoran ve kafe anlamına gelir. Bu alandaki tedarikçiler bir işletmenin ihtiyaç duyduğu kuru gıda, dondurulmuş ürün, içecek, temizlik ve ambalaj ürünlerini tek siparişte ve düzenli olarak teslim eder.",
        ],
      },
      {
        baslik: "Tek tedarikçinin avantajları",
        maddeler: [
          "Tek sipariş, tek teslimat, tek fatura",
          "Hacme göre daha iyi fiyat ve vade",
          "Stok takibinin kolaylaşması",
          "Daha az tedarikçiyle uğraşmak, daha fazla zaman",
        ],
      },
      {
        baslik: "Dikkat edilecekler",
        paragraflar: [
          "Tek tedarikçiye bağımlı kalmak, stok yoksa işini aksatabilir. Kritik ürünler için yedek bir tedarikçi belirlemek iyi bir uygulamadır. Fiyatları dönem dönem başka tekliflerle karşılaştırmak da pazarlık gücünü korur.",
          "Soğuk ve dondurulmuş ürünlerde soğuk zincirin korunduğundan, tüm ürünlerin etiket ve son kullanma bilgilerinin eksiksiz olduğundan emin ol.",
        ],
      },
    ],
    sorulacaklar: [
      "Hangi ürün gruplarını sağlıyorsunuz?",
      "Teslimat günleriniz ve minimum sipariş tutarı nedir?",
      "Soğuk ve dondurulmuş ürünleri nasıl taşıyorsunuz?",
      "Fiyat listesi ve kampanyalar ne sıklıkla güncelleniyor?",
      "Stokta olmayan ürün için ne yapıyorsunuz?",
      "Vade, fatura ve iade koşullarınız nedir?",
    ],
    sss: [
      { q: "Yeni açılan bir işletme için toptan tedarik uygun mu?", a: "Evet. Açılış listesi için toplu teklif almak, kalemleri tek tek almaktan genellikle daha uygun olur." },
      { q: "Fiyat karşılaştırması nasıl yapılır?", a: "En çok kullandığın 15-20 ürünün listesini aynı birim ve markalarla birkaç tedarikçiye gönder; böylece teklifler gerçekten karşılaştırılabilir olur." },
    ],
  },
};
