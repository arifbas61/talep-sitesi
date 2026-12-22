import { Link } from "react-router";
import type { Route } from "./+types/hizmetler";
import { SITE } from "~/config";
import { seo } from "~/lib/seo";
import { listSectorsWithServices } from "~/lib/catalog.server";
import { normalizeTr } from "~/lib/catalog";
import { ServiceSearch } from "~/components/ServiceSearch";
import { Breadcrumbs } from "~/components/Breadcrumbs";

export function meta({}: Route.MetaArgs) {
  return seo({
    title: `Tüm hizmetler ve sektörler | ${SITE.name}`,
    description: "Tüm sektörler ve hizmet alanları. İhtiyacın olan hizmeti seç, ücretsiz talep oluştur, firmalardan teklif al.",
    path: "/hizmetler",
  });
}

export async function loader({ request }: Route.LoaderArgs) {
  const q = (new URL(request.url).searchParams.get("q") ?? "").trim();
  const sectors = await listSectorsWithServices();
  if (!q) return { q, sectors, total: sectors.reduce((a, s) => a + s.services.length, 0) };
  const nq = normalizeTr(q);
  const filtered = sectors
    .map((s) => ({
      ...s,
      services: normalizeTr(s.name).includes(nq) ? s.services : s.services.filter((v) => normalizeTr(v.name).includes(nq)),
    }))
    .filter((s) => s.services.length > 0);
  return { q, sectors: filtered, total: filtered.reduce((a, s) => a + s.services.length, 0) };
}

export default function Hizmetler({ loaderData }: Route.ComponentProps) {
  const { q, sectors, total } = loaderData;
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "Hizmetler" }]} />
      <h1 className="mt-4 text-3xl font-bold text-slate-900">{q ? `“${q}” için sonuçlar` : "Tüm hizmetler"}</h1>
      <p className="mt-2 text-slate-600">{total} hizmet alanı. Bir hizmet seç, teklifler gelsin.</p>
      <div className="mt-6"><ServiceSearch defaultValue={q} size="md" /></div>

      {sectors.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-slate-300 p-10 text-center">
          <p className="font-semibold text-slate-900">Bunu bulamadık</p>
          <p className="mt-2 text-slate-600">Başka bir kelime dene ya da tüm hizmetlere göz at.</p>
          <Link to="/hizmetler" className="mt-4 inline-block font-semibold text-brand-600">Tüm hizmetleri göster</Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {sectors.map((s) => (
            <section key={s.id}>
              <Link to={`/sektor/${s.slug}`} className="flex items-center gap-2 text-lg font-semibold text-slate-900 hover:text-brand-700">
                <span className="text-xl">{s.icon}</span>{s.name}
              </Link>
              <ul className="mt-3 border-l md:space-y-1.5 border-slate-200 pl-4">
                {s.services.map((v) => (
                  <li key={v.id}><Link to={`/hizmet/${v.slug}`} className="block py-1.5 text-slate-600 hover:text-brand-700 md:inline md:py-0">{v.name}</Link></li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
