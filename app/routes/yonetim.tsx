import { Link } from "react-router";
import type { Route } from "./+types/yonetim";
import { desc, eq, gte, sql } from "drizzle-orm";
import { SITE } from "~/config";
import { auditLogs, companies, offers, reports, requests, reviews, users } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import { requireAdmin } from "~/lib/admin.server";
import { privateMeta } from "~/lib/seo";
import { AdminNav } from "~/components/AdminNav";

export const meta = () => privateMeta("Yönetim paneli");

const count = (n: unknown) => Number(n ?? 0);

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const db = getDb();
  const weekAgo = new Date(Date.now() - 7 * 86400_000);
  const [u, uWeek, cByStatus, rByStatus, rWeek, o, oWeek, rv, rep, logs] = await Promise.all([
    db.select({ n: sql<number>`count(*)` }).from(users).get(),
    db.select({ n: sql<number>`count(*)` }).from(users).where(gte(users.createdAt, weekAgo)).get(),
    db.select({ s: companies.status, n: sql<number>`count(*)` }).from(companies).groupBy(companies.status),
    db.select({ s: requests.status, n: sql<number>`count(*)` }).from(requests).groupBy(requests.status),
    db.select({ n: sql<number>`count(*)` }).from(requests).where(gte(requests.createdAt, weekAgo)).get(),
    db.select({ n: sql<number>`count(*)` }).from(offers).get(),
    db.select({ n: sql<number>`count(*)` }).from(offers).where(gte(offers.createdAt, weekAgo)).get(),
    db.select({ n: sql<number>`count(*)`, avg: sql<number>`coalesce(avg(${reviews.rating}), 0)` }).from(reviews).get(),
    db.select({ n: sql<number>`count(*)` }).from(reports).where(eq(reports.status, "open")).get(),
    db.select({ l: auditLogs, who: users.name }).from(auditLogs).leftJoin(users, eq(users.id, auditLogs.actorUserId)).orderBy(desc(auditLogs.createdAt)).limit(15),
  ]);
  const cs = Object.fromEntries(cByStatus.map((x) => [x.s, count(x.n)]));
  const rs = Object.fromEntries(rByStatus.map((x) => [x.s, count(x.n)]));
  return {
    users: { total: count(u?.n), week: count(uWeek?.n) },
    companies: { pending: cs.pending ?? 0, approved: cs.approved ?? 0, draft: cs.draft ?? 0 },
    requests: { total: Object.values(rs).reduce((a, b) => a + b, 0), week: count(rWeek?.n), open: rs.open ?? 0, pending: rs.pending_review ?? 0, accepted: (rs.accepted ?? 0) + (rs.completed ?? 0) },
    offers: { total: count(o?.n), week: count(oWeek?.n) },
    reviews: { total: count(rv?.n), avg: Number(rv?.avg ?? 0) },
    openReports: count(rep?.n),
    logs: logs.map(({ l, who }) => ({ id: l.id, action: l.action, target: `${l.targetType}:${l.targetId.slice(0, 8)}`, who: who ?? "-", at: l.createdAt.toISOString() })),
  };
}

const ACTIONS: Record<string, string> = {
  "company.approve": "Firma onaylandı",
  "company.reject": "Firma reddedildi",
  "request.open": "Talep yayına alındı",
  "request.cancel": "Talep kapatıldı",
  "user.suspend": "Kullanıcı askıya alındı",
  "user.activate": "Kullanıcı açıldı",
  "review.hide": "Yorum gizlendi",
  "review.publish": "Yorum yayına alındı",
};

export default function Yonetim({ loaderData: d }: Route.ComponentProps) {
  const cards: [string, string | number, string, string?][] = [
    ["Kullanıcı", d.users.total, `Son 7 günde +${d.users.week}`, "/yonetim/kullanicilar"],
    ["Onay bekleyen firma", d.companies.pending, `${d.companies.approved} onaylı · ${d.companies.draft} taslak`, "/yonetim/firmalar"],
    ["Talep", d.requests.total, `Son 7 günde +${d.requests.week} · ${d.requests.open} açık`, "/yonetim/talepler"],
    ["Teklif", d.offers.total, `Son 7 günde +${d.offers.week}`],
    ["Anlaşılan iş", d.requests.accepted, `${d.requests.pending} talep e-posta doğrulaması bekliyor`, "/yonetim/talepler?durum=accepted"],
    ["Değerlendirme", d.reviews.total, d.reviews.total ? `Ortalama ★ ${d.reviews.avg.toFixed(1)}` : "Henüz yok", "/yonetim/yorumlar"],
  ];
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <AdminNav title={`${SITE.name} özet`} />
      {d.companies.pending > 0 && (
        <Link to="/yonetim/firmalar" className="mt-6 block rounded-2xl bg-accent-500/20 p-4 font-semibold text-ink ring-1 ring-accent-500/50">
          ⏳ {d.companies.pending} firma onayını bekliyor →
        </Link>
      )}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([t, v, sub, to]) => {
          const body = (
            <>
              <p className="text-sm text-slate-500">{t}</p>
              <p className="mt-1 text-4xl font-extrabold text-ink">{v}</p>
              <p className="mt-2 text-sm text-slate-500">{sub}</p>
            </>
          );
          return to ? (
            <Link key={t} to={to} className="rounded-3xl bg-white p-6 ring-1 ring-slate-200/70 hover:ring-brand-300">{body}</Link>
          ) : (
            <div key={t} className="rounded-3xl bg-white p-6 ring-1 ring-slate-200/70">{body}</div>
          );
        })}
      </div>
      <section className="mt-8 rounded-3xl bg-white p-6 ring-1 ring-slate-200/70">
        <h2 className="text-lg font-bold text-ink">Son yönetici işlemleri</h2>
        {d.logs.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">Henüz işlem yok.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100 text-sm">
            {d.logs.map((l) => (
              <li key={l.id} className="flex flex-wrap justify-between gap-2 py-2.5">
                <span><b className="text-ink">{ACTIONS[l.action] ?? l.action}</b> <span className="text-slate-400">{l.target}</span></span>
                <span className="text-slate-500">{l.who} · {new Date(l.at).toLocaleString("tr-TR")}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
