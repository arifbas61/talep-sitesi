import { Link } from "react-router";
import type { Route } from "./+types/taleplerim";
import { desc, eq } from "drizzle-orm";
import { SITE } from "~/config";
import { cities, requests, services } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import { requireUser } from "~/lib/auth.server";
import { REQUEST_STATUS } from "~/lib/request-status";

export function meta() {
  return [{ title: `Taleplerim | ${SITE.name}` }, { name: "robots", content: "noindex" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireUser(request);
  const rows = await getDb()
    .select({ id: requests.id, title: requests.title, status: requests.status, offerCount: requests.offerCount, createdAt: requests.createdAt, deadlineAt: requests.deadlineAt, service: services.name, city: cities.name })
    .from(requests)
    .innerJoin(services, eq(services.id, requests.serviceId))
    .innerJoin(cities, eq(cities.id, requests.cityId))
    .where(eq(requests.userId, user.id))
    .orderBy(desc(requests.createdAt));
  return { rows: rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString(), deadlineAt: r.deadlineAt.toISOString() })) };
}

export default function Taleplerim({ loaderData }: Route.ComponentProps) {
  const { rows } = loaderData;
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link to="/hesabim" className="text-sm text-slate-500 hover:text-brand-700">← Hesabım</Link>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink">Taleplerim</h1>
        </div>
        <Link to="/talep-olustur" className="rounded-full bg-accent-500 px-6 py-3 font-semibold text-ink hover:brightness-95">+ Yeni talep</Link>
      </div>
      {rows.length === 0 ? (
        <div className="mt-8 rounded-3xl bg-white p-10 text-center ring-1 ring-slate-200/70">
          <p className="text-lg font-semibold text-ink">Henüz bir talebin yok.</p>
          <p className="mt-2 text-slate-500">Talep oluştur, bölgendeki onaylı firma ve ustalar sana teklif göndersin.</p>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {rows.map((r) => {
            const st = REQUEST_STATUS[r.status];
            return (
              <li key={r.id}>
                <Link to={`/taleplerim/${r.id}`} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5 ring-1 ring-slate-200/70 transition hover:ring-brand-300">
                  <div>
                    <p className="font-bold text-ink">{r.title}</p>
                    <p className="mt-1 text-sm text-slate-500">{new Date(r.createdAt).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })} · {r.offerCount} teklif</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${st.cls}`}>{st.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
