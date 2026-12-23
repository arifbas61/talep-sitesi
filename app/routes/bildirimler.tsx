import { Form, Link, redirect } from "react-router";
import type { Route } from "./+types/bildirimler";
import { and, desc, eq, isNull } from "drizzle-orm";
import { SITE } from "~/config";
import { UygulamaKarti } from "~/components/Uygulama";
import { notifications } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import { requireUser } from "~/lib/auth.server";
import type { NoticePayload } from "~/lib/notify.server";
import { ago } from "~/lib/offer-format";

export function meta() {
  return [{ title: `Bildirimler | ${SITE.name}` }, { name: "robots", content: "noindex" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireUser(request);
  const rows = await getDb().select().from(notifications).where(eq(notifications.userId, user.id)).orderBy(desc(notifications.createdAt)).limit(100);
  return { rows: rows.map((n) => ({ id: n.id, unread: !n.readAt, at: n.createdAt.toISOString(), ...(JSON.parse(n.payloadJson) as NoticePayload) })) };
}

export async function action({ request }: Route.ActionArgs) {
  const user = await requireUser(request);
  const form = await request.formData();
  const db = getDb();
  if (form.get("intent") === "hepsi") {
    await db.update(notifications).set({ readAt: new Date() }).where(and(eq(notifications.userId, user.id), isNull(notifications.readAt)));
    return redirect("/bildirimler");
  }
  // Tek bildirimi okundu yapıp hedefine git.
  const id = String(form.get("id") ?? "");
  const n = await db.select().from(notifications).where(and(eq(notifications.id, id), eq(notifications.userId, user.id))).get();
  if (!n) return redirect("/bildirimler");
  await db.update(notifications).set({ readAt: new Date() }).where(eq(notifications.id, id));
  const url = (JSON.parse(n.payloadJson) as NoticePayload).url;
  return redirect(url.startsWith("/") && !url.startsWith("//") ? url : "/bildirimler");
}

export default function Bildirimler({ loaderData }: Route.ComponentProps) {
  const { rows } = loaderData;
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <div>
          <Link to="/hesabim" className="text-sm text-slate-500 hover:text-brand-700">← Hesabım</Link>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink">Bildirimler</h1>
        </div>
        {rows.some((r) => r.unread) && (
          <Form method="post"><input type="hidden" name="intent" value="hepsi" /><button className="py-2 text-sm font-semibold text-brand-700 hover:underline">Hepsini okundu yap</button></Form>
        )}
      </div>
      <UygulamaKarti girisli className="mt-6" />
      {rows.length === 0 ? (
        <p className="mt-8 rounded-3xl bg-white p-10 text-center text-slate-500 ring-1 ring-slate-200/70">Henüz bildirimin yok.</p>
      ) : (
        <ul className="mt-6 divide-y divide-slate-100 overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200/70">
          {rows.map((n) => (
            <li key={n.id}>
              <Form method="post">
                <input type="hidden" name="id" value={n.id} />
                <button className={`flex w-full items-start gap-3 px-5 py-4 text-left hover:bg-slate-50 ${n.unread ? "bg-brand-50/50" : ""}`}>
                  <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${n.unread ? "bg-brand-600" : "bg-transparent"}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-ink">{n.title}</span>
                    <span className="mt-0.5 block text-sm text-slate-600">{n.text}</span>
                  </span>
                  <span className="shrink-0 text-xs text-slate-400">{ago(n.at)}</span>
                </button>
              </Form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
