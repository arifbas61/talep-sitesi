import { Link } from "react-router";

type Props = { sector: { name: string; slug: string; icon: string; description: string | null; services: { name: string; slug: string }[] } };

export function SectorCard({ sector }: Props) {
  return (
    <div className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand-500 hover:shadow-md">
      <Link to={`/sektor/${sector.slug}`} className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-2xl">{sector.icon}</span>
        <span className="font-semibold text-slate-900 group-hover:text-brand-700">{sector.name}</span>
      </Link>
      {sector.description && <p className="mt-3 text-sm text-slate-500">{sector.description}</p>}
      <ul className="mt-4 flex flex-wrap gap-2">
        {sector.services.slice(0, 4).map((s) => (
          <li key={s.slug}>
            <Link to={`/hizmet/${s.slug}`} className="inline-block rounded-full bg-slate-100 px-3 py-2 text-xs md:py-1 font-medium text-slate-700 hover:bg-brand-100 hover:text-brand-700">{s.name}</Link>
          </li>
        ))}
        {sector.services.length > 4 && (
          <li><Link to={`/sektor/${sector.slug}`} className="inline-block px-2 py-2 text-xs md:py-1 font-semibold text-brand-600">+{sector.services.length - 4} hizmet</Link></li>
        )}
      </ul>
    </div>
  );
}
