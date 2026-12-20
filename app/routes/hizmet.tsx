import { Link } from "react-router";
import type { Route } from "./+types/hizmet";
import { SITE } from "~/config";
import { faqLd, seo, serviceLd } from "~/lib/seo";
import { countCompanies, getServiceBySlug, listCities } from "~/lib/catalog.server";
import { POPULAR_CITY_SLUGS } from "~/lib/catalog";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { ProvidersSection } from "~/components/ProviderList";
import { listProviders } from "~/lib/providers.server";
import { getRehber } from "~/content/rehberler";

export function meta({ loaderData: data }: Route.MetaArgs) {
  if (!data) return seo({ title: `Hizmet bulunamadı | ${SITE.name}`, noindex: true });
  const n = data.service.name;
  const path = `/hizmet/${data.service.slug}`;
  const rehber = getRehber(data.service.slug);
  const description = rehber
    ? rehber.ozet
    : `${n} için ücretsiz talep oluştur, bölgendeki onaylı firma ve ustalardan fiyat teklifi al ve karşılaştır. Teklif almak ücretsiz.`;
  return seo({
    title: `${n} fiyatları ve teklifleri | ${SITE.name}`,
    description,
    path,
    jsonLd: [serviceLd({ name: n, description, path, sector: data.sector.name }), faqLd([...(rehber?.sss ?? []), ...faq(n)])],
  });
}

export async function loader({ params }: Route.LoaderArgs) {
  const data = await getServiceBySlug(params.slug);
  if (!data) throw new Response("Bulunamadı", { status: 404 });
  const [all, providers, providerTotal] = await Promise.all([listCities(), listProviders({ serviceId: data.service.id, limit: 6 }), countCompanies({ serviceId: data.service.id })]);
  const cities = all.filter((c) => POPULAR_CITY_SLUGS.includes(c.slug));
  return { ...data, cities, providers, providerTotal };
}

const faq = (n: string) => [
  { q: `${n} için teklif almak ücretli mi?`, a: "Hayır. Talep oluşturmak ve teklif almak tamamen ücretsiz, hiçbir teklifi kabul etmek zorunda değilsin." },
  { q: "Kaç teklif gelir?", a: "Bölgende bu işi yapan onaylı firma ve usta sayısına göre değişir. Hedefimiz 24 saatte en az 3 teklif." },
  { q: "Numaram kimlerle paylaşılır?", a: "Telefonun ve e-postan yalnızca seçtiğin firmaya açılır. Diğerleriyle site içinden yazışırsın." },
];

export default function Hizmet({ loaderData }: Route.ComponentProps) {
  const { service, sector, siblings, cities } = loaderData;
  const rehber = getRehber(service.slug);
  const sss = [...(rehber?.sss ?? []), ...faq(service.name)];
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "Hizmetler", to: "/hizmetler" }, { label: sector.name, to: `/sektor/${sector.slug}` }, { label: service.name }]} />
      <div className="mt-6 grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <p className="text-sm font-semibold text-brand-600">{sector.icon} {sector.name}</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900 md:text-4xl">{service.name} teklifi al</h1>
          <p className="mt-4 text-lg text-slate-600">
            {service.description ?? `İşini birkaç soruda anlat; ${service.name.toLocaleLowerCase("tr-TR")} hizmeti veren onaylı firma ve ustalar sana teklif göndersin.`}
          </p>

          <ProvidersSection
            title={`${service.name} hizmeti veren firma ve ustalar`}
            list={loaderData.providers}
            total={loaderData.providerTotal}
            what={service.name}
            params={`hizmet=${service.slug}`}
          />

          {rehber && <RehberBlok rehber={rehber} hizmet={service.name} slug={service.slug} />}

          <h2 className="mt-12 text-xl font-semibold text-slate-900">Sık sorulan sorular</h2>
          <dl className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200">
            {sss.map((f) => (
              <div key={f.q} className="p-5">
                <dt className="font-semibold text-slate-900">{f.q}</dt>
                <dd className="mt-1 text-slate-600">{f.a}</dd>
              </div>
            ))}
          </dl>

          <h2 className="mt-12 text-xl font-semibold text-slate-900">İllere göre {service.name.toLocaleLowerCase("tr-TR")}</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {cities.map((c) => (
              <Link key={c.id} to={`/il/${c.slug}/${service.slug}`} className="rounded-full border border-slate-200 px-3 py-1.5 text-sm text-slate-700 hover:border-brand-500 hover:text-brand-700">{c.name} {service.name}</Link>
            ))}
            <Link to="/iller" className="px-3 py-1.5 text-sm font-semibold text-brand-600">Tüm iller →</Link>
          </div>

          {siblings.length > 0 && (
            <>
              <h2 className="mt-12 text-xl font-semibold text-slate-900">{sector.name} alanındaki diğer hizmetler</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {siblings.map((s) => (
                  <Link key={s.id} to={`/hizmet/${s.slug}`} className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-brand-100 hover:text-brand-700">{s.name}</Link>
                ))}
              </div>
            </>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-lg font-semibold text-slate-900">Talep oluştur, teklifler gelsin</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li>✓ 2 dakikada biter</li>
              <li>✓ Sadece onaylı firma ve ustalar</li>
              <li>✓ Zorunluluk yok, sen seç</li>
            </ul>
            <Link to={`/talep-olustur?hizmet=${service.slug}`} className="mt-6 block rounded-lg bg-brand-600 py-3 text-center font-semibold text-white hover:bg-brand-700">Talep oluştur</Link>
                      </div>
        </aside>
      </div>
    </div>
  );
}

function RehberBlok({ rehber, hizmet, slug }: { rehber: NonNullable<ReturnType<typeof getRehber>>; hizmet: string; slug: string }) {
  const tarih = new Date(rehber.guncelleme + "T12:00:00Z").toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
  return (
    <article className="mt-12">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-2xl font-bold text-slate-900">{hizmet} rehberi</h2>
        <p className="text-xs text-slate-500">Son güncelleme: <time dateTime={rehber.guncelleme}>{tarih}</time></p>
      </div>
      <p className="mt-3 text-slate-600">{rehber.ozet}</p>
      {rehber.bolumler.map((b) => (
        <section key={b.baslik} className="mt-8">
          <h3 className="text-lg font-semibold text-slate-900">{b.baslik}</h3>
          {b.paragraflar?.map((p) => <p key={p} className="mt-3 leading-relaxed text-slate-700">{p}</p>)}
          {b.maddeler && (
            <ul className="mt-3 space-y-2">
              {b.maddeler.map((m) => (
                <li key={m} className="flex gap-2 text-slate-700"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500" aria-hidden />{m}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
      <section className="mt-10 rounded-2xl bg-brand-50 p-6">
        <h3 className="text-lg font-semibold text-slate-900">Teklif alırken firmaya sor</h3>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-slate-700">
          {rehber.sorulacaklar.map((q) => <li key={q}>{q}</li>)}
        </ol>
        <Link to={`/talep-olustur?hizmet=${slug}`} className="mt-6 inline-block rounded-lg bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700">Talep oluştur, teklifleri karşılaştır</Link>
      </section>
    </article>
  );
}
