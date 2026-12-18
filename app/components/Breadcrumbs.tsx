import { Link } from "react-router";
import { breadcrumbLd } from "~/lib/seo";

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Konum" className="text-sm text-slate-500">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li><Link to="/" className="hover:text-slate-800">Ana sayfa</Link></li>
        {items.map((it) => (
          <li key={it.label} className="flex items-center gap-1.5">
            <span aria-hidden>/</span>
            {it.to ? <Link to={it.to} className="hover:text-slate-800">{it.label}</Link> : <span className="text-slate-800">{it.label}</span>}
          </li>
        ))}
      </ol>
      {/* Google'ın arama sonuçlarında gösterdiği "konum" yolu */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd(items)).replace(/</g, "\\u003c") }} />
    </nav>
  );
}
