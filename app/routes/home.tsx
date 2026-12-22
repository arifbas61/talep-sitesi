import { Link } from "react-router";
import type { Route } from "./+types/home";
import { SITE } from "~/config";
import { organizationLd, seo, websiteLd } from "~/lib/seo";
import { listCities, listSectorsWithServices } from "~/lib/catalog.server";
import { POPULAR_CITY_SLUGS, POPULAR_SERVICE_SLUGS } from "~/lib/catalog";
import { ServiceCard } from "~/components/ServiceCard";
import { ServiceSearch } from "~/components/ServiceSearch";
import { SectorCard } from "~/components/SectorCard";
import { RecentRequestList } from "~/components/RecentRequests";
import { listRecentRequests } from "~/lib/recent-requests.server";

export function meta({}: Route.MetaArgs) {
  return seo({
    title: `${SITE.name} | ${SITE.tagline}: ücretsiz teklif al, karşılaştır`,
    description: SITE.description,
    path: "/",
    jsonLd: [organizationLd, websiteLd],
  });
}

export async function loader() {
  const [sectors, cities, recent] = await Promise.all([listSectorsWithServices(), listCities(), listRecentRequests(8)]);
  return { sectors, cities, recent };
}


const customerSteps = [
  { n: "1", t: "Talep oluştur", d: "Hizmeti seç, birkaç kısa soruyu cevapla. İki dakika sürmez." },
  { n: "2", t: "Teklifler gelsin", d: "Bölgendeki onaylı firma ve ustalar fiyatını, süresini ve notunu yazıp gönderir." },
  { n: "3", t: "Gönlüne göreni seç", d: "Fiyata, yorumlara bak, sorularını mesajla sor. Beğendiğini seç, işin başlasın." },
];

const promises = [
  { icon: "🪪", t: "Sadece onaylı hizmet verenler", d: "Firmaların vergi levhasını kontrol ediyor, bireysel ustaları telefonla arayıp doğruluyoruz. Onaysız kimse teklif veremez." },
  { icon: "🔍", t: "Açık fiyat geçmişi", d: "Bu iş senin ilinde geçen ay kaça yapıldı? Kabul edilmiş gerçek tekliflerden gösteriyoruz." },
  { icon: "⏱️", t: "Hızlı teklif sözü", d: "Hedefimiz 24 saatte en az 3 teklif. Gelmezse haber veriyor, talebini yakın illere de açıyoruz." },
  { icon: "🤝", t: "Firmaya teklif vermek ücretsiz", d: "Usta teklif başına para ödemez, fiyatına yansıtmaz. Sen daha uygun teklif alırsın." },
  { icon: "🏢", t: "Şirketler için de var", d: "Fason üretimden yazılıma, işletmenin ihtiyacını da yaz. Faturalı teklifleri yan yana karşılaştır." },
  { icon: "🔒", t: "Numaran sende kalır", d: "Telefonun yalnızca seçtiğin firmaya açılır. Diğerleriyle site içinden yazışırsın." },
];

const companyPerks = [
  { t: "Teklif vermek ücretsiz", d: "İşe uygun her talebe, teklif başına ücret ödemeden fiyat ver." },
  { t: "Firma ya da bireysel", d: "Vergi levhan varsa firma olarak, yoksa kendi adınla usta olarak katıl. Onaylanınca rozetin görünür." },
  { t: "Gerçek yorumlarla büyü", d: "Biten işlerden gelen puanlar seni listelerde öne çıkarır." },
];

export default function Home({ loaderData }: Route.ComponentProps) {
  const { sectors, cities, recent } = loaderData;
  const allServices = sectors.flatMap((s) => s.services.map((v) => ({ ...v, icon: s.icon, sectorName: s.name })));
  const popularServices = POPULAR_SERVICE_SLUGS.map((slug) => allServices.find((s) => s.slug === slug)).filter((s) => s !== undefined);
  const popularCities = POPULAR_CITY_SLUGS.map((slug) => cities.find((c) => c.slug === slug)).filter((c) => c !== undefined);

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-brand-100 blur-3xl" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-14 md:grid-cols-[1.2fr_1fr] md:pt-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold text-brand-700 ring-1 ring-brand-100">
              <span className="h-2 w-2 rounded-full bg-accent-500" /> Ücretsiz, zorunluluk yok
            </p>
            <h1 className="mt-5 text-5xl font-extrabold leading-[1.05] tracking-tight text-ink md:text-7xl">
              Bir talep yaz,<br /><span className="text-brand-600">teklifler yağsın.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-ink/70">{SITE.description}</p>
            <div className="mt-8"><ServiceSearch /></div>
            <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-ink/50">Bugün en çok:</span>
              {popularServices.slice(0, 5).map((s) => (
                <Link key={s.slug} to={`/hizmet/${s.slug}`} className="rounded-full bg-white px-3 py-2 font-semibold md:py-1 text-ink/80 ring-1 ring-ink/10 hover:text-brand-700 hover:ring-brand-500">{s.name}</Link>
              ))}
            </div>
          </div>
          <div className="relative hidden md:block" aria-hidden>
            <div className="rotate-2 rounded-3xl bg-white p-5 shadow-xl ring-1 ring-ink/5">
              <p className="text-xs font-bold uppercase tracking-wider text-ink/40">Talebin</p>
              <p className="mt-1 font-bold text-ink">3+1 daire boya badana, Kadıköy</p>
              <div className="mt-4 space-y-3">
                {[["Usta firma A", "Belgeli · 2 gün"], ["Bireysel usta B", "Onaylı · 3 gün"], ["Usta firma C", "Belgeli · 1 gün"]].map(([n, m], i) => (
                  <div key={n} className={`flex items-center justify-between rounded-2xl px-4 py-3 ${i === 2 ? "bg-brand-50 ring-2 ring-brand-500" : "bg-cream"}`}>
                    <div><p className="text-sm font-bold text-ink">{n}</p><p className="text-xs text-ink/50">{m}</p></div>
                    <span className="text-sm font-bold text-brand-700">Teklif geldi</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 rounded-full bg-accent-500 py-2 text-center text-sm font-bold text-ink">3 teklif, 12 dakikada ✓</p>
            </div>
            <p className="mt-3 text-center text-xs text-ink/40">Örnek görünüm</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16">
        <h2 className="text-3xl font-extrabold tracking-tight text-ink md:text-4xl">Ne lazımsa</h2>
        <p className="mt-2 text-ink/60">En çok talep açılan işler. Birini seç, teklifler gelsin.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {popularServices.map((s) => <ServiceCard key={s.slug} name={s.name} slug={s.slug} icon={s.icon} sectorName={s.sectorName} />)}
        </div>
      </section>

      {recent.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-20">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end sm:gap-4">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-ink md:text-4xl">Son talepler</h2>
              <p className="mt-2 text-ink/60">Şu an birtalep'te açılan işler. Kişisel bilgiler gizli, detayları yalnızca onaylı hizmet verenler görür.</p>
            </div>
            <Link to="/son-talepler" className="shrink-0 py-1.5 text-sm font-semibold text-brand-600 md:py-0 hover:text-brand-700">Tümünü gör →</Link>
          </div>
          <div className="mt-8"><RecentRequestList items={recent} /></div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 pt-20">
        <h2 className="text-3xl font-extrabold tracking-tight text-ink md:text-4xl">Neden {SITE.name}?</h2>
        <p className="mt-2 text-ink/60">Teklif sitesi çok. Biz işini gerçekten çözmek için şunları yapıyoruz:</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {promises.map((p) => (
            <div key={p.t} className="rounded-3xl bg-white p-6 ring-1 ring-ink/5">
              <span className="text-3xl">{p.icon}</span>
              <p className="mt-3 text-lg font-bold text-ink">{p.t}</p>
              <p className="mt-1 text-ink/60">{p.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-ink md:text-4xl">Tüm sektörler</h2>
            <p className="mt-2 text-slate-600">{sectors.length} sektörde {allServices.length} hizmet alanı</p>
          </div>
          <Link to="/hizmetler" className="hidden text-sm font-semibold text-brand-600 hover:text-brand-700 sm:block">Tüm hizmetler →</Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sectors.map((s) => <SectorCard key={s.id} sector={s} />)}
        </div>
      </section>

      <section id="nasil-calisir" className="mt-20 scroll-mt-20 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-center text-3xl font-extrabold tracking-tight text-ink md:text-4xl">Nasıl çalışır?</h2>
          <p className="mt-2 text-center text-ink/60">Üç adım. Gerisi bizde.</p>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {customerSteps.map((s) => (
              <div key={s.n} className="rounded-3xl bg-cream p-6">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-600 font-bold text-white">{s.n}</span>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">{s.t}</h3>
                <p className="mt-2 text-slate-600">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16">
        <h2 className="text-3xl font-extrabold tracking-tight text-ink md:text-4xl">Neredeysen oradayız</h2>
        <p className="mt-2 text-ink/60">81 ilde, sana en yakın firmalardan teklif al.</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {popularCities.map((c) => (
            <Link key={c.id} to={`/il/${c.slug}`} className="rounded-full border border-slate-200 px-4 py-2 font-medium text-slate-700 hover:border-brand-500 hover:text-brand-700">{c.name}</Link>
          ))}
          <Link to="/iller" className="px-4 py-2 font-semibold text-brand-600">Tüm iller →</Link>
        </div>
      </section>

      <section id="firmalar-icin" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-16">
        <div className="grid items-center gap-10 rounded-[2rem] bg-ink p-8 text-white md:grid-cols-2 md:p-12">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-accent-500">Ustalar ve firmalar için</p>
            <h2 className="mt-3 text-3xl font-extrabold">İşini iyi yapıyorsan, müşteri bizden</h2>
            <p className="mt-4 text-white/70">Firmanı ücretsiz kaydet, hizmet verdiğin alanları ve illeri seç. Uygun iş gelince teklif başına ücret ödemeden fiyat ver.</p>
            <Link to="/hizmet-ver" className="mt-6 inline-block rounded-lg bg-white px-5 py-3 font-semibold text-brand-900 hover:bg-brand-50">Hizmet veren olarak katıl</Link>
          </div>
          <ul className="space-y-4">
            {companyPerks.map((p) => (
              <li key={p.t} className="rounded-2xl bg-white/10 p-5">
                <p className="font-semibold">{p.t}</p>
                <p className="mt-1 text-sm text-white/70">{p.d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
