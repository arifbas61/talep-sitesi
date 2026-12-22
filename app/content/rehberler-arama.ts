// Google'da en çok aranan hizmetlerin rehberleri (22 Aralık 2026 anahtar kelime listesine göre).
import type { Rehber } from "./rehberler";

const T = "2026-12-22";

export const REHBERLER_ARAMA: Record<string, Rehber> = {
  "cilingir": {
    guncelleme: T,
    ozet: "Çilingir çağırmadan önce bilmen gerekenler: çilingir ücretini neler belirler, kapı kırılmadan nasıl açılır, hangi belgeler istenir ve sürpriz fiyattan nasıl korunursun.",
    bolumler: [
      { baslik: "Çilingir hangi işleri yapar?", maddeler: ["Kapıda kalma: kilitli ya da çekilmiş kapının açılması", "Kilit göbeği (barel) ve komple kilit değişimi", "Çelik kapı kilidi tamiri ve ayarı", "Anahtar kopyalama, içeride kırılan anahtarın çıkarılması", "Kasa ve posta kutusu kilitleri", "Oto çilingir: araç kapısı açma ve anahtar yapımı (ayrı uzmanlık ister)"] },
      { baslik: "Çilingir ücretini neler belirler?", maddeler: ["Kapının durumu: çekilmiş kapı, kilitlenmiş kapıya göre daha kolay açılır", "Kapı ve kilit türü: çelik kapı ve yüksek güvenlikli bareller daha çok uğraştırır", "Saat: gece, hafta sonu ve bayramda ücret artabilir", "Mesafe ve ulaşım", "Parça değişecekse yeni kilidin markası ve güvenlik seviyesi"] },
      { baslik: "Sürpriz fiyatla karşılaşmamak için", paragraflar: ["Telefonda kapının türünü, kilitli mi yoksa çekilmiş mi olduğunu ve bulunduğun yeri söyle, toplam ücreti usta yola çıkmadan öğren. Yol ücreti ayrıysa bunu da sor. Anlaştığınız tutarı mesajla yazılı almak iki taraf için de en temizidir.", "İyi bir çilingir önce hasarsız açmayı dener. Kilidi kırmak ya da delmek gerekiyorsa nedenini ve yeni parçanın fiyatını işe başlamadan söylemelidir."] },
      { baslik: "Güvenlik için neye dikkat etmeli?", paragraflar: ["Ustanın senden kimlik istemesi ve o adreste oturduğunu sorması iyi bir işarettir, bu kontrol seni de korur. Eve yeni taşındıysan ya da anahtarını kaybettiysen kapıyı açtırmak yetmez, kilit göbeğini de değiştir. Yeni barelin anahtarlarının kapalı pakette ve eksiksiz teslim edildiğini kontrol et."] },
    ],
    sorulacaklar: ["Yol dahil toplam ücret ne kadar?", "Kapıyı hasar vermeden açabilir misiniz?", "Kilit değişirse hangi marka takılacak, fiyatı ne?", "Ne kadar sürede gelirsiniz?", "Gece ya da hafta sonu farkı var mı?", "Fatura veriyor musunuz, takılan kilit garantili mi?"],
    sss: [
      { q: "Çilingir kapıyı kırmadan açabilir mi?", a: "Çekilmiş kapıların çoğu hasarsız açılır. Kilitlenmiş ya da arızalı kilitlerde barelin değişmesi gerekebilir, kapının kendisine zarar verilmesi ise nadiren gerekir." },
      { q: "Kiracıyım, kilidi değiştirebilir miyim?", a: "Genellikle değiştirebilirsin, ama eski kilidi sakla ve ev sahibine haber ver. Sözleşmende özel bir madde varsa ona uy." },
      { q: "Çok acil durumda talep oluşturmak doğru mu?", a: "Kapıda kaldıysan firma listesinden sana yakın bir ustayla ilerlemek daha hızlı olabilir. Kilit değişimi ve güvenlik yükseltme gibi planlı işlerde teklifleri karşılaştırmak daha avantajlıdır. İçeride tehlike varsa 112'yi ara." },
    ],
  },

  "elektrikci": {
    guncelleme: T,
    ozet: "Elektrikçi çağırırken bilmen gerekenler: hangi arızalar beklemez, usta gelmeden ne yapmalısın, elektrikçi ücretini neler belirler ve hangi soruları sormalısın.",
    bolumler: [
      { baslik: "Elektrikçi hangi işlere bakar?", maddeler: ["Sigorta atması, kısa devre ve kaçak akım arızaları", "Priz, anahtar ve aydınlatma montajı ya da değişimi", "Sigorta kutusu (pano) yenileme", "Fırın, klima ve şarj cihazı gibi güçlü aletler için ayrı hat çekme", "Eski tesisatın kontrolü ve yenilenmesi"] },
      { baslik: "Bu belirtiler beklemez", paragraflar: ["Yanık kokusu, ısınan veya kararan priz, kıvılcım, dokununca çarpan musluk ya da alet, sürekli atan kaçak akım rölesi ciddi arıza işaretidir. Ana sigortayı kapat ve usta gelene kadar açma. Yangın ya da duman varsa 112'yi ara."] },
      { baslik: "Usta gelmeden önce kontrol et", maddeler: ["Kesinti yalnızca sende mi? Komşularda da yoksa sorun dağıtım şirketinde olabilir, 186'yı ara", "Hangi sigortanın attığını not et", "Aletleri prizden çekip sigortayı bir kez kaldır; tekrar atıyorsa zorlama", "Arızanın ne zaman ve hangi alet çalışırken başladığını ustaya söyle"] },
      { baslik: "Elektrikçi ücretini neler belirler?", maddeler: ["Arızanın yeri: görünen bir prizle duvar içindeki kopuk hattı bulmak aynı iş değildir", "Kırma, kanal açma ve sonrasında sıva gerekip gerekmediği", "Kullanılacak kablo, sigorta ve anahtarın markası", "Acil, gece ya da hafta sonu çağrısı", "Evin büyüklüğü ve tesisatın yaşı"] },
    ],
    sorulacaklar: ["Arıza tespit ücreti var mı, iş yapılırsa toplamdan düşüyor mu?", "Malzeme fiyata dahil mi, hangi marka?", "Mesleki yeterlilik ya da ustalık belgeniz var mı?", "Duvar kırılacaksa kapatma işi size mi ait?", "Kaçak akım rölesini de kontrol edecek misiniz?", "İşçiliğe garanti veriyor musunuz?"],
    sss: [
      { q: "Sigorta neden sürekli atar?", a: "En sık nedenler aynı hatta fazla alet çalışması, arızalı bir alet, kısa devre ya da nemlenen tesisattır. Aletleri tek tek çekip deneyerek arızalı olanı bulabilirsin, sorun sürerse elektrikçi çağır." },
      { q: "Kaçak akım rölesi nedir, gerekli mi?", a: "Elektrik kaçağında akımı çok kısa sürede keserek çarpılma riskini azaltır. Evinde yoksa pano yenilenirken mutlaka taktır." },
      { q: "Priz değiştirmeyi kendim yapabilir miyim?", a: "Elektrik işleri hayati risk taşır. Basit görünen işlerde bile belgeli bir ustayla çalışmak en güvenlisidir." },
    ],
  },

  "hali-yikama": {
    guncelleme: T,
    ozet: "Halı yıkama firması seçerken bakılacaklar: halı yıkama fiyatları nasıl hesaplanır, teslim ne kadar sürer, hangi halı nasıl yıkanır ve teslimde neyi kontrol etmelisin.",
    bolumler: [
      { baslik: "Halı yıkama nasıl yapılır?", paragraflar: ["Firma halıları adresten alır, tesiste önce tozunu çıkarır, ardından türüne uygun ürünle yıkar, durular, sıkar ve kapalı alanda kurutur. En kritik aşama kurutmadır: tam kurumadan sarılan halı koku yapar ve küflenebilir."] },
      { baslik: "Halı yıkama fiyatlarını neler belirler?", maddeler: ["Metrekare: çoğu firma en ile boyu çarparak hesaplar", "Halının türü: makine halısı, shaggy, yün, ipek ve el dokuması için ayrı fiyat uygulanır", "Leke, evcil hayvan kokusu gibi ek işlemler", "Saçak onarımı ve overlok", "En az sipariş tutarı ve servis ücreti olup olmadığı"] },
      { baslik: "Firmaya vermeden önce", maddeler: ["Halıların ölçüsünü al, fotoğrafını çek", "Leke ve yıpranmış yerleri göster, tutanağa yazdır", "El dokuması, yün ve ipek halıyı mutlaka baştan belirt", "Kaç halı verdiğini, metrekaresini ve teslim tarihini gösteren bir fiş al"] },
      { baslik: "Teslim alırken kontrol et", paragraflar: ["Halıyı kurye gitmeden aç. Nem, koku, renk akması ve kenar açılması var mı bak, sayıyı fişle karşılaştır. Sorunu o anda yazdırmak, sonradan anlatmaktan çok daha kolaydır."] },
    ],
    sorulacaklar: ["Metrekare fiyatı ne, servis dahil mi?", "Yıkama kendi tesisinizde mi yapılıyor?", "Halılar kapalı alanda mı kurutuluyor?", "Kaç günde teslim ediyorsunuz?", "Yün ya da el dokuması halı için farklı işlem uyguluyor musunuz?", "Hasar ya da kayıp olursa nasıl karşılıyorsunuz?"],
    sss: [
      { q: "Halı ne sıklıkla yıkatılmalı?", a: "Çoğu ev için yılda bir kez yeterlidir. Evcil hayvan, küçük çocuk ya da alerji varsa daha sık yıkatmak iyi olur." },
      { q: "Halı yıkama kaç gün sürer?", a: "Mevsime ve yoğunluğa göre değişir, genellikle birkaç gün ile bir hafta arasındadır. Bayram öncesinde süre uzayabilir, erken randevu al." },
      { q: "Yerinde yıkama mı, tesiste yıkama mı?", a: "Duvardan duvara halıda yerinde yıkama uygundur. Taşınabilen halılarda tesiste yıkama hem toz alma hem durulama açısından daha iyi sonuç verir." },
    ],
  },

  "tikaniklik-acma": {
    guncelleme: T,
    ozet: "Tıkanıklık açma hizmeti almadan önce bilmen gerekenler: evde ne deneyebilirsin, kırmadan açma nasıl yapılır, fiyatı neler belirler ve tıkanıklık binadaysa kim öder.",
    bolumler: [
      { baslik: "Tıkanıklık nerede?", paragraflar: ["Yalnızca tek bir lavabo ya da duş yavaş akıyorsa sorun büyük olasılıkla o giderdedir. Birden fazla gider aynı anda geri tepiyorsa ya da tuvalet çekilince duştan su geliyorsa tıkanıklık ana hattadır. Bunu ustaya baştan söylemek doğru ekipmanla gelmesini sağlar."] },
      { baslik: "Usta gelmeden ne yapabilirsin?", maddeler: ["Gideri kullanmayı bırak, su taşmasını önle", "Lavabo altındaki sifonu altına kova koyup temizle", "Pompa kullan", "Kimyasal lavabo açıcıları birbirine ya da çamaşır suyuna asla karıştırma, zehirli gaz çıkabilir", "Kimyasal döktüysen ustaya mutlaka söyle"] },
      { baslik: "Kırmadan tıkanıklık açma nasıl yapılır?", paragraflar: ["Ustalar çoğu tıkanıklığı spiral adı verilen makineyle ya da basınçlı suyla açar. Sık tekrarlayan sorunlarda boruya kamera indirilerek çökme, kök ya da ters eğim olup olmadığına bakılır. Kırma işi ancak boru hasarlıysa gündeme gelmelidir, bu durumda görüntüyü görmek iste."] },
      { baslik: "Fiyatı neler belirler?", maddeler: ["Tıkanıklığın yeri: lavabo, tuvalet, ana hat ya da rögar", "Kullanılacak yöntem: spiral, basınçlı su, kamera", "Hattın uzunluğu", "Acil, gece ya da hafta sonu çağrısı", "Boru onarımı gerekip gerekmediği"] },
    ],
    sorulacaklar: ["Açılmazsa ücret alıyor musunuz?", "Hangi yöntemi kullanacaksınız, kırma gerekir mi?", "Kamerayla görüntüleme fiyata dahil mi?", "Aynı yer kısa sürede tekrar tıkanırsa garanti var mı?", "Yol dahil toplam ücret ne kadar?", "İş sonrası temizliği yapıyor musunuz?"],
    sss: [
      { q: "Ana gider tıkanırsa ücreti kim öder?", a: "Ortak hattaki sorunlar genellikle apartman giderinden karşılanır, daire içindeki tıkanıklık ise daireye aittir. İşe başlamadan önce yönetime haber ver." },
      { q: "Gider neden sürekli tıkanır?", a: "Yağ, saç, ıslak mendil ve kahve telvesi en sık nedenlerdir. Buna rağmen tekrarlıyorsa boruda eğim ya da çökme sorunu olabilir, kamerayla baktırmak gerekir." },
      { q: "Islak mendil tuvalete atılır mı?", a: "Hayır. Üzerinde atılabilir yazsa bile suda kağıt gibi dağılmaz ve borularda birikir." },
    ],
  },

  "su-kacagi-tespiti": {
    guncelleme: T,
    ozet: "Su kaçağı tespiti nasıl yapılır, evde kaçak olduğunu nasıl anlarsın, cihazla tespit kırmadan mümkün mü, fiyatı neler belirler ve ustaya ne sormalısın.",
    bolumler: [
      { baslik: "Su kaçağı olduğunu nasıl anlarsın?", maddeler: ["Kullanım değişmediği halde su faturasının yükselmesi", "Duvar ya da tavanda sararma, kabarma ve küf", "Zeminde ılık bir bölge (sıcak su ya da kalorifer hattı)", "Kombi basıncının sürekli düşmesi", "Alt komşunun tavanında ıslaklık"] },
      { baslik: "Evde yapabileceğin sayaç testi", paragraflar: ["Bütün muslukları ve su kullanan aletleri kapat, su sayacındaki rakamı yaz. Bir iki saat su kullanmadan bekle ve yeniden bak. Sayaç ilerlediyse bir yerden su kaçıyor demektir. Sonra tuvaletin ara musluğunu kapatıp testi tekrarla, kaçakların önemli bir kısmı rezervuardan çıkar.", "Sayaç hiç ilerlemiyorsa sorun gider hattında, yalıtımda ya da kalorifer tesisatında olabilir."] },
      { baslik: "Cihazla tespit nasıl yapılır?", paragraflar: ["Usta basınç testiyle hangi hattın kaçırdığını bulur, ardından akustik dinleme, termal kamera, nem ölçer ya da izleyici gaz gibi yöntemlerle noktayı daraltır. Amaç bütün banyoyu kırmak yerine tek noktayı açmaktır. Hiçbir cihaz her durumda yüzde yüz kesin sonuç vermez, bu yüzden firmanın birden fazla yöntem kullanması iyidir."] },
      { baslik: "Fiyatı neler belirler?", maddeler: ["Yalnızca tespit mi, tespit ve onarım birlikte mi", "Hattın uzunluğu ve kat sayısı", "Kullanılacak cihazlar", "Kırılan yerin fayans, sıva ve boya olarak eski haline getirilmesi", "Sigorta için rapor istenip istenmediği"] },
    ],
    sorulacaklar: ["Kaçak bulunamazsa ücret alıyor musunuz?", "Hangi cihazlarla tespit yapıyorsunuz?", "Onarım ve fayans kapatma fiyata dahil mi?", "Fotoğraflı rapor veriyor musunuz?", "Onarımdan sonra basınç testi yapacak mısınız?", "Yaptığınız onarıma ne kadar garanti veriyorsunuz?"],
    sss: [
      { q: "Su kaçağı kırmadan bulunur mu?", a: "Çoğu durumda yeri cihazla kırmadan belirlenebilir. Onarım için ise genellikle yalnızca o noktanın açılması gerekir." },
      { q: "Konut sigortası su kaçağını karşılar mı?", a: "Poliçendeki dahili su teminatına ve şartlara bağlıdır. İşe başlamadan sigortanı ara, hasarı fotoğrafla ve firmadan rapor al." },
      { q: "Alt kata su sızıyorsa kim sorumludur?", a: "Kaçak dairenin kendi tesisatındansa genellikle o daire, ortak hattansa bina yönetimi sorumludur. Kaynağın belli olması için tespit raporu önemlidir." },
    ],
  },

  "hasere-ilaclama": {
    guncelleme: T,
    ozet: "Böcek ilaçlama yaptırmadan önce bilmen gerekenler: firmada aranacak izin belgesi, eve hazırlık, çocuk ve evcil hayvan güvenliği, böcek ilaçlama fiyatlarını belirleyenler.",
    bolumler: [
      { baslik: "Önce sorunu doğru tanı", paragraflar: ["Hamam böceği, tahtakurusu, karınca, pire ve fare için kullanılan yöntemler birbirinden farklıdır. Hamam böceğinde çoğu zaman jel uygulaması tercih edilir, tahtakurusunda ise yatak, baza ve çatlakların ayrıntılı işlenmesi ve genellikle birden fazla seans gerekir. Gördüğün böceğin fotoğrafını talebine ekle, teklifler daha isabetli olur."] },
      { baslik: "Firmada izin belgesi ara", paragraflar: ["Haşereye karşı ücretli uygulama yapan firmaların Sağlık Bakanlığı mevzuatına göre biyosidal ürün uygulama izin belgesi olması gerekir. Belgeyi görmek iste. Kullanılacak ürünün adını sor ve iş bitince ne uygulandığını gösteren bir form al."] },
      { baslik: "İlaçlama öncesi ve sonrası", maddeler: ["Gıdaları, tabakları ve oyuncakları kaldır ya da kapat", "Evcil hayvanları evden çıkar, akvaryumun üstünü örtüp havasını kapat", "Bebek, hamile, astım ya da alerjisi olan varsa firmaya önceden söyle", "Firmanın söylediği süre dolmadan eve girme, sonra iyice havalandır", "Jel uygulanan yerleri hemen silme, etkisi kaybolur"] },
      { baslik: "Böcek ilaçlama fiyatlarını neler belirler?", maddeler: ["Alanın büyüklüğü", "Haşerenin türü ve ne kadar yayıldığı", "Uygulama yöntemi ve seans sayısı", "Tek daire mi, bütün bina mı", "Garanti süresi ve kontrol ziyaretleri"] },
    ],
    sorulacaklar: ["Biyosidal ürün uygulama izin belgeniz var mı?", "Hangi ürünü kullanacaksınız, kokusuz mu?", "Eve kaç saat sonra girebiliriz?", "Kaç seans gerekir, ikincisi ücretli mi?", "Garanti süresi ne kadar, neleri kapsıyor?", "Çocuk ve evcil hayvan için ne yapmalıyız?"],
    sss: [
      { q: "Tek seferde böcekler biter mi?", a: "Türe ve yoğunluğa göre değişir. Yumurtadan sonradan çıkanlar olabileceği için özellikle tahtakurusunda ikinci uygulama sık görülür." },
      { q: "Yalnızca benim dairemi ilaçlatmak yeter mi?", a: "Hamam böceği ve tahtakurusu daireler arasında dolaşabilir. Komşularda da varsa ortak alanlarla birlikte bütün binanın ilaçlanması daha kalıcı olur." },
      { q: "İlaçlamadan sonra böcek görmek normal mi?", a: "İlk günlerde görülmesi normaldir, saklandıkları yerden çıkarlar. Firmanın belirttiği süreden sonra devam ediyorsa garanti kapsamında tekrar çağır." },
    ],
  },

  "otomatik-kapi-ve-kepenk-tamiri": {
    guncelleme: T,
    ozet: "Kepenk tamiri ve otomatik kapı arızaları için rehber: sık görülen sorunlar, usta gelmeden yapılacaklar, kepenk tamiri fiyatını belirleyenler ve sorman gereken sorular.",
    bolumler: [
      { baslik: "En sık görülen kepenk arızaları", maddeler: ["Kumandaya ya da düğmeye tepki vermeme", "Yarıda kalma, yana kayma ya da raydan çıkma", "Motorun çalışıp kepengin hareket etmemesi", "Çok gürültülü ya da ağır çalışma", "Kırık yay, ezilmiş lamel ve arızalı kilit"] },
      { baslik: "Usta gelmeden kontrol et", maddeler: ["Elektrik ve sigorta açık mı, kumandanın pili bitmiş mi?", "Rayda taş, buz ya da çöp var mı?", "Varsa manuel açma koluyla nazikçe dene, zorlanıyorsa bırak", "Askıda kalan kepengin altından geçme ve altına eşya koyma"] },
      { baslik: "Neden kendin sökmemelisin?", paragraflar: ["Kepenk yayları yüksek gerilim altındadır, yanlış söküldüğünde ağır yaralanmaya yol açabilir. Kepengin kendisi de ağırdır ve aniden düşebilir. Yay, tambur ve motor işini mutlaka deneyimli bir usta yapmalıdır."] },
      { baslik: "Kepenk tamiri fiyatını neler belirler?", maddeler: ["Arızanın kaynağı: ayar, lamel, yay, kumanda kartı ya da motor", "Kepengin eni, boyu ve türü", "Yedek parçanın markası", "Acil, gece ya da tatil günü çağrısı", "Kapanmayan dükkan için geçici güvenlik önlemi gerekmesi"] },
    ],
    sorulacaklar: ["Yol ve arıza tespit ücreti ne kadar?", "Motor tamir edilebilir mi, değişmesi şart mı?", "Değişen parçaları bana gösterecek misiniz?", "Takılan motorun garantisi ne kadar?", "Elektrik kesilince elle açma sistemi var mı?", "Yıllık bakım yapıyor musunuz?"],
    sss: [
      { q: "Kepenk ne sıklıkla bakım ister?", a: "Her gün açılıp kapanan iş yeri kepenklerinde yılda en az bir kez bakım iyi olur. Ray temizliği, yağlama ve yay kontrolü büyük arızaları azaltır." },
      { q: "Manuel kepenk otomatik yapılabilir mi?", a: "Çoğu kepenge motor takılabilir. Lamellerin ve tamburun buna uygun olup olmadığını usta yerinde ölçerek söyler." },
      { q: "Kumanda kaybolursa ne yapmalıyım?", a: "Yeni kumanda tanıtılırken eskisini hafızadan sildir. Böylece kaybolan kumandayla kapı açılamaz." },
    ],
  },

  "cekici-hizmeti": {
    guncelleme: T,
    ozet: "Oto çekici çağırmadan önce bilmen gerekenler: yolda ilk yapılacaklar, sigorta yol yardımı, oto çekici fiyat hesaplama ve aracın hasarsız taşınması için sorulacaklar.",
    bolumler: [
      { baslik: "Yolda kaldıysan önce güvenlik", maddeler: ["Dörtlüleri yak, mümkünse aracı emniyet şeridine ya da güvenli bir cebe al", "Reflektörü araçtan uzağa, arkadan gelenlerin göreceği şekilde koy", "Araçtan in, bariyerin arkasında bekle", "Yaralanma ya da tehlike varsa 112'yi ara", "Otoyol ve köprüde kendi çekicini çağırmadan önce yolun işletmecisine danış, çekmeyi kendi ekibi yapıyor olabilir"] },
      { baslik: "Önce sigortanı kontrol et", paragraflar: ["Kasko poliçelerinin ve bazı trafik sigortası paketlerinin içinde yol yardımı bulunur. Çekici çağırmadan önce poliçendeki asistans numarasını ara, kilometre sınırını ve yılda kaç kez kullanabildiğini sor. Kendi çağırdığın çekicinin ücreti sonradan karşılanmayabilir."] },
      { baslik: "Oto çekici fiyat hesaplama nasıl yapılır?", paragraflar: ["Firmalar genellikle bir açılış ücreti ile kilometre ücretini toplar. Aynı mesafe için teklifler şu nedenlerle değişir:"], maddeler: ["Aracın alınacağı ve bırakılacağı yer arasındaki mesafe, çekicinin dönüş yolu", "Araç türü: otomobil, SUV, ticari araç ya da motosiklet", "Aracın durumu: tekerlek dönüyor mu, şarampolden kurtarma gerekiyor mu", "Köprü ve otoyol geçişleri", "Gece, tatil günü ve kötü hava"] },
      { baslik: "Aracın hasar görmeden taşınması", paragraflar: ["Otomatik vites, dört çeker, elektrikli ve hibrit araçlar tekerlekleri yerde çekilirse zarar görebilir. Bu araçlarda kayar kasalı çekici iste. Yüklemeden önce aracın dört yanını fotoğrafla, değerli eşyanı yanına al ve teslim yerini yazılı bildir."] },
    ],
    sorulacaklar: ["Köprü ve otoyol dahil toplam ücret ne kadar?", "Kayar kasalı çekiciniz var mı?", "Ne kadar sürede gelirsiniz?", "Taşıma sırasında aracım sigortalı mı?", "Şoförle birlikte gidebilir miyim?", "Fatura veriyor musunuz?"],
    sss: [
      { q: "Çekici ücretini sigorta öder mi?", a: "Poliçende yol yardımı varsa belirli sınırlar içinde karşılanabilir. Önce asistans hattını araman gerekir." },
      { q: "Şehirler arası araç çektirmek için ne yapmalıyım?", a: "Acil değilse talep oluşturup teklifleri karşılaştır. Aynı yöne giden çoklu araç taşıyıcılar genellikle daha uygundur, buna karşılık teslim süresi uzayabilir." },
      { q: "Otomatik araç halatla çekilir mi?", a: "Genellikle önerilmez, şanzımana zarar verebilir. Aracın kullanım kılavuzuna bak, emin değilsen kayar kasalı çekici iste." },
    ],
  },

  "depolama": {
    guncelleme: T,
    ozet: "Eşya depolama hizmeti alırken bilmen gerekenler: ne kadar alan gerekir, eşya depolama fiyatları neye göre değişir, sigorta ve sözleşmede nelere bakılır, eşya nasıl hazırlanır.",
    bolumler: [
      { baslik: "Hangi depo sana uygun?", maddeler: ["Kişiye özel kapalı oda: anahtar sende olur, eşyana ulaşmak kolaydır", "Ortak alanda paletli ya da kasalı depolama: genellikle daha uygundur, erişim randevuyla olur", "İklim kontrollü alan: piyano, tablo, arşiv ve elektronik için", "Tadilat ya da taşınma arası için kısa süreli depolama"] },
      { baslik: "Eşya depolama fiyatlarını neler belirler?", maddeler: ["Eşyanın kapladığı alan ya da hacim", "Depolama süresi: uzun sürede aylık ücret düşebilir", "Evden alma, paketleme ve geri teslim hizmeti", "Kat, asansör ve depoya uzaklık", "Sigorta bedeli ve iklim kontrolü"] },
      { baslik: "Sözleşmede mutlaka olsun", paragraflar: ["Eşya listesi, aylık ücret, zam koşulu, erken çıkış, ödeme gecikirse ne olacağı ve hasarda sorumluluk yazılı olmalı. Sigortanın kimin adına ve hangi tutara kadar yapıldığını sor, poliçeyi gör. Mümkünse depoyu sözleşmeden önce gez: nem kokusu, kamera, yangın önlemi ve temizlik sana çok şey anlatır."] },
      { baslik: "Eşyayı depoya hazırlama", maddeler: ["Buzdolabı ve çamaşır makinesini boşalt, tamamen kurut, kapağını aralık bırak", "Yatak ve koltuğu nefes alan kılıfla sar", "Kolileri numarala, içindekileri listele", "Teslimden önce fotoğraf çek", "Para, mücevher, resmi evrak, gıda, tüp ve yanıcı madde koyma"] },
    ],
    sorulacaklar: ["Aylık ücret neye göre hesaplanıyor, KDV dahil mi?", "Eşyam ayrı kilitli odada mı duracak?", "Sigorta dahil mi, üst sınırı ne?", "İstediğim zaman eşyama ulaşabilir miyim?", "Nem, yangın ve haşereye karşı ne önlem alıyorsunuz?", "Erken çıkarsam ücret iadesi var mı?"],
    sss: [
      { q: "2+1 evin eşyası ne kadar yer kaplar?", a: "Eşya miktarına göre çok değişir. Firmaya oda oda liste ve fotoğraf gönderirsen doğru hacmi hesaplar. Yalnızca oda sayısına göre verilen fiyat sonradan değişebilir." },
      { q: "Eşyamı en az ne kadar süreyle depolayabilirim?", a: "Firmaya göre değişir, çoğu aylık çalışır. Birkaç günlük ihtiyaç için bunu talebinde belirt." },
      { q: "Depodaki eşya küflenir mi?", a: "Kuru, havalandırılan bir depoda ve kuru paketlenen eşyada risk düşüktür. Nemli eşyayı naylonla sıkıca sarmak küfün en sık nedenidir." },
    ],
  },

  "ofis-tasima": {
    guncelleme: T,
    ozet: "Ofis taşıma planı nasıl yapılır, iş durmadan nasıl taşınılır, ofis taşıma fiyatları neye göre belirlenir ve taşıma firmasına hangi soruları sormalısın.",
    bolumler: [
      { baslik: "Ofis taşıma ev taşımadan neden farklı?", paragraflar: ["Ofiste asıl maliyet çoğu zaman nakliye değil, işin durduğu saatlerdir. Bilgisayar, sunucu, arşiv ve modüler mobilya özel söküm ve sıralama ister. Bu yüzden firmalardan yalnızca fiyat değil, saat saat bir taşıma planı da al."] },
      { baslik: "Adım adım taşınma planı", maddeler: ["Taşınmadan birkaç hafta önce: envanter çıkar, atılacakları ayır, firmalardan keşif iste", "Yeni ofisin yerleşim planını çiz, her masaya numara ver", "İnternet ve telefon hattının naklini erkenden başlat", "Verileri yedekle, kabloları etiketle ve fotoğrafla", "Her çalışana numaralı koli ver, kişisel eşyayı kendisi toplasın", "Taşınma günü iki adreste de birer sorumlu bulundur"] },
      { baslik: "Ofis taşıma fiyatlarını neler belirler?", maddeler: ["Çalışan ve masa sayısı, arşiv miktarı", "Mobilya sökme ve kurma işi", "Sunucu, kasa ve büyük yazıcı gibi özel ekipman", "Kat, yük asansörü ve dış cephe asansörü ihtiyacı", "Gece ya da hafta sonu çalışması", "Paketleme malzemesi ve sigorta"] },
      { baslik: "Bina yönetimiyle konuş", paragraflar: ["Hem eski hem yeni binada yük asansörünün hangi saatlerde kullanılabildiğini, araç park yerini ve firmadan istenen belgeleri önceden sor. Pek çok plaza taşınmaya yalnızca mesai dışında izin verir, bu da fiyatı ve takvimi etkiler."] },
    ],
    sorulacaklar: ["Ücretsiz keşif yapıyor musunuz?", "Kaç kişi ve kaç araçla geleceksiniz, kaç saat sürer?", "Mobilya sökme ve kurma dahil mi?", "Bilgisayar ve sunucular nasıl paketleniyor?", "Taşıma sigortasının üst sınırı ne?", "Hafta sonu çalışıyor musunuz, farkı ne kadar?", "Taşımacılık yetki belgeniz (K belgesi) var mı?"],
    sss: [
      { q: "Ofis taşıma kaç gün sürer?", a: "Küçük bir ofis çoğu zaman bir günde taşınır. Arşivi ve modüler mobilyası çok olan ofislerde iş aşamalara bölünür. Kesin süre keşiften sonra belli olur." },
      { q: "Çalışmayı durdurmadan taşınabilir miyiz?", a: "Evet. Hafta sonu taşınmak ya da bölüm bölüm geçmek en yaygın çözümdür. İnternetin yeni adreste önceden çalışıyor olması şarttır." },
      { q: "Bilgisayarları kendimiz mi taşımalıyız?", a: "Firma uygun kutuyla taşıyabilir, ama yedeğini mutlaka önceden al. Yedek diskleri ve gizli evrakı kendin taşı." },
    ],
  },

  "cam-balkon": {
    guncelleme: T,
    ozet: "Cam balkon yaptırmadan önce bilmen gerekenler: cam balkon m2 fiyatı nasıl hesaplanır, hangi model sana uygun, apartman izni gerekir mi ve firmaya ne sormalısın.",
    bolumler: [
      { baslik: "Cam balkon modelleri", maddeler: ["Katlanır: paneller yana toplanır, balkon tamamen açılabilir", "Sürme: raylı sistemdir, geniş açıklıklarda ve sık kullanımda rahattır", "Isıcamlı: çift cam sayesinde ses ve ısıda daha iyidir, daha ağırdır", "Tek camlı: rüzgar ve yağmuru keser, ısı yalıtımı sınırlıdır", "Giyotin: dikey açılır, genellikle teras ve kafelerde tercih edilir"] },
      { baslik: "Cam balkon m2 fiyatı nasıl hesaplanır?", paragraflar: ["Temel hesap basittir: kapanacak her cephenin enini boyuyla çarp ve topla. Örneğin 4 metre genişliğinde ve 1,5 metre yüksekliğinde bir açıklık 6 metrekaredir. Firmalar bunun üstüne şu kalemleri ekleyebilir:"], maddeler: ["Cam türü ve kalınlığı, ısıcam farkı", "Profil markası, rengi ve ısı yalıtımı", "Köşe dönüşleri ve kapı", "Korkuluk değişimi, mermer ya da zemin düzeltme", "Kat yüksekliği, vinç ya da iskele ihtiyacı", "Sineklik ve perde"] },
      { baslik: "Apartmandan izin gerekir mi?", paragraflar: ["Cam balkon binanın dış görünüşünü etkilediği için komşu itirazına ve sökme davasına konu olabiliyor. Sipariş vermeden önce yönetim planına bak, kat maliklerinin yazılı onayını al ve belediyeye izin gerekip gerekmediğini sor. Bu konudaki kurallar değişebildiği için güncel durumu işe başlamadan teyit et."] },
      { baslik: "Kaliteyi nereden anlarsın?", maddeler: ["Temperli güvenlik camı kullanılması", "Kasetlerin ve rulmanların markasının teklifte yazması", "Su tahliye kanallarının olması", "Çocuklu evde kilit ve açılma sınırlayıcı", "Ölçünün yerinde ve firma tarafından alınması"] },
    ],
    sorulacaklar: ["Cam kaç milim, temperli mi?", "Profil ve aksesuar hangi marka?", "Fiyata montaj, silikon ve nakliye dahil mi?", "Su ve rüzgar alırsa garanti kapsıyor mu?", "Kaç günde üretip takıyorsunuz?", "Yönetim ve belediye izni konusunda ne belge veriyorsunuz?", "Yedek parçayı kaç yıl bulabilirim?"],
    sss: [
      { q: "Cam balkon evi sıcak tutar mı?", a: "Rüzgarı kestiği için fark hissedilir. Gerçek ısı yalıtımı istiyorsan ısıcamlı ve yalıtımlı profilli sistem gerekir, yine de balkon ısıtılan bir oda gibi olmaz." },
      { q: "Cam balkon terleme yapar mı?", a: "Tek camda kışın buğulanma sık görülür. Düzenli havalandırma azaltır, ısıcamda daha az olur." },
      { q: "Kiracı cam balkon yaptırabilir mi?", a: "Ev sahibinin yazılı izni gerekir. Taşınırken sökülüp sökülmeyeceğini de baştan yazıya dökün." },
    ],
  },

  "catering": {
    guncelleme: T,
    ozet: "Catering firması seçerken bakılacaklar: kişi başı catering fiyatını neler belirler, menü nasıl planlanır, gıda güvenliği için hangi belgeler sorulur, sözleşmede ne yazmalı.",
    bolumler: [
      { baslik: "Hangi catering hizmeti sana uygun?", maddeler: ["Günlük iş yeri yemeği: her gün taşımalı ya da yerinde pişirme", "Düğün, nişan ve davet: servis personelli yemek ya da açık büfe", "Kokteyl ve kahve molası: toplantı ve açılışlar için", "Mevlüt, taziye ve toplu dağıtım: paket ya da tabldot", "Set ve şantiye yemeği"] },
      { baslik: "Kişi başı fiyatı neler belirler?", maddeler: ["Kişi sayısı: sayı arttıkça kişi başı maliyet genellikle düşer", "Menü: kap sayısı, et türü ve özel ürünler", "Servis şekli: garsonlu, açık büfe ya da paket", "Masa, sandalye, örtü ve tabak kiralama", "Adres, kurulum ve toplama süresi", "Tarih ve saat"] },
      { baslik: "Gıda güvenliği için sor", paragraflar: ["Yemek üreten işletmelerin Tarım ve Orman Bakanlığı'na kayıtlı ya da onaylı olması gerekir, belgenin numarasını iste. Yemeklerin sıcak ve soğuk zinciri nasıl koruduğunu, çalışanların hijyen eğitimini ve olası şikayete karşı yemekten numune saklanıp saklanmadığını sor. Mümkünse mutfağı gez ve tadım yap."] },
      { baslik: "Menüyü planlarken", maddeler: ["Kesin kişi sayısını en son hangi gün bildirebileceğini öğren", "Vejetaryen, çocuk ve glutensiz tabak ihtiyacını baştan söyle", "Alerjisi olan misafirleri yazılı bildir", "Yazın açık havada sütlü ve mayonezli ürünlerden kaçın", "Artan yemeğin ne olacağını konuş"] },
    ],
    sorulacaklar: ["Kişi başı fiyata neler dahil, KDV var mı?", "İşletme kayıt ya da onay belgeniz var mı?", "Tadım yapabilir miyiz?", "Kaç servis personeli gelecek, kaç saat kalacak?", "Kişi sayısı değişirse son tarih ne?", "İptal ve erteleme koşulları ne?", "Yemeği nasıl sıcak tutuyorsunuz?"],
    sss: [
      { q: "Catering için ne kadar önce anlaşmalıyım?", a: "Büyük davetlerde birkaç ay, küçük toplantılarda birkaç gün önce anlaşmak genellikle yeterlidir. Yaz düğünleri ve yılbaşı döneminde daha erken davran." },
      { q: "En az kaç kişilik sipariş verebilirim?", a: "Firmaya göre değişir. Talebinde kişi sayısını yaz, küçük sipariş alan firmalar teklif versin." },
      { q: "İş yeri yemeğinde deneme yapabilir miyim?", a: "Evet, uzun sözleşmeden önce bir haftalık deneme istemek yaygındır. Çalışanlardan yazılı görüş almak kararı kolaylaştırır." },
    ],
  },

  "koltuk-doseme-ve-kaplama": {
    guncelleme: T,
    ozet: "Koltuk döşeme yaptırmak mı, yeni koltuk almak mı? Koltuk döşeme fiyatlarını belirleyenler, kumaş ve sünger seçimi, işin süresi ve ustaya sorulacak sorular.",
    bolumler: [
      { baslik: "Döşetmek ne zaman mantıklı?", paragraflar: ["Koltuğun iskeleti sağlamsa, ölçüsü evine uyuyorsa ya da manevi değeri varsa döşeme iyi bir seçimdir. Koltuğu salladığında gıcırdıyor ve esniyorsa önce iskelet onarımı gerekir. Ucuz ve iskeleti yıpranmış koltuklarda döşeme bedeli yenisine yaklaşabilir, bu yüzden iki seçeneği de hesapla."] },
      { baslik: "Koltuk döşeme fiyatlarını neler belirler?", maddeler: ["Koltuğun boyutu ve parça sayısı", "Kumaşın metre fiyatı ve kaç metre gideceği (desenli kumaşta fire artar)", "Sünger, yay ve kolon değişimi", "Kapitone, dikiş detayı ve fermuarlı kılıf", "Ahşap onarımı, cila ya da boya", "Nakliye"] },
      { baslik: "Kumaş ve sünger seçimi", maddeler: ["Evcil hayvan varsa tırnak takılmayan, sık dokulu kumaş seç", "Çocuklu evde silinebilir ya da leke tutmayan kumaş rahat eder", "Kumaşın aşınma dayanımını (Martindale değeri) sor", "Güneş alan odada solmaya dayanıklı renk seç", "Oturma yerinde süngerin yoğunluğunu (dansite) teklifte yazdır"] },
      { baslik: "İş nasıl ilerler?", paragraflar: ["Usta fotoğrafla ön fiyat verir, koltuğu görünce kesinleştirir. Kumaş seçildikten sonra koltuk atölyeye alınır, eski kumaş sökülür, iskelet ve yay kontrol edilir, sünger yenilenir ve yeni kumaş kaplanır. Sökümden sonra çıkan ek iş için önce senden onay alınacağını baştan konuş."] },
    ],
    sorulacaklar: ["Kumaş fiyata dahil mi, metresi ne kadar?", "Sünger değişecek mi, dansitesi kaç?", "İskelet ve yay onarımı ayrıca mı ücretlendiriliyor?", "Nakliye dahil mi?", "Kaç günde teslim edersiniz?", "Daha önce yaptığınız işlerin fotoğrafı var mı?", "İşçilik ve sünger için garanti veriyor musunuz?"],
    sss: [
      { q: "Koltuk döşeme kaç gün sürer?", a: "Kumaşın hazır olmasına ve atölyenin yoğunluğuna göre genellikle bir iki hafta içinde tamamlanır. Kesin tarihi yazılı al." },
      { q: "Kumaşı kendim alabilir miyim?", a: "Alabilirsin. Önce ustadan kaç metre gerektiğini öğren, desen yönü ve fire için fazladan pay bırak." },
      { q: "Döşeme ile kılıf arasındaki fark ne?", a: "Kılıf koltuğun üstüne geçirilir, çıkarılıp yıkanır ve daha uygundur. Döşemede eski kumaş sökülür, sünger ve iskelet de yenilenebilir." },
    ],
  },

  "uydu-ve-anten-kurulumu": {
    guncelleme: T,
    ozet: "Uyducu çağırmadan önce bilmen gerekenler: sinyal yok hatasının nedenleri, çanak anten kurulumu, merkezi uydu sistemi, uyducu ücretini belirleyenler ve sorulacak sorular.",
    bolumler: [
      { baslik: "Uyducu hangi işleri yapar?", maddeler: ["Çanak anten kurulumu ve yön ayarı", "LNB, kablo ve konnektör değişimi", "Kanal arama ve uydu alıcısı ayarı", "Apartmanlarda merkezi uydu sistemi kurulumu ve arızası", "Karasal anten kurulumu", "Televizyonu duvara asma ve kablo düzenleme (sorup teyit et)"] },
      { baslik: "Sinyal yok yazıyorsa önce bunlara bak", maddeler: ["Alıcının arkasındaki kabloyu çıkarıp yeniden tak", "Alıcıyı fişten çekip bir dakika bekle", "Yoğun yağmur ya da kar varsa hava düzelince tekrar dene", "Komşularda da yayın yoksa sorun merkezi sistemdedir, yönetime haber ver", "Yalnızca birkaç kanal yoksa frekans değişmiş olabilir, otomatik arama yap"] },
      { baslik: "Bireysel çanak mı, merkezi sistem mi?", paragraflar: ["Merkezi sistemde çatıdaki tek çanak bütün dairelere yayın verir. Dış cephede görüntü kirliliği olmaz ve bakımı ortak yapılır. Bireysel çanak takmadan önce yönetim planına ve apartman kararına bak, bazı binalarda cepheye çanak takmak yasaktır."] },
      { baslik: "Uyducu ücretini neler belirler?", maddeler: ["Yalnızca ayar mı, yeni kurulum mu", "Çanak boyutu ve LNB çıkış sayısı", "Kablo uzunluğu ve kaç televizyona hat çekileceği", "Çatıya ya da cepheye ulaşmanın zorluğu", "Merkezi sistemde daire sayısı ve santral cihazı"] },
    ],
    sorulacaklar: ["Yol ve ayar dahil toplam ücret ne kadar?", "Çanak, LNB ve kablo hangi marka?", "Kanal ayarını da yapıyor musunuz?", "Yayın yeniden giderse ne kadar süre ücretsiz bakıyorsunuz?", "Çatıda çalışırken güvenlik ekipmanı kullanıyor musunuz?", "Kabloları gizli çekebilir misiniz?"],
    sss: [
      { q: "Yağmurda yayın neden gidiyor?", a: "Şiddetli yağış sinyali zayıflatır. Her hafif yağmurda oluyorsa çanağın yönü kaymış, LNB ya da konnektör nem almış olabilir." },
      { q: "Çanağı kendim ayarlayabilir miyim?", a: "Balkondaki küçük bir çanakta denenebilir, ama çatı ve cephede düşme riski yüksektir. Bu işi ustaya bırak." },
      { q: "Tek çanakla kaç televizyon izlenir?", a: "LNB çıkış sayısına ve sisteme bağlıdır. Her televizyonda farklı kanal izlemek istiyorsan bunu talebinde belirt, usta uygun LNB'yi önersin." },
    ],
  },

  "bilgisayar-ve-laptop-tamiri": {
    guncelleme: T,
    ozet: "Bilgisayar tamiri yaptırmadan önce bilmen gerekenler: verini nasıl korursun, tamir mi yenileme mi, bilgisayar tamiri ücretini neler belirler ve tamirciye ne sormalısın.",
    bolumler: [
      { baslik: "En sık görülen arızalar", maddeler: ["Hiç açılmama ya da açılıp kapanma", "Yavaşlama, donma ve mavi ekran", "Aşırı ısınma ve fan sesi", "Kırık ekran, bozuk menteşe ve klavye", "Şarj olmama, batarya şişmesi", "Sıvı dökülmesi", "Virüs ve silinen dosyalar"] },
      { baslik: "Tamire vermeden önce", maddeler: ["Açılıyorsa dosyalarını yedekle", "Garantisi sürüyorsa önce yetkili servise sor, dışarıda açtırmak garantiyi etkileyebilir", "Hesaplarından çıkış yap, gerekmiyorsa parolanı verme", "Seri numarasını ve dış görünüşünü fotoğrafla", "Çanta ve şarj aletiyle birlikte teslim fişi al"] },
      { baslik: "Tamir mi, yenisi mi?", paragraflar: ["Yavaş bir bilgisayara SSD takmak ve belleği artırmak çoğu zaman en uygun çözümdür. Anakart ya da ekran arızasında tamir bedelini aynı seviyede ikinci el bir cihazın fiyatıyla karşılaştır. İçindeki veri senin için önemliyse bunu baştan söyle, bazı işlemler verileri silebilir."] },
      { baslik: "Bilgisayar tamiri ücretini neler belirler?", maddeler: ["Arıza yazılımda mı, donanımda mı", "Parçanın orijinal, muadil ya da ikinci el olması", "Marka ve model: ince laptoplarda işçilik artabilir", "Veri kurtarma gerekip gerekmediği", "Yerinde servis ya da kargo"] },
    ],
    sorulacaklar: ["Arıza tespiti ücretli mi, tamirden vazgeçersem ne öderim?", "Onayım olmadan işlem yapıyor musunuz?", "Takılacak parça orijinal mi, garantisi ne kadar?", "Verilerim silinir mi, yedek alıyor musunuz?", "Kaç günde teslim edersiniz?", "Değişen eski parçayı geri veriyor musunuz?"],
    sss: [
      { q: "Laptopa su döküldü, ne yapmalıyım?", a: "Hemen kapat, fişini çek, çıkıyorsa bataryasını ayır ve açmayı deneme. Pirinçte bekletmek yerine en kısa sürede servise götür, sıvı içeride paslanmaya devam eder." },
      { q: "Format atınca bilgisayar hızlanır mı?", a: "Sorun yazılım kaynaklıysa hızlanır. Eski sabit diskli bilgisayarda asıl farkı SSD'ye geçmek yaratır. Formattan önce mutlaka yedek al." },
      { q: "Şişen batarya tehlikeli mi?", a: "Evet, yangın riski taşır. Bilgisayarı kullanmayı ve şarj etmeyi bırak, bataryayı delme ya da bastırma, serviste değiştir." },
    ],
  },
};
