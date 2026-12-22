import { Link } from "react-router";
import { ago } from "~/lib/offer-format";

export type RecentRequestView = {
  id: string;
  service: string;
  serviceSlug: string;
  icon: string;
  city: string;
  citySlug: string;
  district: string | null;
  offers: number;
  status: "open" | "accepted" | "completed";
  createdAt: string;
};

const STATUS = {
  open: { t: "Teklif bekliyor", c: "bg-emerald-50 text-emerald-700" },
  accepted: { t: "Firma seçildi", c: "bg-brand-50 text-brand-700" },
  completed: { t: "İş tamamlandı", c: "bg-slate-100 text-slate-600" },
} as const;

export function RecentRequestList({ items }: { items: RecentRequestView[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((r) => (
        <li key={r.id} className="flex flex-col rounded-2xl bg-white p-4 ring-1 ring-ink/5">
          <div className="flex items-start justify-between gap-2">
            <span className="text-2xl" aria-hidden>{r.icon}</span>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS[r.status].c}`}>{STATUS[r.status].t}</span>
          </div>
          <p className="mt-2 font-bold text-ink">{r.service}</p>
          <p className="text-sm text-slate-600">{r.district ? `${r.district}, ${r.city}` : r.city}</p>
          <p className="mt-1 text-xs text-slate-500">
            <span suppressHydrationWarning>{ago(r.createdAt)}</span> · {r.offers > 0 ? `${r.offers} teklif` : "henüz teklif yok"}
          </p>
          <div className="mt-3 flex flex-wrap gap-2 pt-1 text-xs font-semibold">
            {r.status === "open" && (
              <Link to={`/firma/talepler/${r.id}`} className="rounded-full bg-accent-500 px-3 py-2 md:py-1.5 text-ink hover:brightness-95" title="Bu işi yapan usta ve firmalar için">Hizmet veriyorum: teklif ver</Link>
            )}
            <Link to={`/talep-olustur?hizmet=${r.serviceSlug}&il=${r.citySlug}`} className="rounded-full px-3 py-2 text-brand-700 md:py-1.5 ring-1 ring-brand-200 hover:bg-brand-50" title="Aynı hizmete ihtiyacın varsa">Hizmet alıyorum: talep oluştur</Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
