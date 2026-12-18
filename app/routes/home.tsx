import { Link } from "react-router";
import type { Route } from "./+types/home";
import { SITE } from "~/config";
import { listCities, listSectorsWithServices, POPULAR_CITY_SLUGS, POPULAR_SERVICE_SLUGS } from "~/lib/catalog.server";
import { ServiceCard } from "~/components/ServiceCard";
import { ServiceSearch } from "~/components/ServiceSearch";
import { SectorCard } from "~/components/SectorCard";

export function meta({}: Route.MetaArgs) {
  return [
    { title: `${SITE.name} | ${SITE.tagline}` },
    { name: "description", content: SITE.description },
  ];
}

export async function loader() {
  const [sectors, cities] = await Promise.all([listSectorsWithServices(), listCities()]);
  return { sectors, cities };
}


const customerSteps = [
  { n: "1", t: "Hizmeti seçin", d: "Sektörü ve ihtiyacınız olan hizmeti seçin, birkaç soruyu yanıtlayın." },
  { n: "2", t: "Teklifleri alın", d: "Bölgenizde o alanda çalışan onaylı firmalar size fiyat teklifi gönderir." },
  { n: "3", t: "Karşılaştırın ve seçin", d: "Fiyat, süre ve yorumlara bakın, firmayla mesajlaşın, en uygununu seçin." },
];

const companyPerks = [
  { t: "Hazır müşteri talepleri", d: "Hizmet verdiğiniz alan ve illerdeki yeni talepler anında size gelir." },
  { t: "Onaylı firma rozeti", d: "Belgeleriniz kontrol edilir, profilinizde güven veren rozet görünür." },
  { t: "Yorumlarla büyüyün", d: "Tamamlanan işlerden gelen puanlar sizi aramalarda öne çıkarır." },
];

export default function Home({ loaderData }: Route.ComponentProps) {
  const { sectors, cities } = loaderData;
  const allServices = sectors.flatMap((s) => s.services.map((v) => ({ ...v, icon: s.icon, sectorName: s.name })));
  const popularServices = POPULAR_SERVICE_SLUGS.map((slug) => allServices.find((s) => s.slug === slug)).filter((s) => s !== undefined);
  const popularCities = POPULAR_CITY_SLUGS.map((slug) => cities.find((c) => c.slug === slug)).filter((c) => c !== undefined);

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 to-white">
        <div className="mx-auto max-w-6xl px-4 pb-20 pt-16 md:pt-24">
          <p className="inline-block rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-100">Ücretsiz ve zorunluluk yok</p>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-slate-900 md:text-6xl">
            İhtiyacını yaz, <span className="text-brand-600">firmalar sana teklif versin</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-600">{SITE.description}</p>
          <div className="mt-8"><ServiceSearch /></div>
          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-slate-500">Popüler:</span>
            {popularServices.slice(0, 6).map((s) => (
              <Link key={s.slug} to={`/hizmet/${s.slug}`} className="rounded-full bg-white px-3 py-1 font-medium text-slate-700 ring-1 ring-slate-200 hover:text-brand-700 hover:ring-brand-500">{s.name}</Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16">
        <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">Popüler hizmetler</h2>
        <p className="mt-2 text-slate-600">En çok talep edilen hizmetler için hemen teklif alın.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {popularServices.map((s) => <ServiceCard key={s.slug} name={s.name} slug={s.slug} icon={s.icon} sectorName={s.sectorName} />)}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">Sektörler</h2>
            <p className="mt-2 text-slate-600">{sectors.length} sektörde {allServices.length} hizmet alanı</p>
          </div>
          <Link to="/hizmetler" className="hidden text-sm font-semibold text-brand-600 hover:text-brand-700 sm:block">Tüm hizmetler →</Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sectors.map((s) => <SectorCard key={s.id} sector={s} />)}
        </div>
      </section>

      <section id="nasil-calisir" className="scroll-mt-20 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-center text-2xl font-bold text-slate-900 md:text-3xl">Nasıl çalışır?</h2>
          <p className="mt-2 text-center text-slate-600">Üç adımda doğru firmayı bulun.</p>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {customerSteps.map((s) => (
              <div key={s.n} className="rounded-2xl bg-white p-6 ring-1 ring-slate-200">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-600 font-bold text-white">{s.n}</span>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">{s.t}</h3>
                <p className="mt-2 text-slate-600">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16">
        <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">İllere göre hizmetler</h2>
        <p className="mt-2 text-slate-600">81 ilde, bölgenizdeki firmalardan teklif alın.</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {popularCities.map((c) => (
            <Link key={c.id} to={`/il/${c.slug}`} className="rounded-full border border-slate-200 px-4 py-2 font-medium text-slate-700 hover:border-brand-500 hover:text-brand-700">{c.name}</Link>
          ))}
          <Link to="/iller" className="px-4 py-2 font-semibold text-brand-600">Tüm iller →</Link>
        </div>
      </section>

      <section id="firmalar-icin" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-16">
        <div className="grid items-center gap-10 rounded-3xl bg-brand-900 p-8 text-white md:grid-cols-2 md:p-12">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-100">Firmalar için</p>
            <h2 className="mt-3 text-3xl font-bold">Yeni müşterilere teklif verin, işinizi büyütün</h2>
            <p className="mt-4 text-brand-100">Firmanızı kaydedin, hizmet verdiğiniz alanları ve illeri seçin. Uygun talepler geldiğinde hemen teklif verin.</p>
            <Link to="/hizmet-ver" className="mt-6 inline-block rounded-lg bg-white px-5 py-3 font-semibold text-brand-900 hover:bg-brand-50">Firma olarak katıl</Link>
          </div>
          <ul className="space-y-4">
            {companyPerks.map((p) => (
              <li key={p.t} className="rounded-2xl bg-white/10 p-5">
                <p className="font-semibold">{p.t}</p>
                <p className="mt-1 text-sm text-brand-100">{p.d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
