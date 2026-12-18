import { data, Link } from "react-router";
import type { Route } from "./+types/firma-detay";
import { SITE } from "~/config";
import { abs, seo } from "~/lib/seo";
import { getPublicCompany } from "~/lib/company.server";
import { fileUrl } from "~/lib/files.server";

export async function loader({ params }: Route.LoaderArgs) {
  const res = await getPublicCompany(params.slug);
  if (!res) throw data(null, 404);
  const { company: c, city, services, regions } = res;
  return {
    c: {
      title: c.title,
      about: c.about,
      website: c.website,
      foundedYear: c.foundedYear,
      ratingAvg: c.ratingAvg,
      ratingCount: c.ratingCount,
      logoUrl: fileUrl(c.logoKey),
      memberSince: c.createdAt.getFullYear(),
    },
    city,
    services,
    regions,
  };
}

export function meta({ loaderData, params }: Route.MetaArgs) {
  if (!loaderData) return seo({ title: `Firma bulunamadı | ${SITE.name}`, noindex: true });
  const { c, city, services } = loaderData;
  const path = `/firma/${params.slug}`;
  const description = c.about ?? `${c.title}, ${SITE.name} üzerinde belgeli hizmet veren firma.`;
  const ld: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: c.title,
    url: abs(path),
    description,
    ...(c.logoUrl ? { image: abs(c.logoUrl) } : {}),
    ...(city ? { address: { "@type": "PostalAddress", addressLocality: city, addressCountry: "TR" } } : {}),
    ...(c.foundedYear ? { foundingDate: String(c.foundedYear) } : {}),
    ...(c.website ? { sameAs: [c.website] } : {}),
    knowsAbout: services.map((s: { name: string }) => s.name),
    // Puan yalnızca gerçek değerlendirme varsa eklenir.
    ...(c.ratingCount > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: c.ratingAvg.toFixed(1), reviewCount: c.ratingCount, bestRating: "5", worstRating: "1" } } : {}),
  };
  return seo({ title: `${c.title}${city ? ` - ${city}` : ""} | ${SITE.name}`, description, path, type: "profile", jsonLd: ld });
}

export default function FirmaDetay({ loaderData }: Route.ComponentProps) {
  const { c, city, services, regions } = loaderData;
  const allTurkey = regions.length >= 81;
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 md:py-14">
      <div className="flex flex-wrap items-center gap-5 rounded-3xl bg-white p-6 ring-1 ring-slate-200/70 md:p-8">
        {c.logoUrl ? (
          <img src={c.logoUrl} alt="" className="h-20 w-20 rounded-2xl object-cover ring-1 ring-slate-200" />
        ) : (
          <div className="grid h-20 w-20 place-items-center rounded-2xl bg-brand-600 text-3xl font-extrabold text-white">{c.title.charAt(0)}</div>
        )}
        <div className="flex-1">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink md:text-3xl">{c.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full bg-emerald-100 px-3 py-1 font-semibold text-emerald-800">✓ Belgeli firma</span>
            {city && <span className="text-slate-600">📍 {city}</span>}
            <span className="text-slate-500">· {c.memberSince} yılından beri üye</span>
            {c.ratingCount > 0 && <span className="font-semibold text-ink">★ {c.ratingAvg.toFixed(1)} ({c.ratingCount} değerlendirme)</span>}
          </div>
        </div>
        <Link to="/talep-olustur" className="rounded-full bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700">Teklif iste</Link>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <div className="space-y-6 md:col-span-2">
          {c.about && (
            <section className="rounded-3xl bg-white p-6 ring-1 ring-slate-200/70 md:p-7">
              <h2 className="text-lg font-bold text-ink">Hakkında</h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-600">{c.about}</p>
            </section>
          )}
          <section className="rounded-3xl bg-white p-6 ring-1 ring-slate-200/70 md:p-7">
            <h2 className="text-lg font-bold text-ink">Hizmetler</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {services.map((s) => (
                <Link key={s.slug} to={`/hizmet/${s.slug}`} className="rounded-full bg-brand-50 px-3 py-1.5 text-sm font-medium text-brand-800 hover:bg-brand-100">{s.name}</Link>
              ))}
            </div>
          </section>
          <section className="rounded-3xl bg-white p-6 ring-1 ring-slate-200/70 md:p-7">
            <h2 className="text-lg font-bold text-ink">Değerlendirmeler</h2>
            <p className="mt-3 text-sm text-slate-500">Henüz değerlendirme yok. Değerlendirmeler yalnızca bu firmayla iş yapmış kişilerden gelir.</p>
          </section>
        </div>
        <aside className="space-y-6">
          <section className="rounded-3xl bg-white p-6 ring-1 ring-slate-200/70">
            <h2 className="font-bold text-ink">Hizmet bölgesi</h2>
            <p className="mt-3 text-sm text-slate-600">{allTurkey ? "Tüm Türkiye" : regions.map((r) => r.name).join(", ")}</p>
          </section>
          {(c.foundedYear || c.website) && (
            <section className="rounded-3xl bg-white p-6 text-sm ring-1 ring-slate-200/70">
              {c.foundedYear && <p className="text-slate-600">Kuruluş: <b className="text-ink">{c.foundedYear}</b></p>}
              {c.website && (
                <a href={c.website} target="_blank" rel="nofollow noopener noreferrer" className="mt-2 block font-semibold text-brand-700 hover:underline">Web sitesi ↗</a>
              )}
            </section>
          )}
          <p className="px-2 text-xs text-slate-400">İletişim bilgileri, teklif kabul edildikten sonra paylaşılır.</p>
        </aside>
      </div>
    </div>
  );
}
