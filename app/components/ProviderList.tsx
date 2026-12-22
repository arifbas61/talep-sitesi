import { Link } from "react-router";
import { providerBadge } from "~/lib/catalog";

export type ProviderCard = {
  slug: string;
  title: string;
  kind: string;
  logo: string | null;
  city: string | null;
  ratingAvg: number;
  ratingCount: number;
  about: string | null;
  services: string[];
};

export function ProviderList({ list, requestHref, narrow }: { list: ProviderCard[]; requestHref: string; narrow?: boolean }) {
  return (
    <ul className={`grid gap-4 sm:grid-cols-2 ${narrow ? "" : "lg:grid-cols-3"}`}>
      {list.map((p) => (
        <li key={p.slug} className="flex flex-col rounded-3xl bg-white p-5 ring-1 ring-slate-200/70">
          <div className="flex items-center gap-3">
            {p.logo ? (
              <img src={p.logo} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover ring-1 ring-slate-200" />
            ) : (
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-100 text-lg font-bold text-brand-700">{p.title.charAt(0)}</span>
            )}
            <div className="min-w-0">
              <Link to={`/firma/${p.slug}`} className="line-clamp-2 font-bold text-ink hover:underline">{p.title}</Link>
              <p className="text-xs text-slate-500">
                <span className="font-semibold text-emerald-700">✓ {providerBadge(p.kind)}</span>
                {p.city && <> · 📍 {p.city}</>}
              </p>
            </div>
          </div>
          <p className="mt-3 text-sm font-semibold text-ink">
            {p.ratingCount > 0 ? <>★ {p.ratingAvg.toFixed(1)} <span className="font-normal text-slate-500">({p.ratingCount} değerlendirme)</span></> : <span className="font-normal text-slate-500">Henüz değerlendirme yok</span>}
          </p>
          {p.about && <p className="mt-2 line-clamp-2 text-sm text-slate-600">{p.about}</p>}
          {p.services.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {p.services.map((s) => <span key={s} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">{s}</span>)}
            </div>
          )}
          <div className="mt-auto flex flex-wrap gap-2 pt-4 text-sm">
            <Link to={`/firma/${p.slug}`} className="rounded-full px-3 py-2 font-semibold md:py-1.5 text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50">Profili gör</Link>
            <Link to={`${requestHref}${requestHref.includes("?") ? "&" : "?"}firma=${p.slug}`} className="rounded-full bg-accent-500 px-3 py-2 font-semibold md:py-1.5 text-ink hover:brightness-95">Bu firmadan teklif al</Link>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Liste boşken: müşteriye talep açmayı, hizmet verene katılmayı öner. */
export function ProviderEmpty({ what, requestHref, joinHref }: { what: string; requestHref: string; joinHref: string }) {
  return (
    <div className="rounded-3xl bg-white p-6 ring-1 ring-slate-200/70">
      <p className="font-bold text-ink">{what} için onaylı firma ve ustalar yeni yeni katılıyor.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-accent-500/15 p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-ink/70">Hizmet alacaksan</p>
          <p className="mt-1 text-sm text-slate-700">Talebini şimdi oluştur. Bölgene katılan firma ve ustalar görüp teklif göndersin, ekibimiz de senin için bu işi yapanlara ulaşsın.</p>
          <Link to={requestHref} className="mt-3 inline-block rounded-full bg-accent-500 px-4 py-2 text-sm font-semibold text-ink hover:brightness-95">Talep oluştur</Link>
        </div>
        <div className="rounded-2xl bg-brand-50 p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-brand-700">Bu hizmeti veriyorsan</p>
          <p className="mt-1 text-sm text-slate-700">Usta ya da firma olarak ücretsiz katıl, bu alandaki taleplere ilk sen teklif ver.</p>
          <Link to={joinHref} className="mt-3 inline-block rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">Hizmet veren olarak katıl</Link>
        </div>
      </div>
    </div>
  );
}

/** Hizmet ve il sayfalarında kısa liste: en fazla 6 kart, altında tüm liste bağlantısı. */
export function ProvidersSection({ title, list, total, what, params }: { title: string; list: ProviderCard[]; total: number; what: string; params: string }) {
  const q = params ? `?${params}` : "";
  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
        {total > list.length && <Link to={`/firmalar${q}`} className="text-sm font-semibold text-brand-700 hover:underline">Tümünü gör ({total}) →</Link>}
      </div>
      <div className="mt-4">
        {list.length > 0 ? <ProviderList list={list} requestHref={`/talep-olustur${q}`} narrow /> : <ProviderEmpty what={what} requestHref={`/talep-olustur${q}`} joinHref={`/hizmet-ver${q}`} />}
      </div>
    </section>
  );
}
