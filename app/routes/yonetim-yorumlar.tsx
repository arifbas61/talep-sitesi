import { data, Form, Link } from "react-router";
import type { Route } from "./+types/yonetim-yorumlar";
import { desc, eq } from "drizzle-orm";
import { companies, reviews, users } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import { audit, requireAdmin } from "~/lib/admin.server";
import { recomputeRating } from "~/lib/reviews.server";
import { privateMeta } from "~/lib/seo";
import { AdminNav } from "~/components/AdminNav";

export const meta = () => privateMeta("Değerlendirmeler | Yönetim");

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const rows = await getDb()
    .select({ rv: reviews, user: users.name, company: companies.title, slug: companies.slug })
    .from(reviews)
    .innerJoin(users, eq(users.id, reviews.userId))
    .innerJoin(companies, eq(companies.id, reviews.companyId))
    .orderBy(desc(reviews.createdAt))
    .limit(100);
  return {
    list: rows.map(({ rv, user, company, slug }) => ({ id: rv.id, rating: rv.rating, comment: rv.comment, reply: rv.reply, status: rv.status, user, company, slug, createdAt: rv.createdAt.toISOString() })),
  };
}

export async function action({ request }: Route.ActionArgs) {
  const admin = await requireAdmin(request);
  const form = await request.formData();
  const id = String(form.get("id") ?? "");
  const rv = await getDb().select().from(reviews).where(eq(reviews.id, id)).get();
  if (!rv) return data({ error: "Bulunamadı." }, 404);
  const next = rv.status === "published" ? "hidden" : "published";
  await getDb().update(reviews).set({ status: next }).where(eq(reviews.id, id));
  await recomputeRating(rv.companyId);
  await audit(admin.id, next === "hidden" ? "review.hide" : "review.publish", "review", id);
  return { ok: true };
}

export default function YonetimYorumlar({ loaderData: d }: Route.ComponentProps) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <AdminNav title="Değerlendirmeler" />
      <p className="mt-4 text-sm text-slate-500">Hakaret, kişisel bilgi ya da reklam içeren yorumları gizleyebilirsin. Gizlenen yorum firmanın puanına sayılmaz.</p>
      {d.list.length === 0 && <p className="mt-10 text-center text-slate-500">Henüz değerlendirme yok.</p>}
      <div className="mt-6 space-y-3">
        {d.list.map((r) => (
          <article key={r.id} className={`rounded-3xl bg-white p-5 ring-1 ring-slate-200/70 ${r.status === "hidden" ? "opacity-60" : ""}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm text-slate-500"><b className="text-ink">{r.user}</b> → <Link to={`/firma/${r.slug}`} className="font-semibold text-brand-700 hover:underline">{r.company}</Link> · {new Date(r.createdAt).toLocaleDateString("tr-TR")}</p>
                <p className="mt-1 text-accent-500">{"★".repeat(r.rating)}<span className="text-slate-200">{"★".repeat(5 - r.rating)}</span></p>
                {r.comment && <p className="mt-1 whitespace-pre-line text-sm text-slate-700">{r.comment}</p>}
                {r.reply && <p className="mt-2 text-sm text-slate-500">Firma yanıtı: {r.reply}</p>}
              </div>
              <Form method="post">
                <input type="hidden" name="id" value={r.id} />
                <button className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 ${r.status === "published" ? "text-red-700 ring-red-200" : "text-emerald-700 ring-emerald-200"}`}>{r.status === "published" ? "Gizle" : "Yayına al"}</button>
              </Form>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
