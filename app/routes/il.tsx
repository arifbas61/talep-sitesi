import { Link } from "react-router";
import type { Route } from "./+types/il";
import { SITE } from "~/config";
import { seo } from "~/lib/seo";
import { getCityBySlug, listSectorsWithServices } from "~/lib/catalog.server";
import { locative } from "~/lib/catalog";
import { Breadcrumbs } from "~/components/Breadcrumbs";

export function meta({ loaderData: d }: Route.MetaArgs) {
  if (!d) return seo({ title: `İl bulunamadı | ${SITE.name}`, noindex: true });
  return seo({
    title: `${d.city.name} hizmetleri, ustalar ve firmalar | ${SITE.name}`,
    description: `${locative(d.city.name)} ihtiyacın olan hizmeti seç, bölgedeki onaylı firma ve ustalardan ücretsiz teklif al.`,
    path: `/il/${d.city.slug}`,
  });
}

export async function loader({ params }: Route.LoaderArgs) {
  const city = await getCityBySlug(params.il);
  if (!city) throw new Response("Bulunamadı", { status: 404 });
  return { city, sectors: await listSectorsWithServices() };
}

export default function Il({ loaderData }: Route.ComponentProps) {
  const { city, sectors } = loaderData;
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "İller", to: "/iller" }, { label: city.name }]} />
      <h1 className="mt-4 text-3xl font-bold text-slate-900">{locative(city.name)} ne yaptırmak istiyorsun?</h1>
      <p className="mt-2 text-slate-600">Hizmeti seç, {city.name} ilinde çalışan firmalardan teklif al.</p>
      <div className="mt-10 grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
        {sectors.map((s) => (
          <section key={s.id}>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900"><span>{s.icon}</span>{s.name}</h2>
            <ul className="mt-3 border-l md:space-y-1.5 border-slate-200 pl-4">
              {s.services.map((v) => (
                <li key={v.id}><Link to={`/il/${city.slug}/${v.slug}`} className="block py-1.5 text-slate-600 hover:text-brand-700 md:inline md:py-0">{city.name} {v.name}</Link></li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
