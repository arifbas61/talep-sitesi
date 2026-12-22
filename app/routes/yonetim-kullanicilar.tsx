import { data, Form, Link } from "react-router";
import type { Route } from "./+types/yonetim-kullanicilar";
import { desc, eq, like, or } from "drizzle-orm";
import { users } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import { audit, requireAdmin } from "~/lib/admin.server";
import { privateMeta } from "~/lib/seo";
import { AdminNav } from "~/components/AdminNav";

export const meta = () => privateMeta("Kullanıcılar | Yönetim");

export async function loader({ request }: Route.LoaderArgs) {
  const admin = await requireAdmin(request);
  const q = (new URL(request.url).searchParams.get("q") ?? "").trim();
  const base = getDb().select().from(users).$dynamic();
  const rows = await (q ? base.where(or(like(users.email, `%${q}%`), like(users.name, `%${q}%`))) : base).orderBy(desc(users.createdAt)).limit(100);
  return {
    q,
    me: admin.id,
    list: rows.map((u) => ({
      id: u.id, name: u.name, email: u.email, role: u.role, type: u.accountType, verified: u.emailVerified,
      status: u.status, createdAt: u.createdAt.toISOString(), lastLoginAt: u.lastLoginAt?.toISOString() ?? null,
    })),
  };
}

export async function action({ request }: Route.ActionArgs) {
  const admin = await requireAdmin(request);
  const form = await request.formData();
  const id = String(form.get("id") ?? "");
  const intent = form.get("intent");
  if (id === admin.id) return data({ error: "Kendi hesabını değiştiremezsin." }, 400);
  const u = await getDb().select().from(users).where(eq(users.id, id)).get();
  if (!u || u.role === "admin") return data({ error: "Bu kullanıcı değiştirilemez." }, 400);
  if (intent === "askiya-al" && u.status === "active") {
    await getDb().update(users).set({ status: "suspended" }).where(eq(users.id, id));
    await audit(admin.id, "user.suspend", "user", id);
    return { ok: true };
  }
  if (intent === "ac" && u.status === "suspended") {
    await getDb().update(users).set({ status: "active" }).where(eq(users.id, id));
    await audit(admin.id, "user.activate", "user", id);
    return { ok: true };
  }
  return data({ error: "Bu işlem yapılamadı." }, 400);
}

export default function YonetimKullanicilar({ loaderData: d, actionData }: Route.ComponentProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <AdminNav title="Kullanıcılar" />
      <Form className="mt-4 flex gap-2">
        <input name="q" defaultValue={d.q} placeholder="Ad ya da e-posta ara" className="min-w-0 w-full max-w-sm rounded-full border border-slate-200 px-4 py-2.5" />
        <button className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white">Ara</button>
        {d.q && <Link to="?" className="self-center text-sm text-slate-500">Temizle</Link>}
      </Form>
      {actionData && "error" in actionData && <p className="mt-3 text-sm text-red-700">{actionData.error}</p>}
      <div className="mt-6 overflow-x-auto rounded-3xl bg-white ring-1 ring-slate-200/70">
        <table className="block w-full md:table text-left text-sm">
          <thead className="hidden md:table-header-group bg-cream text-slate-500">
            <tr><th className="px-4 py-3">Kullanıcı</th><th className="px-4 py-3">Tür</th><th className="px-4 py-3">Kayıt</th><th className="px-4 py-3">Son giriş</th><th className="px-4 py-3">Durum</th><th /></tr>
          </thead>
          <tbody className="block md:table-row-group divide-y divide-slate-100">
            {d.list.map((u) => (
              <tr key={u.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-4 md:table-row">
                <td className="w-full md:w-auto md:px-4 md:py-3 [overflow-wrap:anywhere]"><p className="font-semibold text-ink">{u.name}{u.role === "admin" && <span className="ml-2 rounded bg-brand-100 px-1.5 text-xs text-brand-800">yönetici</span>}</p><p className="text-slate-500">{u.email} {u.verified ? "✓" : <span className="text-red-600">(doğrulanmadı)</span>}</p></td>
                <td className="md:px-4 md:py-3">{u.type === "company" ? "Firma" : "Müşteri"}</td>
                <td className="md:px-4 md:py-3 text-slate-500">{new Date(u.createdAt).toLocaleDateString("tr-TR")}</td>
                <td className="md:px-4 md:py-3 text-slate-500">{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString("tr-TR") : "-"}</td>
                <td className="md:px-4 md:py-3">{u.status === "active" ? <span className="text-emerald-700">Aktif</span> : <span className="text-red-700">Askıda</span>}</td>
                <td className="ml-auto md:px-4 md:py-3 md:text-right">
                  {u.role !== "admin" && u.id !== d.me && (
                    <Form method="post" onSubmit={(e) => { if (u.status === "active" && !confirm(`${u.name} askıya alınsın mı? Giriş yapamaz.`)) e.preventDefault(); }}>
                      <input type="hidden" name="id" value={u.id} />
                      <input type="hidden" name="intent" value={u.status === "active" ? "askiya-al" : "ac"} />
                      <button className={`rounded-full px-3 py-2 text-xs md:py-1.5 font-semibold ring-1 ${u.status === "active" ? "text-red-700 ring-red-200" : "text-emerald-700 ring-emerald-200"}`}>{u.status === "active" ? "Askıya al" : "Hesabı aç"}</button>
                    </Form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
