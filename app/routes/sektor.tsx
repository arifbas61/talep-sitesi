import { Link } from "react-router";
import type { Route } from "./+types/sektor";
import { SITE } from "~/config";
import { seo } from "~/lib/seo";
import { getSectorBySlug } from "~/lib/catalog.server";
import { Breadcrumbs } from "~/components/Breadcrumbs";

export function meta({ loaderData: data }: Route.MetaArgs) {
  if (!data) return seo({ title: `Sektör bulunamadı | ${SITE.name}`, noindex: true });
  return seo({
    title: `${data.sector.name} hizmetleri ve teklifleri | ${SITE.name}`,
    description: `${data.sector.name} alanında ${data.sector.services.length} hizmet için ücretsiz talep oluştur, firmalardan teklif al.`,
    path: `/sektor/${data.sector.slug}`,
  });
}

export async function loader({ params }: Route.LoaderArgs) {
  const sector = await getSectorBySlug(params.slug);
  if (!sector) throw new Response("Bulunamadı", { status: 404 });
  return { sector };
}

export default function Sektor({ loaderData }: Route.ComponentProps) {
  const { sector } = loaderData;
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "Hizmetler", to: "/hizmetler" }, { label: sector.name }]} />
      <div className="mt-6 flex items-center gap-4">
        <span className="grid h-16 w-16 place-items-center rounded-2xl bg-brand-50 text-4xl">{sector.icon}</span>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{sector.name}</h1>
          {sector.description && <p className="mt-1 text-slate-600">{sector.description}</p>}
        </div>
      </div>
      <h2 className="mt-10 text-lg font-semibold text-slate-900">Hangi iş?</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sector.services.map((s) => (
          <Link key={s.id} to={`/hizmet/${s.slug}`} className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-4 transition hover:border-brand-500 hover:shadow-sm">
            <span className="font-medium text-slate-800 group-hover:text-brand-700">{s.name}</span>
            <span className="text-sm font-semibold text-brand-600 opacity-0 transition group-hover:opacity-100">Teklif al →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
