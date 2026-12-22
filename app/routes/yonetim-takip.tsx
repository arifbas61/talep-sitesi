import { data, Form, Link } from "react-router";
import type { Route } from "./+types/yonetim-takip";
import { eq } from "drizzle-orm";
import { requests } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import { requireAdmin } from "~/lib/admin.server";
import { staleRequests } from "~/lib/followup.server";
import { privateMeta } from "~/lib/seo";
import { AdminNav } from "~/components/AdminNav";

export const meta = () => privateMeta("Teklif bekleyen talepler | Yönetim");

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const all = await staleRequests({ includeDone: true });
  return {
    open: all.filter((r) => !r.doneAt).map((r) => ({ ...r, createdAt: r.createdAt.toISOString(), doneAt: null })),
    done: all.filter((r) => r.doneAt).map((r) => ({ ...r, createdAt: r.createdAt.toISOString(), doneAt: r.doneAt!.toISOString() })),
  };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const id = String(form.get("id") ?? "");
  const note = String(form.get("note") ?? "").trim().slice(0, 500);
  const intent = form.get("intent");
  if (!id) return data({ error: "Talep bulunamadı." }, 400);
  await getDb()
    .update(requests)
    .set({ followupNote: note || null, ...(intent === "bitti" ? { followupDoneAt: new Date() } : intent === "geri" ? { followupDoneAt: null } : {}) })
    .where(eq(requests.id, id));
  return { ok: true };
}

function hours(iso: string) {
  const h = Math.floor((Date.now() - new Date(iso).getTime()) / 3600000);
  return h < 48 ? `${h} saat` : `${Math.floor(h / 24)} gün`;
}

type Row = Omit<Route.ComponentProps["loaderData"]["open"][number], "doneAt"> & { doneAt: string | null };

function Card({ r, done }: { r: Row; done?: boolean }) {
  const where = r.district ? `${r.district}, ${r.city}` : r.city;
  const maps = `https://www.google.com/maps/search/${encodeURIComponent(`${r.service} ${where}`)}`;
  return (
    <li className={`rounded-3xl bg-white p-5 ring-1 ${done ? "ring-slate-200/70 opacity-75" : "ring-amber-300"}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-bold text-ink">{r.service} · {where}</p>
          <p className="mt-0.5 text-sm text-slate-600">"{r.title}" · {r.customer} · <span suppressHydrationWarning>{hours(r.createdAt)}</span> önce açıldı, teklif yok</p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <a href={maps} target="_blank" rel="noreferrer" className="rounded-full bg-brand-600 px-3 py-1.5 font-semibold text-white hover:bg-brand-700">Haritada firma bul ↗</a>
          <Link to="/yonetim/davetler" className="rounded-full px-3 py-1.5 font-semibold text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50">Davet listesine ekle</Link>
          <Link to="/yonetim/talepler" className="rounded-full px-3 py-1.5 font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50">Talebi gör</Link>
        </div>
      </div>
      <Form method="post" className="mt-3 flex flex-wrap items-center gap-2">
        <input type="hidden" name="id" value={r.id} />
        <input name="note" defaultValue={r.note ?? ""} placeholder="Not: kimi aradın, ne dedi?" className="min-w-0 flex-1 basis-48 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500" />
        <button name="intent" value="not" className="rounded-full px-3 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50">Notu kaydet</button>
        {done ? (
          <button name="intent" value="geri" className="rounded-full px-3 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50">Listeye geri al</button>
        ) : (
          <button name="intent" value="bitti" className="rounded-full bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Takip edildi ✓</button>
        )}
      </Form>
    </li>
  );
}

export default function YonetimTakip({ loaderData }: Route.ComponentProps) {
  const { open, done } = loaderData;
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <AdminNav title="Teklif bekleyen talepler" />
      <p className="mt-5 max-w-3xl text-slate-600">
        24 saattir hiç teklif almamış açık talepler. Her biri için bölgede bu işi yapan bir firma ya da usta bul, ara ve birtalep'e davet et. Yeni bir talep bu listeye düşünce sana e-posta geliyor, müşteriye de "senin için firma arıyoruz" diye haber veriliyor.
      </p>
      <h2 className="mt-8 text-lg font-bold text-ink">Bekleyenler ({open.length})</h2>
      {open.length ? (
        <ul className="mt-3 grid gap-3">{open.map((r) => <Card key={r.id} r={r} />)}</ul>
      ) : (
        <p className="mt-3 rounded-2xl bg-emerald-50 px-4 py-3 text-emerald-800">Şu an 24 saattir teklif bekleyen talep yok. 🎉</p>
      )}
      {done.length > 0 && (
        <>
          <h2 className="mt-10 text-lg font-bold text-ink">Takip edilenler ({done.length})</h2>
          <ul className="mt-3 grid gap-3">{done.map((r) => <Card key={r.id} r={r} done />)}</ul>
        </>
      )}
    </div>
  );
}
