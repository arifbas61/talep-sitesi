import { Link } from "react-router";
import type { Route } from "./+types/iller";
import { SITE } from "~/config";
import { seo } from "~/lib/seo";
import { listCities } from "~/lib/catalog.server";
import { Breadcrumbs } from "~/components/Breadcrumbs";

export function meta() {
  return seo({ title: `İllere göre hizmetler | ${SITE.name}`, description: "Türkiye'nin 81 ilinde hizmet veren onaylı firma ve ustalardan ücretsiz teklif al.", path: "/iller" });
}

export async function loader() {
  return { cities: await listCities() };
}

export default function Iller({ loaderData }: Route.ComponentProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "İller" }]} />
      <h1 className="mt-4 text-3xl font-bold text-slate-900">İllere göre hizmetler</h1>
      <p className="mt-2 text-slate-600">İlini seç, oradaki hizmetleri gör.</p>
      <ul className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {loaderData.cities.map((c) => (
          <li key={c.id}><Link to={`/il/${c.slug}`} className="block rounded-lg px-3 py-2 text-slate-700 hover:bg-brand-50 hover:text-brand-700">{c.name}</Link></li>
        ))}
      </ul>
    </div>
  );
}
