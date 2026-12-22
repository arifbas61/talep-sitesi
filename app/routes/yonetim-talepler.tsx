import { data, Form, Link } from "react-router";
import type { Route } from "./+types/yonetim-talepler";
import { desc, eq } from "drizzle-orm";
import { cities, requests, services, users } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import { audit, requireAdmin } from "~/lib/admin.server";
import { notifyNewRequest } from "~/lib/notify.server";
import { REQUEST_STATUS } from "~/lib/request-status";
import { privateMeta } from "~/lib/seo";
import { AdminNav } from "~/components/AdminNav";

export const meta = () => privateMeta("Talepler | Yönetim");

const TABS = [
  { v: "open", t: "Tekliflere açık" },
  { v: "pending_review", t: "Doğrulama bekleyen" },
  { v: "accepted", t: "Anlaşılan" },
  { v: "completed", t: "Tamamlanan" },
  { v: "cancelled", t: "Kapatılan" },
  { v: "rejected", t: "Yayınlanmayan" },
] as const;
type Tab = (typeof TABS)[number]["v"];

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const tab = (TABS.find((t) => t.v === new URL(request.url).searchParams.get("durum"))?.v ?? "open") as Tab;
  const rows = await getDb()
    .select({ r: requests, service: services.name, city: cities.name, user: users.name, email: users.email })
    .from(requests)
    .innerJoin(services, eq(services.id, requests.serviceId))
    .innerJoin(cities, eq(cities.id, requests.cityId))
    .innerJoin(users, eq(users.id, requests.userId))
    .where(eq(requests.status, tab))
    .orderBy(desc(requests.createdAt))
    .limit(100);
  return {
    tab,
    list: rows.map(({ r, service, city, user, email }) => ({
      id: r.id, title: r.title, description: r.description, service, city, user, email,
      offerCount: r.offerCount, status: r.status, createdAt: r.createdAt.toISOString(),
    })),
  };
}

export async function action({ request }: Route.ActionArgs) {
  const admin = await requireAdmin(request);
  const form = await request.formData();
  const id = String(form.get("id") ?? "");
  const intent = form.get("intent");
  const db = getDb();
  const r = await db.select().from(requests).where(eq(requests.id, id)).get();
  if (!r) return data({ error: "Talep bulunamadı." }, 404);
  if (intent === "yayinla" && ["pending_review", "rejected"].includes(r.status)) {
    await db.update(requests).set({ status: "open", deadlineAt: new Date(Date.now() + 14 * 86400_000) }).where(eq(requests.id, id));
    await audit(admin.id, "request.open", "request", id);
    await notifyNewRequest(new URL(request.url).origin, id);
    return { ok: true };
  }
  if (intent === "kapat" && ["open", "pending_review"].includes(r.status)) {
    const reason = String(form.get("reason") ?? "").trim().slice(0, 300);
    await db.update(requests).set({ status: "rejected" }).where(eq(requests.id, id));
    await audit(admin.id, "request.cancel", "request", id, reason ? { reason } : undefined);
    return { ok: true };
  }
  return data({ error: "Bu işlem yapılamadı." }, 400);
}

export default function YonetimTalepler({ loaderData: d }: Route.ComponentProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <AdminNav title="Talepler" />
      <nav className="mt-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link key={t.v} to={`?durum=${t.v}`} className={`rounded-full px-4 py-2 text-sm font-semibold ${d.tab === t.v ? "bg-ink text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>{t.t}</Link>
        ))}
      </nav>
      {d.list.length === 0 && <p className="mt-10 text-center text-slate-500">Bu listede talep yok.</p>}
      <div className="mt-6 space-y-3">
        {d.list.map((r) => (
          <article key={r.id} className="rounded-3xl bg-white p-5 ring-1 ring-slate-200/70">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1 basis-60">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${REQUEST_STATUS[r.status]?.cls}`}>{REQUEST_STATUS[r.status]?.label}</span>
                <h2 className="mt-2 font-bold text-ink">{r.service} · {r.city}</h2>
                <p className="mt-1 line-clamp-2 text-sm text-slate-600">{r.description}</p>
                <p className="mt-1 text-xs text-slate-500 [overflow-wrap:anywhere]">{r.user} ({r.email}) · {new Date(r.createdAt).toLocaleString("tr-TR")} · {r.offerCount} teklif</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {["pending_review", "rejected"].includes(r.status) && (
                  <Form method="post"><input type="hidden" name="id" value={r.id} /><input type="hidden" name="intent" value="yayinla" />
                    <button className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">Yayına al</button></Form>
                )}
                {["open", "pending_review"].includes(r.status) && (
                  <Form method="post" className="flex gap-2" onSubmit={(e) => { if (!confirm("Bu talep yayından kaldırılsın mı? Firmalar artık göremez.")) e.preventDefault(); }}>
                    <input type="hidden" name="id" value={r.id} /><input type="hidden" name="intent" value="kapat" />
                    <input name="reason" placeholder="Neden (isteğe bağlı)" className="w-40 min-w-0 flex-1 rounded-full border border-slate-200 px-3 py-2 text-sm" />
                    <button className="shrink-0 rounded-full px-4 py-2 text-sm font-semibold text-red-700 ring-1 ring-red-200">Yayından kaldır</button>
                  </Form>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
