import { Form, useSubmit } from "react-router";
import type { Route } from "./+types/firmalar";
import { SITE } from "~/config";
import { seo } from "~/lib/seo";
import { listCities, listSectorsWithServices } from "~/lib/catalog.server";
import { locative } from "~/lib/catalog";
import { listProviders } from "~/lib/providers.server";
import { ProviderEmpty, ProviderList } from "~/components/ProviderList";

export async function loader({ request }: Route.LoaderArgs) {
  const sp = new URL(request.url).searchParams;
  const [sectors, cities] = await Promise.all([listSectorsWithServices(), listCities()]);
  const service = sectors.flatMap((s) => s.services).find((v) => v.slug === sp.get("hizmet")) ?? null;
  const city = cities.find((c) => c.slug === sp.get("il")) ?? null;
  const list = await listProviders({ serviceId: service?.id, cityId: city?.id, limit: 60 });
  return {
    list,
    service: service && { name: service.name, slug: service.slug },
    city: city && { name: city.name, slug: city.slug },
    sectors: sectors.map((s) => ({ name: s.name, icon: s.icon, services: s.services.map((v) => ({ name: v.name, slug: v.slug })) })),
    cities: cities.map((c) => ({ name: c.name, slug: c.slug })),
  };
}

export function meta({ loaderData: d }: Route.MetaArgs) {
  const what = [d?.city ? locative(d.city.name) : null, d?.service?.name.toLocaleLowerCase("tr-TR")].filter(Boolean).join(" ");
  const filtered = Boolean(d?.city || d?.service);
  return seo({
    title: filtered ? `${what} hizmeti veren firma ve ustalar | ${SITE.name}` : `Firmalar ve ustalar | ${SITE.name}`,
    description: `${what || "Türkiye'de"} hizmet veren onaylı firma ve ustaları gör, puanlarını ve değerlendirmelerini karşılaştır, ücretsiz teklif iste.`,
    path: "/firmalar" + (filtered ? `?${new URLSearchParams({ ...(d?.service ? { hizmet: d.service.slug } : {}), ...(d?.city ? { il: d.city.slug } : {}) })}` : ""),
    noindex: Boolean(d && filtered && d.list.length === 0),
  });
}

export default function Firmalar({ loaderData }: Route.ComponentProps) {
  const { list, service, city, sectors, cities } = loaderData;
  const submit = useSubmit();
  const params = new URLSearchParams({ ...(service ? { hizmet: service.slug } : {}), ...(city ? { il: city.slug } : {}) });
  const requestHref = `/talep-olustur${params.toString() ? `?${params}` : ""}`;
  const what = [city ? locative(city.name) : null, service?.name.toLocaleLowerCase("tr-TR")].filter(Boolean).join(" ") || "Seçtiğin alan";
  const sel = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100";
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight text-ink md:text-4xl">
        {service || city ? `${[city?.name, service?.name].filter(Boolean).join(" ")}: firma ve ustalar` : "Firmalar ve ustalar"}
      </h1>
      <p className="mt-3 max-w-3xl text-lg text-slate-600">
        birtalep'te onaylı firma ve ustaları gör, puanlarına bak. Teklif almak için işini bir kez yaz: bu işi yapanlar sana fiyat göndersin.
      </p>

      <Form method="get" onChange={(e) => submit(e.currentTarget)} className="mt-6 grid gap-3 rounded-3xl bg-white p-4 ring-1 ring-slate-200/70 sm:grid-cols-[1fr_1fr_auto]">
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-slate-700">Hizmet</span>
          <select name="hizmet" defaultValue={service?.slug ?? ""} className={sel}>
            <option value="">Tüm hizmetler</option>
            {sectors.map((s) => (
              <optgroup key={s.name} label={`${s.icon} ${s.name}`}>
                {s.services.map((v) => <option key={v.slug} value={v.slug}>{v.name}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-slate-700">İl</span>
          <select name="il" defaultValue={city?.slug ?? ""} className={sel}>
            <option value="">Tüm Türkiye</option>
            {cities.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </label>
        <button className="self-end rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700">Listele</button>
      </Form>

      <p className="mt-6 text-sm text-slate-500">{list.length > 0 ? `${list.length} onaylı firma ve usta` : ""}</p>
      <div className="mt-2">
        {list.length > 0 ? <ProviderList list={list} requestHref={requestHref} /> : <ProviderEmpty what={what} requestHref={requestHref} joinHref={`/hizmet-ver${params.toString() ? `?${params}` : ""}`} />}
      </div>
    </div>
  );
}
