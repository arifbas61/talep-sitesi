import type { Rehber } from "./rehberler";

export const REHBERLER_INSAAT: Record<string, Rehber> = {
  "komple-ev-tadilati": {
    guncelleme: "2026-12-18",
    ozet:
      "Komple ev tadilatına başlamadan önce bilmen gerekenler: iş sırası, keşif, sözleşme, ödeme planı, izinler ve müteahhide sorman gereken sorular.",
    bolumler: [
      {
        baslik: "Komple tadilat neleri kapsar?",
        paragraflar: [
          "Komple tadilat; elektrik ve su tesisatından zemine, banyodan mutfağa kadar evin büyük kısmının yenilenmesidir. Birden fazla usta grubunun doğru sırayla çalışması gerektiği için tek bir sorumlu firmayla çalışmak işi kolaylaştırır.",
        ],
        maddeler: [
          "Söküm ve moloz atımı",
          "Elektrik ve su tesisatının yenilenmesi",
          "Sıva, alçı ve tesviye",
          "Banyo ve mutfak yenileme",
          "Kapı, pencere ve doğrama değişimi",
          "Zemin kaplama (parke, seramik)",
          "Boya ve son temizlik",
        ],
      },
      {
        baslik: "Doğru iş sırası",
        paragraflar: [
          "Tadilatta sıra önemlidir: önce söküm, sonra duvar içinde kalacak tesisatlar, ardından sıva ve alçı, sonra banyo-mutfak ve zemin, en son boya ve montajlar. Boyadan sonra tesisat için duvar kırmak hem zaman hem para kaybıdır.",
        ],
      },
      {
        baslik: "Keşif ve teklif",
        paragraflar: [
          "Ciddi bir firma evi yerinde görmeden kesin fiyat vermez. Keşiften sonra kalem kalem teklif iste: her iş, kullanılacak malzemenin markası ve miktarı ayrı yazılmalı. Böylece teklifleri gerçekten karşılaştırabilir, sonradan çıkan ek ücretlerin önüne geçersin.",
        ],
      },
      {
        baslik: "Sözleşme, ödeme ve izinler",
        maddeler: [
          "Başlangıç ve bitiş tarihini, gecikme durumunu sözleşmeye yazdır",
          "Ödemeyi iş ilerledikçe aşama aşama yap, tamamını peşin verme",
          "Malzeme değişikliklerini yazılı onayla yap",
          "Taşıyıcı duvar ve kolonlara dokunulmamalı; yapısal değişiklik için belediye ve proje gerekir",
          "Apartmanda çalışma saatlerini ve moloz taşımayı yönetimle önceden konuş",
        ],
      },
    ],
    sorulacaklar: [
      "Keşif yapıyor musunuz, teklif kalem kalem mi?",
      "Malzemeler hangi marka ve kaliteden, fiyata dahil mi?",
      "İş kaç gün sürer, takvimi yazılı verir misiniz?",
      "Ödeme planı nasıl, aşama aşama mı?",
      "Tesisat ve işçiliğe garanti veriyor musunuz?",
      "Moloz atımı ve son temizlik dahil mi?",
      "Daha önce yaptığınız işlerden örnek gösterebilir misiniz?",
    ],
    sss: [
      { q: "Tadilat sırasında evde yaşanabilir mi?", a: "Komple tadilatta çoğu zaman mümkün değildir; toz, gürültü ve kesintiler yaşamayı zorlaştırır. Bölüm bölüm yapılırsa kısmen yaşanabilir." },
      { q: "Tadilat için belediye izni gerekir mi?", a: "Boya, zemin ve iç yenileme için genellikle gerekmez. Taşıyıcı sisteme, cepheye veya kullanım alanına dokunan değişikliklerde gerekir." },
      { q: "Bütçeyi aşmamak için ne yapmalıyım?", a: "Kalem kalem teklif al, malzemeyi baştan seç ve beklenmeyen işler için bütçenin bir kısmını yedekte tut." },
    ],
  },

  "banyo-tadilati": {
    guncelleme: "2026-12-18",
    ozet:
      "Banyo tadilatı yaptırmadan önce bilmen gerekenler: su yalıtımı, tesisat, seramik ve vitrifiye seçimi, süre ve ustaya sorman gereken sorular.",
    bolumler: [
      {
        baslik: "Banyo tadilatında neler yapılır?",
        maddeler: [
          "Eski seramik ve vitrifiyenin sökümü",
          "Temiz ve pis su tesisatının yenilenmesi",
          "Zemin ve duvarlara su yalıtımı",
          "Seramik veya fayans döşeme",
          "Klozet, lavabo, duş teknesi veya kabin montajı",
          "Aydınlatma, priz ve havalandırma",
        ],
      },
      {
        baslik: "En önemli adım: su yalıtımı",
        paragraflar: [
          "Banyoda en pahalı hata yalıtımsız yapılan iştir; su alt kata sızar ve tüm seramiği yeniden sökmek gerekir. Yalıtımın zemine ve duş bölgesindeki duvarlara yapılmasını, seramikten önce su testiyle kontrol edilmesini iste.",
        ],
      },
      {
        baslik: "Malzeme seçimi",
        paragraflar: [
          "Zeminde kaymaz yüzeyli seramik tercih et. Gömme rezervuar ve asma klozet temizliği kolaylaştırır ama tesisat bilgisi ister. Duş teknesi yerine zemine gömme duş (sıfır eşik) seçersen eğimin doğru verilmesi şarttır.",
          "Teklifte seramiğin marka, ebat ve sınıfının, vitrifiye ve armatürlerin modelinin yazmasını iste.",
        ],
      },
      {
        baslik: "Ne kadar sürer?",
        paragraflar: [
          "Standart bir banyo genellikle bir iki hafta içinde biter. Yalıtım ve derz dolgusunun kuruması beklenmelidir; bu süreleri kısaltmak ileride sorun çıkarır.",
        ],
      },
    ],
    sorulacaklar: [
      "Su yalıtımı yapıyor musunuz, hangi ürünle?",
      "Tesisat yenilenecek mi, hangi boru kullanılacak?",
      "Seramik ve vitrifiye fiyata dahil mi, hangi marka?",
      "Söküm ve moloz atımı dahil mi?",
      "Kaç gün sürer, banyo bu sürede kullanılamaz mı?",
      "Sızıntıya karşı garanti veriyor musunuz?",
    ],
    sss: [
      { q: "Eski seramiğin üstüne yeni seramik döşenir mi?", a: "Bazı durumlarda yapılabilir ama zemin yükselir, kapı ve süzgeç seviyesi bozulur ve altta yalıtım sorunu varsa çözülmez. Çoğu usta söküp yeniden yapmayı önerir." },
      { q: "Küçük banyoyu nasıl ferah gösterebilirim?", a: "Açık renk ve büyük ebat seramik, cam duşakabin, asma klozet ve iyi aydınlatma banyoyu daha geniş gösterir." },
      { q: "Banyo tadilatında havalandırma şart mı?", a: "Penceresiz banyolarda aspiratör şarttır; nem küf ve boya kabarmasına yol açar." },
    ],
  },

  "mutfak-tadilati": {
    guncelleme: "2026-12-18",
    ozet:
      "Mutfak tadilatı öncesi bilmen gerekenler: ölçü ve yerleşim planı, dolap ve tezgah seçimi, tesisat, ankastre uyumu ve firmaya sorman gereken sorular.",
    bolumler: [
      {
        baslik: "Planlama: önce yerleşim",
        paragraflar: [
          "İyi bir mutfak, evye, ocak ve buzdolabı arasındaki hareketin kolay olduğu mutfaktır. Firma ölçü aldıktan sonra yerleşim çizimi ve mümkünse üç boyutlu görsel istemelisin. Prizlerin, su ve gaz bağlantılarının yerini bu çizime göre belirle.",
        ],
      },
      {
        baslik: "Dolap ve tezgah seçenekleri",
        maddeler: [
          "Dolap gövdesi: suya dayanıklı malzeme, özellikle evye altında önemlidir",
          "Kapak: lake, akrilik, membran veya laminat; dayanıklılık ve fiyat farklıdır",
          "Tezgah: kuvars, granit, laminat veya kompakt; ısıya ve lekeye dayanımı farklıdır",
          "Menteşe ve ray: frenli (yavaş kapanan) donanım uzun ömür sağlar",
        ],
      },
      {
        baslik: "Tesisat ve ankastre",
        paragraflar: [
          "Ankastre fırın, ocak ve bulaşık makinesinin ölçüleri dolaplar üretilmeden önce netleşmelidir. Ocak için doğalgaz bağlantısında yetkili tesisatçı ve gaz şirketinin onayı gerekir. Davlumbaz için dışarıya hava çıkışı olup olmadığını önceden kontrol et.",
        ],
      },
      {
        baslik: "Süre",
        paragraflar: [
          "Dolapların üretimi ölçüden sonra genellikle birkaç hafta sürer; montaj ise birkaç günde biter. Tezgah, dolaplar takıldıktan sonra yerinde ölçülür.",
        ],
      },
    ],
    sorulacaklar: [
      "Ölçü ve çizim ücretsiz mi, üç boyutlu görsel veriyor musunuz?",
      "Dolap gövdesi ve kapak hangi malzemeden?",
      "Tezgah ve evye fiyata dahil mi?",
      "Menteşe ve raylar hangi marka?",
      "Söküm, tesisat ve montaj dahil mi?",
      "Teslim süresi ve garanti ne kadar?",
    ],
    sss: [
      { q: "Mutfak dolabı mı önce yapılır, seramik mi?", a: "Genellikle tesisat, duvar ve zemin işleri bittikten sonra dolap montajı yapılır. Tezgah arası seramik dolaplardan sonra döşenir." },
      { q: "Hazır mutfak mı, özel ölçü mü?", a: "Hazır modüller daha hızlı ve uygun olabilir; özel ölçü ise alanı tam kullanır. Mutfağın şekli düzgün değilse özel ölçü daha verimlidir." },
    ],
  },

  "elektrik-tesisati": {
    guncelleme: "2026-12-18",
    ozet:
      "Elektrik tesisatı yaptırırken bilmen gerekenler: yenileme gerektiren durumlar, kaçak akım rölesi, kablo kesiti, topraklama ve elektrikçiye sorman gereken sorular.",
    bolumler: [
      {
        baslik: "Tesisat ne zaman yenilenmeli?",
        maddeler: [
          "Sigortalar sık atıyorsa",
          "Priz ve anahtarlar ısınıyor ya da yanık kokusu varsa",
          "Bina eski ve tesisat hiç yenilenmemişse",
          "Topraklama yoksa veya kaçak akım rölesi takılı değilse",
          "Yeni ve güçlü cihazlar (klima, ankastre fırın, şofben) eklenecekse",
        ],
      },
      {
        baslik: "Güvenlik için olmazsa olmazlar",
        paragraflar: [
          "Kaçak akım rölesi, elektrik çarpmasına karşı hayat kurtarır ve zorunludur. Topraklama hattının çalıştığı ölçülmelidir. Kablo kesitleri cihazların gücüne uygun seçilmeli; özellikle fırın, klima ve şofben gibi yüksek güçlü cihazlar ayrı hattan beslenmelidir.",
          "Elektrik işini mutlaka yetkili ve belgeli bir elektrikçiye yaptır. Ustanın işi bitirince sigorta kutusundaki hatları etiketlemesini iste.",
        ],
      },
      {
        baslik: "Fiyatı neler belirler?",
        maddeler: [
          "Yenilenecek hat ve nokta (priz, anahtar, aydınlatma) sayısı",
          "Kablonun duvar içinden mi, kanal içinden mi geçeceği",
          "Sigorta kutusunun yenilenip yenilenmeyeceği",
          "Kablo ve malzemenin marka ve kalitesi",
          "Kırılan duvarların onarımının dahil olup olmadığı",
        ],
      },
    ],
    sorulacaklar: [
      "Yetki belgeniz var mı?",
      "Kaçak akım rölesi ve topraklama ölçümü dahil mi?",
      "Hangi marka kablo ve sigorta kullanacaksınız?",
      "Kırılan duvarların sıva onarımı fiyata dahil mi?",
      "Sigorta kutusundaki hatları etiketleyecek misiniz?",
      "İşçiliğe garanti veriyor musunuz?",
    ],
    sss: [
      { q: "Kaçak akım rölesi neden önemli?", a: "Vücut üzerinden toprağa giden küçük bir kaçağı algılayıp elektriği anında keser. Elektrik çarpmalarına karşı en önemli korumadır." },
      { q: "Tesisat yenilemesi duvar kırmadan yapılır mı?", a: "Mevcut borular uygunsa kablolar çoğu zaman eski boruların içinden çekilebilir. Değilse kanal ya da duvar kırma gerekir." },
    ],
  },

  "su-tesisati": {
    guncelleme: "2026-12-18",
    ozet:
      "Su tesisatı tamiri ve yenilemesinde bilmen gerekenler: kaçak tespiti, boru türleri, tıkanıklık açma ve tesisatçıya sorman gereken sorular.",
    bolumler: [
      {
        baslik: "Sık karşılaşılan sorunlar",
        maddeler: [
          "Duvarda veya tavanda nem ve su lekesi (gizli kaçak)",
          "Su faturasında açıklanamayan artış",
          "Lavabo, gider veya klozet tıkanıklığı",
          "Düşük su basıncı",
          "Musluk, rezervuar ve ara musluk arızaları",
        ],
      },
      {
        baslik: "Kaçak tespiti",
        paragraflar: [
          "Gizli su kaçakları rastgele duvar kırarak değil, termal kamera, akustik dinleme veya basınç testiyle bulunmalıdır. Bu yöntemle yalnızca kaçağın olduğu yer açılır ve onarım masrafı azalır. Firmaya hangi cihazla tespit yaptığını sor.",
        ],
      },
      {
        baslik: "Tesisat yenileme",
        paragraflar: [
          "Eski galvaniz borular zamanla paslanır ve tıkanır. Yenilemede kullanılacak boru türünü, çapını ve markasını teklifte yazdır. İş bitince tesisata basınç testi yapılmalı, kapatılmadan önce sızıntı olmadığı görülmelidir.",
        ],
      },
    ],
    sorulacaklar: [
      "Kaçak tespitini hangi cihazla yapıyorsunuz?",
      "Kırılan yerin onarımı (seramik, sıva) dahil mi?",
      "Hangi boru ve bağlantı parçalarını kullanacaksınız?",
      "Basınç testi yapıyor musunuz?",
      "Acil durumda aynı gün gelebiliyor musunuz?",
      "İşçiliğe garanti veriyor musunuz?",
    ],
    sss: [
      { q: "Su kaçağını kendim nasıl anlarım?", a: "Tüm muslukları kapatıp su sayacına bak. Sayaç dönmeye devam ediyorsa bir yerde kaçak vardır." },
      { q: "Tıkanıklık açma kimyasalları güvenli mi?", a: "Sık kullanılan sert kimyasallar boruya ve contalara zarar verebilir. Tekrarlayan tıkanıklıkta makineyle açtırmak daha güvenlidir." },
    ],
  },

  "isi-yalitimi-mantolama": {
    guncelleme: "2026-12-18",
    ozet:
      "Isı yalıtımı (mantolama) yaptırmadan önce bilmen gerekenler: malzeme türleri, kalınlık, uygulama adımları, kat malikleri kararı ve firmaya sorman gereken sorular.",
    bolumler: [
      {
        baslik: "Mantolama nedir, ne sağlar?",
        paragraflar: [
          "Mantolama, binanın dış cephesinin yalıtım levhalarıyla kaplanmasıdır. Kışın ısının dışarı kaçmasını, yazın içerinin ısınmasını azaltır; duvar içinde yoğuşma ve küf oluşumunu da önler.",
        ],
      },
      {
        baslik: "Malzeme ve kalınlık",
        maddeler: [
          "EPS (beyaz köpük) ve grafitli EPS: yaygın ve ekonomik",
          "XPS: neme dayanıklı, zemin ve subasman için uygun",
          "Taş yünü: yanmaz, ses yalıtımı da sağlar; yüksek binalarda tercih edilir",
          "Kalınlık, iklim bölgesine ve ilgili standarda göre belirlenmelidir",
        ],
      },
      {
        baslik: "Doğru uygulama adımları",
        paragraflar: [
          "Levhalar yapıştırıcıyla cepheye yapıştırılır ve dübelle sabitlenir; üzerine file ve sıva katları uygulanır, en son dekoratif kaplama yapılır. Pencere kenarları, köşeler ve denizlikler en çok hata yapılan yerlerdir; buralarda köşe profili ve doğru detay kullanılmalıdır.",
        ],
      },
      {
        baslik: "Apartmanda karar ve izin",
        paragraflar: [
          "Apartmanlarda mantolama ortak alan işidir; kat malikleri kurulu kararı gerekir. İskele kurulumu için belediyeden izin istenebilir. Firmadan iskele, malzeme ve işçiliği kapsayan tek bir yazılı teklif al.",
        ],
      },
    ],
    sorulacaklar: [
      "Hangi yalıtım malzemesi ve kaç santim kalınlık önerirsiniz?",
      "Malzemelerin markası ve belgeleri nedir?",
      "İskele, dübel, file ve dekoratif sıva fiyata dahil mi?",
      "Pencere kenarları ve denizlikleri nasıl çözüyorsunuz?",
      "Kaç günde biter, hava koşullarında ne yaparsınız?",
      "Kaç yıl garanti veriyorsunuz?",
    ],
    sss: [
      { q: "Mantolama kışın yapılır mı?", a: "Yapıştırıcı ve sıvalar düşük sıcaklıkta ve yağmurda sağlıklı kurumaz. En uygun dönem ilkbahar ile sonbahar arasıdır." },
      { q: "Sadece kendi dairemi yalıtabilir miyim?", a: "Dış cephe ortak alan olduğu için yönetim kararı gerekir. Tek daire için içten yalıtım bir seçenektir ama oda alanını küçültür." },
    ],
  },
};
