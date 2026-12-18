import { Link } from "react-router";
import type { Route } from "./+types/il-hizmet";
import { SITE } from "~/config";
import { countCompanies, getCityBySlug, getServiceBySlug, listCities, locative, POPULAR_CITY_SLUGS } from "~/lib/catalog.server";
import { Breadcrumbs } from "~/components/Breadcrumbs";

export function meta({ loaderData: d }: Route.MetaArgs) {
  if (!d) return [{ title: `Sayfa bulunamadı | ${SITE.name}` }];
  const t = `${d.city.name} ${d.service.name}`;
  return [
    { title: `${t} fiyat teklifi al, karşılaştır | ${SITE.name}` },
    { name: "description", content: `${locative(d.city.name)} ${d.service.name.toLocaleLowerCase("tr-TR")} için ücretsiz talep oluşturun, firmalardan teklif alıp karşılaştırın.` },
  ];
}

export async function loader({ params }: Route.LoaderArgs) {
  const [city, svc] = await Promise.all([getCityBySlug(params.il), getServiceBySlug(params.hizmet)]);
  if (!city || !svc) throw new Response("Bulunamadı", { status: 404 });
  const [companyCount, all] = await Promise.all([countCompanies({ serviceId: svc.service.id, cityId: city.id }), listCities()]);
  const otherCities = all.filter((c) => POPULAR_CITY_SLUGS.includes(c.slug) && c.id !== city.id);
  return { city, ...svc, companyCount, otherCities };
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
              : `${locative(city.name)} ${lower} hizmeti veren firmaların kayıtları başlıyor. Talebinizi şimdi oluşturun, bölgenize firma katıldıkça teklifler size gelsin.`}
          </p>

          <section className="prose mt-10 max-w-none text-slate-700">
            <h2 className="text-xl font-semibold text-slate-900">{locative(city.name)} {lower} hizmeti nasıl alınır?</h2>
            <p className="mt-3">
              {service.name} için birkaç soruyu yanıtlayıp ihtiyacınızı anlatın. Talebiniz {locative(city.name)} bu alanda çalışan onaylı firmalara iletilir.
              Firmalar işinize özel fiyat, süre ve açıklamayla teklif gönderir.
            </p>
            <p className="mt-3">
              Teklifleri fiyat, süre ve önceki müşterilerin yorumlarına göre karşılaştırın; sorularınızı site içinden mesajla sorun.
              Telefon ve e-postanız yalnızca teklifini kabul ettiğiniz firmaya açılır.
            </p>
            <h2 className="mt-8 text-xl font-semibold text-slate-900">Teklif alırken nelere dikkat etmeli?</h2>
            <ul className="mt-3 list-disc space-y-1 pl-5">
              <li>İşin kapsamını (ölçü, adet, malzeme dahil mi) açık yazın; teklifler daha doğru gelir.</li>
              <li>Fiyatın KDV dahil olup olmadığını ve teslim süresini karşılaştırın.</li>
              <li>Firmanın onaylı rozetine ve tamamlanmış işlerdeki puanlarına bakın.</li>
              <li>Anlaştığınız teklifi site üzerinden kabul edin; kayıt altında kalsın.</li>
            </ul>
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
            <p className="text-lg font-semibold text-slate-900">{city.name} için ücretsiz teklif alın</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li>✓ Birkaç soruda talep formu</li>
              <li>✓ Onaylı firmalardan teklif</li>
              <li>✓ Zorunluluk yok, karşılaştırıp seçin</li>
            </ul>
            <Link to={`/talep-olustur?hizmet=${service.slug}&il=${city.slug}`} className="mt-6 block rounded-lg bg-brand-600 py-3 text-center font-semibold text-white hover:bg-brand-700">Başla</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
