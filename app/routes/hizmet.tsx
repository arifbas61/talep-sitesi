import { Link } from "react-router";
import type { Route } from "./+types/hizmet";
import { SITE } from "~/config";
import { getServiceBySlug, listCities, POPULAR_CITY_SLUGS } from "~/lib/catalog.server";
import { Breadcrumbs } from "~/components/Breadcrumbs";

export function meta({ loaderData: data }: Route.MetaArgs) {
  if (!data) return [{ title: `Hizmet bulunamadı | ${SITE.name}` }];
  const n = data.service.name;
  return [
    { title: `${n} fiyat teklifi al | ${SITE.name}` },
    { name: "description", content: `${n} için ücretsiz talep oluşturun, bölgenizdeki onaylı firmalardan teklif alıp karşılaştırın.` },
  ];
}

export async function loader({ params }: Route.LoaderArgs) {
  const data = await getServiceBySlug(params.slug);
  if (!data) throw new Response("Bulunamadı", { status: 404 });
  const cities = (await listCities()).filter((c) => POPULAR_CITY_SLUGS.includes(c.slug));
  return { ...data, cities };
}

const faq = (n: string) => [
  { q: `${n} için teklif almak ücretli mi?`, a: "Hayır. Talep oluşturmak ve teklif almak tamamen ücretsizdir, hiçbir teklifi kabul etmek zorunda değilsiniz." },
  { q: "Kaç teklif alırım?", a: "Bölgenizde bu alanda çalışan onaylı firmaların ilgisine göre değişir. Genellikle ilk teklifler kısa sürede gelir." },
  { q: "İletişim bilgilerim kimlerle paylaşılır?", a: "Telefon ve e-postanız yalnızca teklifini kabul ettiğiniz firmaya açılır. Diğer firmalarla site içinden mesajlaşırsınız." },
];

export default function Hizmet({ loaderData }: Route.ComponentProps) {
  const { service, sector, siblings, cities } = loaderData;
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "Hizmetler", to: "/hizmetler" }, { label: sector.name, to: `/sektor/${sector.slug}` }, { label: service.name }]} />
      <div className="mt-6 grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <p className="text-sm font-semibold text-brand-600">{sector.icon} {sector.name}</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900 md:text-4xl">{service.name} teklifi alın</h1>
          <p className="mt-4 text-lg text-slate-600">
            {service.description ?? `İhtiyacınızı birkaç adımda anlatın; ${service.name.toLocaleLowerCase("tr-TR")} hizmeti veren onaylı firmalar size teklif göndersin.`}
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
            <p className="text-lg font-semibold text-slate-900">Ücretsiz talep oluşturun</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li>✓ 2 dakikada talep formu</li>
              <li>✓ Onaylı firmalardan teklif</li>
              <li>✓ Zorunluluk yok, karşılaştırıp seçin</li>
            </ul>
            <Link to={`/talep-olustur?hizmet=${service.slug}`} className="mt-6 block rounded-lg bg-brand-600 py-3 text-center font-semibold text-white hover:bg-brand-700">Talep oluştur</Link>
                      </div>
        </aside>
      </div>
    </div>
  );
}
