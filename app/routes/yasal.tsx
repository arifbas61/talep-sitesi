import { pageUrl } from "~/lib/page-url";
import { data } from "react-router";
import type { Route } from "./+types/yasal";
import { COMPANY, SITE } from "~/config";
import { seo } from "~/lib/seo";

type Doc = { title: string; updated: string; sections: { h: string; p: string[] }[] };

// Not: Bu metinler taslaktır; yayın öncesi şirket unvanı ve adresiyle birlikte bir hukukçuya kontrol ettirilmelidir.
const DOCS: Record<string, Doc> = {
  kvkk: {
    title: "Kişisel Verilerin Korunması Aydınlatma Metni",
    updated: "22 Aralık 2026",
    sections: [
      {
        h: "1. Veri sorumlusu",
        p: [
          `Bu aydınlatma metni, 6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") kapsamında ${SITE.domain} ("${SITE.name}") tarafından, veri sorumlusu sıfatıyla hazırlanmıştır. Sorularınız için ${SITE.supportEmail} adresine yazabilirsiniz.`,
        ],
      },
      {
        h: "2. İşlenen kişisel veriler",
        p: [
          "Kimlik ve iletişim: ad soyad, e-posta adresi, cep telefonu.",
          "Talep bilgileri: hizmet türü, il ve ilçe, iş tanımı, eklediğiniz fotoğraf ve dosyalar.",
          "Firma bilgileri (hizmet verenler için): firma unvanı, vergi numarası ve dairesi, yetkili kişi, belgeler.",
          "İşlem güvenliği: IP adresi, tarayıcı bilgisi, giriş kayıtları.",
        ],
      },
      {
        h: "3. İşleme amaçları",
        p: [
          "Üyelik oluşturmak ve hesabınızı yönetmek; talebinizi ilgili hizmet verenlere iletmek ve tekliflerin size ulaşmasını sağlamak; taraflar arasında mesajlaşmayı sağlamak; firmaların belgelerini doğrulamak; dolandırıcılık ve kötüye kullanımı önlemek; yasal yükümlülükleri yerine getirmek; açık rızanız varsa kampanya bildirimleri göndermek.",
        ],
      },
      {
        h: "4. Hukuki sebepler",
        p: [
          "Verileriniz KVKK m.5/2 uyarınca sözleşmenin kurulması ve ifası, hukuki yükümlülüğün yerine getirilmesi, bir hakkın tesisi ve korunması ile meşru menfaat sebeplerine dayanarak; pazarlama iletileri ise yalnızca açık rızanıza dayanarak işlenir.",
        ],
      },
      {
        h: "5. Aktarım",
        p: [
          "Talep bilgileriniz, yalnızca talebinizle ilgili hizmet veren firmalarla paylaşılır. Telefon numaranız, siz bir teklifi kabul etmedikçe ya da izin vermedikçe firmalarla paylaşılmaz.",
          "Altyapı hizmeti aldığımız barındırma ve e-posta sağlayıcıları (ör. Cloudflare) yurt dışında sunucu kullanabilir; bu aktarım KVKK m.9 hükümlerine uygun olarak yapılır. Yasal zorunluluk hâlinde yetkili kurumlarla paylaşım yapılabilir.",
        ],
      },
      {
        h: "6. Saklama süresi",
        p: ["Verileriniz üyeliğiniz süresince ve ilgili mevzuattaki zamanaşımı süreleri boyunca saklanır, ardından silinir, yok edilir veya anonim hâle getirilir."],
      },
      {
        h: "7. Haklarınız",
        p: [
          `KVKK m.11 uyarınca verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, düzeltilmesini veya silinmesini isteme, aktarıldığı kişileri öğrenme, itiraz etme ve zararın giderilmesini talep etme haklarına sahipsiniz. Başvurularınızı ${SITE.supportEmail} adresine iletebilirsiniz; en geç 30 gün içinde yanıtlanır.`,
        ],
      },
      {
        h: "Çerezler",
        p: [
          "Zorunlu çerezler: oturumunuzu açık tutmak, güvenliği sağlamak ve çerez tercihinizi hatırlamak için kullanılır; bunlar için onay istenmez.",
          "Anlık bildirim (yalnızca siz açarsanız): cihazınızın bildirim adresi saklanır ve bildirim metni, tarayıcınızın bildirim servisi (Google, Apple, Mozilla veya Microsoft; yurt dışında) üzerinden şifrelenmiş olarak iletilir. \"Bildirimler\" sayfasından ya da çıkış yaparak kapatabilirsiniz.",
          "Reklam ölçüm çerezleri (Meta Platforms, Facebook ve Instagram; Google Ads): yalnızca sitenin altındaki bannerda \"Kabul et\" derseniz çalışır. Reklamlarımızı gören kişilerin siteyi ziyaret edip etmediğini, talep oluşturup oluşturmadığını veya hizmet veren olarak kaydolup olmadığını ölçmek için kullanılır. Bu kapsamda tarayıcı bilgileriniz, IP adresiniz, ziyaret ettiğiniz sayfa ve kayıt e-postanızın geri çevrilemez şifrelenmiş (karma) hâli Meta'ya, yurt dışına aktarılır. Google'a ise tarayıcı ve çerez bilgileriniz, IP adresiniz ve ziyaret ettiğiniz sayfa, yurt dışına aktarılır. Talep ayrıntılarınız, adınız ve telefonunuz paylaşılmaz.",
          "Bu izni KVKK m.5/1 ve m.9 uyarınca açık rızanıza dayanarak alırız. Rızanızı istediğiniz zaman sayfanın altındaki \"Çerez tercihleri\" bağlantısından geri alabilirsiniz; geri aldığınızda ölçüm durur.",
        ],
      },
    ],
  },
  "kullanim-kosullari": {
    title: "Kullanım Koşulları",
    updated: "18 Aralık 2026",
    sections: [
      {
        h: "1. Hizmetin tanımı",
        p: [
          `${SITE.name}, hizmet almak isteyen kişileri ("talep sahibi") hizmet veren firma ve ustalarla ("hizmet veren") buluşturan bir aracı platformdur. ${SITE.name}, taraflar arasındaki işin tarafı değildir; işin yapılması, ücreti ve kalitesi taraflar arasındaki anlaşmaya tabidir.`,
        ],
      },
      {
        h: "2. Üyelik",
        p: [
          "Üye olurken doğru ve güncel bilgi vermeyi kabul edersiniz. Hesabınızın güvenliğinden ve şifrenizin gizliliğinden siz sorumlusunuz. 18 yaşından küçükler üye olamaz.",
        ],
      },
      {
        h: "3. Talep sahibinin yükümlülükleri",
        p: ["Talepler gerçek bir ihtiyaca dayanmalıdır. Yanıltıcı, yasa dışı veya üçüncü kişilerin haklarını ihlal eden talepler kaldırılır."],
      },
      {
        h: "4. Hizmet verenin yükümlülükleri",
        p: [
          "Hizmet verenler, mesleklerini yürütmek için gereken izin ve belgelere sahip olduklarını, verdikleri tekliflere uyacaklarını ve vergi mevzuatına uygun davranacaklarını kabul eder. Belgeleri doğrulanamayan firmaların hesabı askıya alınabilir.",
        ],
      },
      {
        h: "5. Değerlendirmeler",
        p: [
          "Değerlendirmeyi yalnızca bir teklifi kabul edip işi o firmayla yapan talep sahibi yazabilir; her iş için bir değerlendirme yapılır. Firma, değerlendirmeye bir kez yanıt verebilir.",
          "Hakaret, kişisel veri, telefon numarası veya reklam içeren yorumlar yayından kaldırılır. Firmanın puanı, yayındaki değerlendirmelerin ortalamasıdır; puanlar satın alınamaz ve değiştirilemez.",
        ],
      },
      {
        h: "6. Yasaklı kullanım",
        p: ["Platformu otomatik araçlarla taramak, sahte hesap açmak, kullanıcıları platform dışına yönlendirerek dolandırmak ve sistemin güvenliğini tehlikeye atmak yasaktır."],
      },
      {
        h: "7. Değişiklikler ve iletişim",
        p: [`Bu koşullar güncellenebilir; güncel metin her zaman bu sayfada yer alır. Sorularınız için ${SITE.supportEmail} adresine yazabilirsiniz.`],
      },
    ],
  },
};

export function loader({ request }: Route.LoaderArgs) {
  const doc = DOCS[pageUrl(request).pathname.replace(/^\/|\/$/g, "")];
  if (!doc) throw data(null, 404);
  return { doc };
}

export function meta({ loaderData, location }: Route.MetaArgs) {
  return seo({ title: `${loaderData?.doc.title ?? "Yasal"} | ${SITE.name}`, path: location.pathname });
}

const companyRows: [string, string][] = [
  ["Ticaret unvanı", COMPANY.title],
  ["Adres", COMPANY.address],
  ["MERSİS no", COMPANY.mersisNo],
  ["Vergi dairesi / no", [COMPANY.taxOffice, COMPANY.taxNo].filter(Boolean).join(" / ")],
  ["KEP adresi", COMPANY.kepAddress],
  ["E-posta", SITE.supportEmail],
];

export default function Yasal({ loaderData }: Route.ComponentProps) {
  const { doc } = loaderData;
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <h1 className="text-3xl font-extrabold tracking-tight text-ink">{doc.title}</h1>
      <p className="mt-2 text-sm text-slate-500">Son güncelleme: {doc.updated}</p>
      <section className="mt-6 rounded-2xl bg-cream p-5 text-sm">
        <h2 className="font-bold text-ink">Veri sorumlusu ve hizmet sağlayıcı</h2>
        <dl className="mt-2 grid gap-1 sm:grid-cols-[160px_1fr]">
          {companyRows.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-slate-500">{k}</dt>
              <dd className="text-ink">{v || <span className="text-slate-400">Şirket kuruluş aşamasında, eklenecek</span>}</dd>
            </div>
          ))}
        </dl>
      </section>
      <div className="mt-8 space-y-8">
        {doc.sections.map((s) => (
          <section key={s.h} id={s.h === "Çerezler" ? "cerezler" : undefined}>
            <h2 className="text-lg font-bold text-ink">{s.h}</h2>
            {s.p.map((p) => (
              <p key={p.slice(0, 40)} className="mt-2 leading-relaxed text-slate-600">{p}</p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}
