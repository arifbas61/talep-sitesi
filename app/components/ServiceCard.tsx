import { Link } from "react-router";

export function ServiceCard({ name, slug, icon, sectorName, href }: { name: string; slug: string; icon: string; sectorName: string; href?: string }) {
  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand-500 hover:shadow-md">
      <Link to={href ?? `/hizmet/${slug}`} className="mb-4 flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-2xl">{icon}</span>
        <span>
          <span className="block font-semibold text-slate-900 hover:text-brand-700">{name}</span>
          <span className="text-xs text-slate-500">{sectorName}</span>
        </span>
      </Link>
      <Link to={`/talep-olustur?hizmet=${slug}`} className="mt-auto rounded-lg bg-brand-50 py-2 text-center text-sm font-semibold text-brand-700 hover:bg-brand-600 hover:text-white">Talep oluştur</Link>
    </div>
  );
}
