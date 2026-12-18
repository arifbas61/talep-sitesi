import type { Rehber } from "./rehberler";

export const REHBERLER_EV: Record<string, Rehber> = {
  "sehirler-arasi-nakliyat": {
    guncelleme: "2026-12-18",
    ozet:
      "Şehirlerarası nakliyatta bilmen gerekenler: parsiyel ve tam araç farkı, teslim süresi, sigorta, sözleşme ve nakliyat firmasına sorman gereken sorular.",
    bolumler: [
      {
        baslik: "Parsiyel mi, tam araç mı?",
        paragraflar: [
          "Tam araçta (özel araç) kamyon yalnızca senin eşyanı taşır; daha hızlıdır ve eşyalar aktarmasız gider. Parsiyel taşımada eşyan başka yüklerle aynı araca konur; daha ekonomiktir ama teslim süresi uzar ve aktarma olabilir.",
          "Eşyan azsa parsiyel, ev dolusu eşya veya acil teslim gerekiyorsa tam araç genellikle daha mantıklıdır.",
        ],
      },
      {
        baslik: "Fiyatı neler belirler?",
        maddeler: [
          "Kilometre ve güzergah",
          "Eşya hacmi (metreküp) ve araç tipi",
          "Parsiyel ya da tam araç tercihi",
          "Her iki adreste kat, asansör ve dış cephe asansörü ihtiyacı",
          "Paketleme, sökme takma ve depolama ihtiyacı",
        ],
      },
      {
        baslik: "Sözleşme ve sigorta",
        paragraflar: [
          "Yükleme ve teslim tarihlerini, eşya listesini ve toplam fiyatı içeren yazılı sözleşme yap. Taşıma sırasında oluşabilecek hasar ve kayıp için sigorta kapsamını öğren. Teslimde eşyaları kontrol etmeden tutanağı imzalama.",
        ],
      },
    ],
    sorulacaklar: [
      "Parsiyel mi, tam araç mı taşıyacaksınız?",
      "Yükleme ve teslim tarihi kesin olarak ne zaman?",
      "Eşyalar aktarma yapacak mı?",
      "Sigorta neyi kapsıyor?",
      "Paketleme, sökme takma ve yerleştirme dahil mi?",
      "Ev eşyası taşıma yetki belgeniz (K3) var mı?",
    ],
    sss: [
      { q: "Şehirlerarası nakliyat kaç günde teslim edilir?", a: "Tam araçta mesafeye göre genellikle bir iki gün içinde teslim edilir. Parsiyel taşımada araç dolana kadar beklenebileceği için süre uzar." },
      { q: "Eşyalarımı bir süre depolayabilir miyim?", a: "Birçok nakliyat firması depolama hizmeti verir. Ücreti ve depolama koşullarını ayrıca sor." },
    ],
  },

  "ofis-temizligi": {
    guncelleme: "2026-12-18",
    ozet:
      "Ofis temizliği hizmeti alırken bilmen gerekenler: temizlik sıklığı, kapsam, çalışma saatleri, sözleşme ve temizlik firmasına sorman gereken sorular.",
    bolumler: [
      {
        baslik: "Ofis temizliği neleri kapsar?",
        maddeler: [
          "Masa, toplantı odası ve ortak alanların toz alma ve silinmesi",
          "Zeminlerin süpürülmesi ve silinmesi, halıların vakumlanması",
          "Mutfak ve tuvaletlerin temizliği, sarf malzemelerinin yenilenmesi",
          "Çöplerin toplanması ve ayrıştırılması",
          "Belirli aralıklarla cam, koltuk ve halı yıkama",
        ],
      },
      {
        baslik: "Sıklık ve çalışma saatleri",
        paragraflar: [
          "Çalışan sayısı ve ziyaretçi yoğunluğuna göre günlük, haftada birkaç gün veya haftalık temizlik seçilebilir. İşlerin aksamaması için temizliğin mesai dışında ya da sabah erken saatlerde yapılmasını isteyebilirsin.",
        ],
      },
      {
        baslik: "Sözleşmede olması gerekenler",
        maddeler: [
          "Yapılacak işlerin listesi ve sıklığı",
          "Malzeme ve sarf ürünlerinin kimden olduğu",
          "Personelin sigortalı olduğu ve değişmesi durumunda bilgilendirme",
          "Gizlilik ve anahtar teslim kuralları",
          "Fatura ve ödeme koşulları",
        ],
      },
    ],
    sorulacaklar: [
      "Personeliniz sigortalı mı, düzenli olarak aynı kişi mi gelir?",
      "Temizlik ve sarf malzemeleri sizden mi?",
      "Mesai dışında çalışabiliyor musunuz?",
      "Cam, halı ve koltuk yıkama ayrı mı fiyatlandırılıyor?",
      "Hasar ve kayıp durumunda sorumluluk nasıl?",
      "Aylık sözleşme ve fatura düzenliyor musunuz?",
    ],
    sss: [
      { q: "Ofis temizliği saatlik mi, aylık mı ücretlendirilir?", a: "İkisi de olur. Düzenli işlerde aylık sabit ücret, tek seferlik işlerde saatlik veya iş bazında ücret yaygındır." },
      { q: "Temizlik sırasında evrak güvenliği nasıl sağlanır?", a: "Gizli belgeleri kilitli dolapta tut ve sözleşmeye gizlilik maddesi ekle." },
    ],
  },

  "insaat-sonrasi-temizlik": {
    guncelleme: "2026-12-18",
    ozet:
      "İnşaat ve tadilat sonrası temizlikte bilmen gerekenler: kaba ve ince temizlik farkı, boya ve harç lekeleri, hassas yüzeyler ve firmaya sorman gereken sorular.",
    bolumler: [
      {
        baslik: "Neden normal temizlikten farklı?",
        paragraflar: [
          "İnşaat sonrası her yüzeyde ince toz, boya sıçraması, silikon ve harç artıkları kalır. Bu kirler sıradan temizlik ürünleriyle çıkmaz; yanlış ürün ve sert aletler seramiği, camı ve parkeyi çizebilir. Bu yüzden bu iş deneyimli ekip ve doğru ekipman ister.",
        ],
      },
      {
        baslik: "Temizlik aşamaları",
        maddeler: [
          "Kaba temizlik: moloz, ambalaj ve büyük atıkların toplanması",
          "Toz alma: tavandan zemine doğru, havalandırma ızgaraları dahil",
          "Leke çıkarma: boya, harç, silikon ve etiket kalıntıları",
          "Cam ve doğrama temizliği, ray içleri",
          "Dolap içleri, kapılar ve süpürgelikler",
          "Zemin temizliği ve son kontrol",
        ],
      },
      {
        baslik: "Hassas yüzeyler",
        paragraflar: [
          "Mermer ve doğal taş asitli ürünlerden zarar görür; lake ve parlak yüzeyler aşındırıcı süngerle çizilir. Firmaya hangi yüzeylerde hangi ürünü kullanacağını sor ve evdeki hassas yüzeyleri önceden belirt.",
        ],
      },
    ],
    sorulacaklar: [
      "Kaç kişilik ekiple ve kaç saatte bitirirsiniz?",
      "Boya, silikon ve harç lekelerini nasıl çıkarıyorsunuz?",
      "Mermer ve parke gibi hassas yüzeylerde hangi ürünü kullanıyorsunuz?",
      "Cam dışları ve yüksek yerler dahil mi?",
      "Atıkların taşınması dahil mi?",
      "Malzeme ve ekipman sizden mi?",
    ],
    sss: [
      { q: "Tadilat bitmeden temizlik yaptırmalı mıyım?", a: "Hayır. Tüm ustalar işini bitirdikten sonra yaptır; aksi hâlde yeni toz ve kir oluşur." },
      { q: "İnşaat sonrası temizlik bir günde biter mi?", a: "Evin büyüklüğüne ve kirliliğe bağlıdır. Ortalama bir daire için kalabalık bir ekip genellikle bir günde bitirir." },
    ],
  },

  "koltuk-yikama": {
    guncelleme: "2026-12-18",
    ozet:
      "Koltuk yıkama yaptırırken bilmen gerekenler: kumaşa göre yöntem, kuruma süresi, leke çıkarma ve firmaya sorman gereken sorular.",
    bolumler: [
      {
        baslik: "Koltuk nasıl yıkanır?",
        paragraflar: [
          "Koltuklar genellikle yerinde, vakumlu yıkama makinesiyle temizlenir: önce toz alınır, lekelere ön işlem uygulanır, ardından kumaşa uygun şampuanla yıkanıp kirli su vakumla çekilir. Kumaş ne kadar az ıslatılırsa o kadar hızlı kurur.",
        ],
      },
      {
        baslik: "Kumaşa göre dikkat",
        maddeler: [
          "Koltuğun etiketindeki temizlik işaretine bak",
          "Kadife ve keten gibi hassas kumaşlarda az su kullanılmalı",
          "Deri koltuk yıkanmaz; özel temizleyici ve bakım kremiyle temizlenir",
          "Renk akması riskine karşı önce görünmeyen bir yerde deneme yapılmalı",
        ],
      },
      {
        baslik: "Kuruma ve sonrası",
        paragraflar: [
          "Kuruma süresi kumaşa ve ortamın havalandırmasına bağlıdır. Kuruyana kadar koltuğu kullanmamak ve odayı havalandırmak gerekir; aksi hâlde koku ve leke oluşabilir.",
        ],
      },
    ],
    sorulacaklar: [
      "Fiyat oturak sayısına göre mi?",
      "Hangi makine ve ürünü kullanıyorsunuz?",
      "Lekeler çıkmazsa ne yapıyorsunuz?",
      "Kuruma süresi ne kadar?",
      "Kumaşa zarar gelirse sorumluluk kimde?",
    ],
    sss: [
      { q: "Koltuk yıkama ne sıklıkla yapılmalı?", a: "Kullanıma bağlı olarak yılda bir iki kez yeterlidir. Evcil hayvan veya küçük çocuk varsa daha sık gerekebilir." },
      { q: "Her leke çıkar mı?", a: "Eski ve kumaşa işlemiş lekeler tamamen çıkmayabilir. Firma işe başlamadan önce bunu söylemelidir." },
    ],
  },

  "klima-montaj-ve-bakim": {
    guncelleme: "2026-12-18",
    ozet:
      "Klima montajı ve bakımında bilmen gerekenler: doğru yer seçimi, bakır boru ve vakum, periyodik bakım ve klima servisine sorman gereken sorular.",
    bolumler: [
      {
        baslik: "Montajda dikkat edilecekler",
        maddeler: [
          "İç ünite, havayı odaya eşit dağıtacak ve doğrudan insanların üzerine üflemeyecek bir yere takılmalı",
          "Dış ünite sağlam bir konsola, havalandırması iyi bir yere monte edilmeli",
          "Bakır boru mesafesi ve kalitesi kontrol edilmeli",
          "Montajdan sonra hatta vakum yapılmalı; vakumsuz montaj cihaz ömrünü kısaltır",
          "Klima için uygun kesitte ayrı elektrik hattı olmalı",
          "Yoğuşma suyu gideri doğru eğimle bağlanmalı",
        ],
      },
      {
        baslik: "Periyodik bakım",
        paragraflar: [
          "Filtrelerin düzenli temizlenmesi, iç ve dış ünitenin yıkanması ve gaz basıncının kontrolü klimanın verimli ve hijyenik çalışmasını sağlar. Kirli filtre hem elektrik tüketimini artırır hem de kötü koku ve alerjiye yol açar.",
        ],
      },
      {
        baslik: "Montaj fiyatını neler belirler?",
        maddeler: [
          "Standart boru mesafesini aşan ek bakır boru",
          "Dış ünite konsolu ve yüksekte çalışma ihtiyacı",
          "Duvar delme ve kanal işçiliği",
          "Ayrı elektrik hattı çekilmesi",
        ],
      },
    ],
    sorulacaklar: [
      "Montaj fiyatına kaç metre bakır boru dahil?",
      "Montajdan sonra vakum yapıyor musunuz?",
      "Dış ünite konsolu ve kanal dahil mi?",
      "Yetkili servis misiniz, garanti etkilenir mi?",
      "Bakımda iç ve dış ünite yıkanıyor mu, gaz kontrolü yapılıyor mu?",
    ],
    sss: [
      { q: "Klima bakımı ne sıklıkla yapılmalı?", a: "Kullanım yoğunluğuna göre genellikle yılda bir veya iki kez, yaz ve kış sezonu öncesinde yapılması önerilir." },
      { q: "Klima söküp başka yere takılabilir mi?", a: "Evet. Söküm sırasında gaz dış üniteye toplanmalı, yeni montajda vakum yapılmalıdır." },
    ],
  },

  "kombi-bakim-ve-tamiri": {
    guncelleme: "2026-12-18",
    ozet:
      "Kombi bakımı ve tamirinde bilmen gerekenler: yıllık bakımın önemi, sık arızalar, petek temizliği, yetkili servis ve servise sorman gereken sorular.",
    bolumler: [
      {
        baslik: "Kombi bakımı neden yapılmalı?",
        paragraflar: [
          "Yıllık bakım, kombinin daha az gaz harcamasını ve uzun ömürlü olmasını sağlar. En önemlisi güvenliktir: baca ve yanma kontrolü karbonmonoksit riskini azaltır. Bakımın ısıtma sezonu başlamadan önce yapılması önerilir.",
        ],
        maddeler: [
          "Yanma odası ve brülör temizliği",
          "Baca bağlantısı ve sızdırmazlık kontrolü",
          "Su basıncı ve genleşme tankı kontrolü",
          "Gaz kaçağı ve emniyet ventili kontrolü",
          "Filtre temizliği",
        ],
      },
      {
        baslik: "Sık görülen arızalar",
        maddeler: [
          "Su basıncının düşmesi",
          "Kombinin sık arıza verip kapanması",
          "Sıcak suyun geç gelmesi veya ılık kalması",
          "Peteklerin alt kısmının soğuk kalması",
          "Kombiden gelen ses ve titreşim",
        ],
      },
      {
        baslik: "Petek temizliği",
        paragraflar: [
          "Petekler zamanla tortuyla dolar ve ısınmaz. Makineyle petek temizliği bu tortuyu atar. Peteklerin sadece üst kısmı ısınıyorsa önce havasını almayı dene; geçmezse temizlik gerekir.",
        ],
      },
    ],
    sorulacaklar: [
      "Kombimin markası için yetkili servis misiniz?",
      "Bakıma hangi kontroller dahil?",
      "Baca ve gaz kaçağı kontrolü yapıyor musunuz?",
      "Değişen parçalar orijinal mi, garantisi var mı?",
      "Petek temizliği ayrı mı ücretlendiriliyor?",
    ],
    sss: [
      { q: "Kombi bakımı ne zaman yapılmalı?", a: "Yılda bir kez, tercihen sonbaharda ısıtma sezonu başlamadan önce." },
      { q: "Kombinin su basıncı kaç olmalı?", a: "Çoğu kombide çalışma basıncı yaklaşık 1 ile 2 bar arasıdır. Kesin değer için kullanım kılavuzuna bak." },
      { q: "Gaz kokusu alırsam ne yapmalıyım?", a: "Elektrik düğmelerine dokunma, kombi ve sayaç vanasını kapat, pencereleri aç, binadan çık ve doğalgaz acil hattı 187'yi ara." },
    ],
  },

  "beyaz-esya-tamiri": {
    guncelleme: "2026-12-18",
    ozet:
      "Beyaz eşya tamirinde bilmen gerekenler: tamir mi yenisi mi kararı, yetkili ve özel servis farkı, parça garantisi ve servise sorman gereken sorular.",
    bolumler: [
      {
        baslik: "Tamir mi, yenisi mi?",
        paragraflar: [
          "Cihaz yaşlıysa ve arıza motor, kompresör ya da ana kart gibi pahalı bir parçadaysa tamir yerine yeni cihaz daha mantıklı olabilir. Servisten önce arıza tespiti ve parça fiyatını içeren yazılı bir fiyat iste, sonra karar ver.",
        ],
      },
      {
        baslik: "Yetkili servis mi, özel servis mi?",
        paragraflar: [
          "Garanti süresindeki cihazları yetkili servise götür; başka servisin müdahalesi garantiyi bozabilir. Garanti bitmişse özel servisler de iyi bir seçenektir, ama kullanılan parçanın orijinal mi muadil mi olduğunu ve parça garantisini mutlaka sor.",
        ],
      },
      {
        baslik: "Sık görülen arızalar",
        maddeler: [
          "Çamaşır makinesi: su boşaltmama, sıkmama, kapak açılmaması",
          "Bulaşık makinesi: su almama, iyi yıkamama, hata kodu",
          "Buzdolabı: soğutmama, karlanma, alttan su akıtma",
          "Fırın: ısıtmama, termostat ve rezistans arızası",
        ],
      },
    ],
    sorulacaklar: [
      "Arıza tespiti ücretli mi, tamir yapılırsa düşülüyor mu?",
      "Değişen parça orijinal mi, garantisi kaç ay?",
      "Tamir evde mi yapılır, atölyeye mi götürülür?",
      "Toplam fiyatı işe başlamadan yazılı verir misiniz?",
      "Fatura kesiyor musunuz?",
    ],
    sss: [
      { q: "Servis ücreti neden alınır?", a: "Ustanın gelip arızayı tespit etmesi için alınır. Birçok servis tamir yapılırsa bu ücreti toplam fiyattan düşer; önceden sor." },
      { q: "Hata kodunu servise söylemek işe yarar mı?", a: "Evet. Ekrandaki hata kodu ve cihazın modeli, ustanın doğru parçayla gelmesini sağlar." },
    ],
  },
};
