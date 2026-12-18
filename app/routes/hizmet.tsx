import { Link } from "react-router";
import type { Route } from "./+types/hizmet";
import { SITE } from "~/config";
import { faqLd, seo, serviceLd } from "~/lib/seo";
import { getServiceBySlug, listCities } from "~/lib/catalog.server";
import { POPULAR_CITY_SLUGS } from "~/lib/catalog";
import { Breadcrumbs } from "~/components/Breadcrumbs";

export function meta({ loaderData: data }: Route.MetaArgs) {
  if (!data) return seo({ title: `Hizmet bulunamadı | ${SITE.name}`, noindex: true });
  const n = data.service.name;
  const path = `/hizmet/${data.service.slug}`;
  const description = `${n} için ücretsiz talep oluştur, bölgendeki belgeli firmalardan fiyat teklifi al ve karşılaştır. Teklif almak ücretsiz.`;
  return seo({
    title: `${n} fiyatları ve teklifleri | ${SITE.name}`,
    description,
    path,
    jsonLd: [serviceLd({ name: n, description, path, sector: data.sector.name }), faqLd(faq(n))],
  });
}

export async function loader({ params }: Route.LoaderArgs) {
  const data = await getServiceBySlug(params.slug);
  if (!data) throw new Response("Bulunamadı", { status: 404 });
  const cities = (await listCities()).filter((c) => POPULAR_CITY_SLUGS.includes(c.slug));
  return { ...data, cities };
}

const faq = (n: string) => [
  { q: `${n} için teklif almak ücretli mi?`, a: "Hayır. İşini yazmak ve teklif almak tamamen ücretsiz, hiçbir teklifi kabul etmek zorunda değilsin." },
  { q: "Kaç teklif gelir?", a: "Bölgende bu işi yapan belgeli firma sayısına göre değişir. Hedefimiz 24 saatte en az 3 teklif." },
  { q: "Numaram kimlerle paylaşılır?", a: "Telefonun ve e-postan yalnızca seçtiğin firmaya açılır. Diğerleriyle site içinden yazışırsın." },
];

export default function Hizmet({ loaderData }: Route.ComponentProps) {
  const { service, sector, siblings, cities } = loaderData;
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "Hizmetler", to: "/hizmetler" }, { label: sector.name, to: `/sektor/${sector.slug}` }, { label: service.name }]} />
      <div className="mt-6 grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <p className="text-sm font-semibold text-brand-600">{sector.icon} {sector.name}</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900 md:text-4xl">{service.name} teklifi al</h1>
          <p className="mt-4 text-lg text-slate-600">
            {service.description ?? `İşini birkaç soruda anlat; ${service.name.toLocaleLowerCase("tr-TR")} hizmeti veren belgeli firmalar sana teklif göndersin.`}
          </p>

          <h2 className="mt-12 text-xl font-semibold text-slate-900">Sık sorulan sorular</h2>
          <dl className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200">
            {faq(service.name).map((f) => (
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
            <p className="text-lg font-semibold text-slate-900">İşini yaz, teklifler gelsin</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li>✓ 2 dakikada biter</li>
              <li>✓ Sadece belgeli firmalar</li>
              <li>✓ Zorunluluk yok, sen seç</li>
            </ul>
            <Link to={`/talep-olustur?hizmet=${service.slug}`} className="mt-6 block rounded-lg bg-brand-600 py-3 text-center font-semibold text-white hover:bg-brand-700">İşini yaz</Link>
                      </div>
        </aside>
      </div>
    </div>
  );
}
