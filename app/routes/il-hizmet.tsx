import { Link } from "react-router";
import type { Route } from "./+types/il-hizmet";
import { SITE } from "~/config";
import { seo, serviceLd } from "~/lib/seo";
import { countCompanies, getCityBySlug, getServiceBySlug, listCities } from "~/lib/catalog.server";
import { locative, POPULAR_CITY_SLUGS } from "~/lib/catalog";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { ProvidersSection } from "~/components/ProviderList";
import { listProviders } from "~/lib/providers.server";
import { getRehber } from "~/content/rehberler";

export function meta({ loaderData: d }: Route.MetaArgs) {
  if (!d) return seo({ title: `Sayfa bulunamadı | ${SITE.name}`, noindex: true });
  const t = `${d.city.name} ${d.service.name}`;
  const path = `/il/${d.city.slug}/${d.service.slug}`;
  const description = `${locative(d.city.name)} ${d.service.name.toLocaleLowerCase("tr-TR")} için ücretsiz talep oluştur, firmalardan fiyat teklifi al ve karşılaştır.`;
  return seo({
    title: `${t} fiyatları, teklif al | ${SITE.name}`,
    description,
    path,
    jsonLd: serviceLd({ name: d.service.name, description, path, sector: d.sector.name, area: d.city.name }),
  });
}

export async function loader({ params }: Route.LoaderArgs) {
  const [city, svc] = await Promise.all([getCityBySlug(params.il), getServiceBySlug(params.hizmet)]);
  if (!city || !svc) throw new Response("Bulunamadı", { status: 404 });
  const [companyCount, all, providers] = await Promise.all([
    countCompanies({ serviceId: svc.service.id, cityId: city.id }),
    listCities(),
    listProviders({ serviceId: svc.service.id, cityId: city.id, limit: 6 }),
  ]);
  const otherCities = all.filter((c) => POPULAR_CITY_SLUGS.includes(c.slug) && c.id !== city.id);
  return { city, ...svc, companyCount, otherCities, providers };
}

export default function IlHizmet({ loaderData }: Route.ComponentProps) {
  const { city, service, sector, siblings, companyCount, otherCities } = loaderData;
  const lower = service.name.toLocaleLowerCase("tr-TR");
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: city.name, to: `/il/${city.slug}` }, { label: sector.name, to: `/sektor/${sector.slug}` }, { label: service.name }]} />
      <div className="mt-6 grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h1 className="text-3xl font-bold text-slate-900 md:text-4xl">{city.name} {service.name} teklifi al, karşılaştır</h1>
          <p className="mt-4 text-lg text-slate-600">
            {companyCount > 0
              ? `${locative(city.name)} ${companyCount} onaylı firma ${lower} hizmeti veriyor.`
              : `${locative(city.name)} ${lower} hizmeti veren firmalar yeni yeni katılıyor. İşini şimdi yaz, bölgene firma katıldıkça teklifler sana gelsin.`}
          </p>

          <ProvidersSection
            title={`${locative(city.name)} ${lower} yapan firma ve ustalar`}
            list={loaderData.providers}
            total={companyCount}
            what={`${locative(city.name)} ${lower}`}
            params={`hizmet=${service.slug}&il=${city.slug}`}
          />

          <section className="prose mt-10 max-w-none text-slate-700">
            <h2 className="text-xl font-semibold text-slate-900">{locative(city.name)} {lower} hizmeti nasıl alınır?</h2>
            <p className="mt-3">
              {service.name} için birkaç soruyu cevapla, işini anlat. Talebin {locative(city.name)} bu alanda çalışan onaylı firmalara iletilir.
              Firmalar işine özel fiyat, süre ve notla teklif gönderir.
            </p>
            <p className="mt-3">
              Teklifleri fiyata, süreye ve önceki müşterilerin yorumlarına göre karşılaştır; sorularını site içinden sor.
              Telefonun yalnızca seçtiğin firmaya açılır.
            </p>
            <h2 className="mt-8 text-xl font-semibold text-slate-900">Teklif alırken nelere dikkat etmeli?</h2>
            <ul className="mt-3 list-disc space-y-1 pl-5">
              <li>İşin kapsamını (ölçü, adet, malzeme dahil mi) açık yaz; teklifler daha doğru gelir.</li>
              <li>Fiyatın KDV dahil olup olmadığını ve teslim süresini karşılaştır.</li>
              <li>Onay rozetine ve biten işlerdeki puanlarına bak.</li>
              <li>Anlaştığın teklifi site üzerinden kabul et; kayıt altında kalsın.</li>
            </ul>
            {getRehber(service.slug) && (
              <>
                <h2 className="mt-8 text-xl font-semibold text-slate-900">Firmaya sorman gerekenler</h2>
                <ol className="mt-3 list-decimal space-y-1 pl-5">
                  {getRehber(service.slug)!.sorulacaklar.slice(0, 5).map((q) => <li key={q}>{q}</li>)}
                </ol>
                <p className="mt-3">
                  <Link to={`/hizmet/${service.slug}`} className="font-semibold text-brand-600 hover:text-brand-700">{service.name} rehberinin tamamını oku →</Link>
                </p>
              </>
            )}
          </section>

          {siblings.length > 0 && (
            <>
              <h2 className="mt-12 text-xl font-semibold text-slate-900">{locative(city.name)} diğer {sector.name.toLocaleLowerCase("tr-TR")} hizmetleri</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {siblings.map((s) => (
                  <Link key={s.id} to={`/il/${city.slug}/${s.slug}`} className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-brand-100 hover:text-brand-700">{city.name} {s.name}</Link>
                ))}
              </div>
            </>
          )}
          <h2 className="mt-12 text-xl font-semibold text-slate-900">Diğer illerde {lower}</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {otherCities.map((c) => (
              <Link key={c.id} to={`/il/${c.slug}/${service.slug}`} className="rounded-full border border-slate-200 px-3 py-1.5 text-sm text-slate-700 hover:border-brand-500 hover:text-brand-700">{c.name}</Link>
            ))}
            <Link to="/iller" className="px-3 py-1.5 text-sm font-semibold text-brand-600">Tüm iller →</Link>
          </div>
        </div>

        <aside className="lg:sticky lg:top-32 lg:self-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-lg font-semibold text-slate-900">{city.name} için ücretsiz teklif al</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li>✓ 2 dakikada biter</li>
              <li>✓ Sadece onaylı firma ve ustalar</li>
              <li>✓ Zorunluluk yok, sen seç</li>
            </ul>
            <Link to={`/talep-olustur?hizmet=${service.slug}&il=${city.slug}`} className="mt-6 block rounded-lg bg-brand-600 py-3 text-center font-semibold text-white hover:bg-brand-700">Başla</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
