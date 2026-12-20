import { Link } from "react-router";
import type { Route } from "./+types/hizmet-ver";
import { SITE } from "~/config";
import { faqLd, seo } from "~/lib/seo";
import { listSectorsWithServices } from "~/lib/catalog.server";
import { eq } from "drizzle-orm";
import { cities, companies, requests, services } from "~/db/schema";
import { getUser } from "~/lib/auth.server";
import { getDb } from "~/lib/db.server";

export function meta() {
  return seo({ title: `Hizmet ver, ücretsiz teklif ver | ${SITE.name}`, description: "Firma ya da bireysel usta olarak birtalep'e katıl, bölgendeki müşteri taleplerini gör ve ücretsiz teklif ver.", path: "/hizmet-ver" });
}

const FAQ = [
  { q: "Firma olarak kayıt ve teklif vermek ücretli mi?", a: "Hayır. Firma kaydı ve tekliflere cevap vermek ücretsiz. İleride isteğe bağlı üyelik paketleri eklenirse bunlar önceden duyurulur ve temel teklif verme ücretsiz kalır." },
  { q: "Kayıt için hangi belgeler gerekiyor?", a: "Firma olarak katılıyorsan vergi levhası ve vergi numaran gerekiyor, onaylanınca profilinde \"Belgeli firma\" rozeti görünür. Vergi levhan yoksa bireysel usta olarak katılabilirsin: belge zorunlu değil, ekibimiz seni telefonla arayıp doğrular ve profilinde \"Onaylı usta\" rozeti görünür." },
  { q: "Onay ne kadar sürer?", a: "Profilin eksiksizse genellikle bir iş günü içinde sonuçlanır. Eksik ya da hatalı bilgi varsa nedenini yazıp sana bildiririz." },
  { q: "Hangi işleri görürüm?", a: "Yalnızca seçtiğin hizmetlerdeki ve hizmet verdiğin illerdeki açık talepleri görürsün. Yeni bir talep açıldığında e-posta ile haber alırsın." },
  { q: "Müşterinin telefonunu ne zaman görürüm?", a: "Müşteri teklifini kabul edince iki taraf birbirinin telefonunu görür. Kabul edilmeden önce teklif ve mesajlarda telefon ya da e-posta paylaşılamaz." },
  { q: "İyi bir teklif nasıl yazılır?", a: "Fiyatı net yaz, KDV durumunu belirt, işin kaç günde biteceğini ve neleri kapsadığını kısaca anlat. İlk 24 saatte verilen açık teklifler daha çok kabul ediliyor." },
];

export async function loader({ request }: Route.LoaderArgs) {
  const sectors = await listSectorsWithServices();
  // "Son talepler"den "Teklif ver"e basan ziyaretçi: hangi işe teklif vermek istediğini göster.
  const talepId = new URL(request.url).searchParams.get("talep");
  const talep = talepId
    ? await getDb().select({ id: requests.id, service: services.name, serviceSlug: services.slug, city: cities.name }).from(requests).innerJoin(services, eq(services.id, requests.serviceId)).innerJoin(cities, eq(cities.id, requests.cityId)).where(eq(requests.id, talepId)).get()
    : null;
  // Giriş yapmış kişiye "üye ol / hesabım var" yerine kendi durumuna uygun yol gösterilir.
  const user = await getUser(request);
  const company = user ? await getDb().select({ status: companies.status }).from(companies).where(eq(companies.ownerUserId, user.id)).get() : null;
  const me = user ? { status: company?.status ?? "none" } : null;
  return { services: sectors.flatMap((s) => s.services.slice(0, 2).map((v) => ({ ...v, icon: s.icon }))), talep: talep ?? null, me };
}

const reasons = [
  { t: "Hazır iş, hazır müşteri", d: "Seçtiğin alanda ve illerde yeni iş açılınca anında haberin olur." },
  { t: "Teklif vermek ücretsiz", d: "Teklif başına ücret yok. İşine uyan her talebe gönül rahatlığıyla fiyat ver." },
  { t: "Firma ya da bireysel", d: "Vergi levhan varsa firma, yoksa kendi adınla usta olarak katıl. Onaylanınca güven veren rozetin görünür." },
  { t: "Yorumlarla öne çık", d: "Biten işlerden gelen gerçek puanlar profilinde birikir, listelerde öne çıkarsın." },
  { t: "Mesajla netleştir", d: "Teklif vermeden önce ya da sonra müşteriyle site içinden yazış." },
  { t: "Cebinden yönet", d: "Talepleri, tekliflerini ve mesajlarını telefondan takip et." },
];

const steps = [
  { t: "Ücretsiz kaydol", d: "Firma bilgilerini ve vergi numaranı gir." },
  { t: "Hizmet ve bölge seç", d: "Hangi işleri hangi illerde yaptığını işaretle." },
  { t: "Onayını al", d: "Firmaysan vergi levhanı yükle, bireyselsen seni telefonla arayalım. Onaylanınca rozetin görünür." },
  { t: "Teklif ver, işi al", d: "Uygun işlere fiyat ve süreyle teklif gönder." },
];

export default function HizmetVer({ loaderData }: Route.ComponentProps) {
  const t = loaderData.talep;
  const me = loaderData.me;
  const approved = me?.status === "approved";
  const pending = me?.status === "pending";
  // Ana düğme ve hizmet bağlantıları kişinin durumuna göre
  const main = !me
    ? { to: "/kayit?tur=firma", label: "Hizmet veren olarak ücretsiz katıl" }
    : approved
      ? { to: "/firma/talepler", label: "İş fırsatlarına git" }
      : pending
        ? { to: "/hesabim/firma", label: "Profilin incelemede, durumu gör" }
        : { to: "/hesabim/firma", label: "Hizmet veren profilimi tamamla" };
  const serviceLink = (slug: string) => (!me ? `/kayit?tur=firma&hizmet=${slug}` : approved || pending ? main.to : `/hesabim/firma?hizmet=${slug}`);
  return (
    <>
      {t && (
        <div className="bg-accent-500">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-ink">
            <p><b>{t.service} · {t.city}</b> işine teklif vermek için ücretsiz hizmet veren olarak katıl. Profilin onaylanınca bu talebe ve bölgendeki diğer işlere teklif verebilirsin.</p>
            <div className="flex flex-wrap gap-2 text-sm">
              {me ? (
                <Link to={approved ? `/firma/talepler/${t.id}` : `/hesabim/firma?hizmet=${t.serviceSlug}`} className="rounded-full bg-ink px-4 py-2 font-semibold text-white">{approved ? "Talebe git" : "Profilimi tamamla"}</Link>
              ) : (
                <>
                  <Link to={`/kayit?tur=firma&hizmet=${t.serviceSlug}`} className="rounded-full bg-ink px-4 py-2 font-semibold text-white">Hizmet veren olarak katıl</Link>
                  <Link to={`/giris?sonra=${encodeURIComponent(`/firma/talepler/${t.id}`)}`} className="rounded-full bg-white px-4 py-2 font-semibold text-ink">Hesabım var, giriş yap</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
      <section className="bg-ink text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-500">Ustalar ve firmalar için</p>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight md:text-5xl">İşini iyi yapıyorsan, müşteri bizden</h1>
            <p className="mt-5 text-lg text-white/70">Talep oluşturmuş müşteriler seni bekliyor. Kayıt ücretsiz, teklif vermek ücretsiz.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={main.to} className="rounded-lg bg-white px-6 py-3 font-semibold text-brand-900 hover:bg-brand-50">{main.label}</Link>
              {!me && <Link to="/giris" className="rounded-lg px-6 py-3 font-semibold text-white ring-1 ring-white/40 hover:bg-white/10">Hesabım var, giriş yap</Link>}
            </div>
          </div>
          <div className="rounded-3xl bg-white/10 p-6">
            <p className="font-semibold">Hangi işi yapıyorsun?</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {loaderData.services.map((s) => (
                <Link key={s.id} to={serviceLink(s.slug)} className="rounded-full bg-white/15 px-3 py-1.5 text-sm hover:bg-white hover:text-brand-900">{s.icon} {s.name}</Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-2xl font-bold text-slate-900 md:text-3xl">Neden {SITE.name}?</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {reasons.map((r) => (
            <div key={r.t} className="rounded-2xl border border-slate-200 p-6">
              <p className="font-semibold text-slate-900">{r.t}</p>
              <p className="mt-2 text-slate-600">{r.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-center text-2xl font-bold text-slate-900 md:text-3xl">Dört adımda başla</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.t} className="rounded-2xl bg-white p-6 ring-1 ring-slate-200">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-600 font-bold text-white">{i + 1}</span>
                <p className="mt-4 font-semibold text-slate-900">{s.t}</p>
                <p className="mt-1 text-sm text-slate-600">{s.d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 text-center">
            <Link to={main.to} className="inline-block rounded-lg bg-brand-600 px-8 py-3 font-semibold text-white hover:bg-brand-700">{main.label}</Link>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-3xl px-4 py-16">
        <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Sık sorulan sorular</h2>
        <div className="mt-6 divide-y divide-slate-200 rounded-3xl bg-white ring-1 ring-slate-200/70">
          {FAQ.map((f) => (
            <details key={f.q} className="group p-5">
              <summary className="cursor-pointer list-none font-semibold text-ink">{f.q}</summary>
              <p className="mt-2 text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd(FAQ)) }} />
      </section>
    </>
  );
}
