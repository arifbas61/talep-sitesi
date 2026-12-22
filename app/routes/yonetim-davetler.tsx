import { data, Form, useNavigation } from "react-router";
import type { Route } from "./+types/yonetim-davetler";
import { desc, eq, sql } from "drizzle-orm";
import { outreachLeads } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import { audit, requireAdmin } from "~/lib/admin.server";
import { privateMeta } from "~/lib/seo";
import { SITE } from "~/config";
import { AdminNav } from "~/components/AdminNav";

export const meta = () => privateMeta("Firma davetleri | Yönetim");

const STATUS = {
  new: "Aranmadı",
  contacted: "Arandı",
  replied: "Cevap verdi",
  registered: "Kaydoldu",
  declined: "İstemedi",
} as const;
type Status = keyof typeof STATUS;
const STATUS_KEYS = Object.keys(STATUS) as Status[];

function cleanPhone(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0")) d = "90" + d.slice(1);
  if (d.length === 10) d = "90" + d;
  return d;
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const db = getDb();
  const url = new URL(request.url);
  const f = url.searchParams.get("durum");
  const filter = f && f in STATUS ? (f as Status) : null;
  const q = db.select().from(outreachLeads).orderBy(desc(outreachLeads.updatedAt)).limit(300);
  const rows = filter ? await q.where(eq(outreachLeads.status, filter)) : await q;
  const counts = await db.select({ status: outreachLeads.status, n: sql<number>`count(*)` }).from(outreachLeads).groupBy(outreachLeads.status);
  const byStatus = Object.fromEntries(counts.map((c) => [c.status, Number(c.n)]));
  return {
    filter,
    counts: STATUS_KEYS.map((k) => [k, byStatus[k] ?? 0] as const),
    list: rows.map((r) => ({ id: r.id, name: r.name, phone: r.phone, wa: r.phone ? cleanPhone(r.phone) : null, serviceText: r.serviceText, cityText: r.cityText, source: r.source, status: r.status as Status, note: r.note, updatedAt: r.updatedAt.toISOString() })),
  };
}

export async function action({ request }: Route.ActionArgs) {
  const admin = await requireAdmin(request);
  const f = await request.formData();
  const db = getDb();
  const intent = String(f.get("intent") ?? "");
  const text = (k: string, max = 200) => String(f.get(k) ?? "").trim().slice(0, max);

  if (intent === "add") {
    const name = text("name", 120), serviceText = text("serviceText", 120), cityText = text("cityText", 80);
    if (!name || !serviceText || !cityText) return data({ error: "Firma adı, hizmet ve il zorunlu." }, 400);
    const id = crypto.randomUUID();
    await db.insert(outreachLeads).values({ id, name, phone: text("phone", 30) || null, serviceText, cityText, source: text("source", 120) || null, note: text("note", 500) || null });
    await audit(admin.id, "outreach.add", "outreach", id);
    return { ok: true };
  }
  const id = text("id", 60);
  const lead = id ? await db.select().from(outreachLeads).where(eq(outreachLeads.id, id)).get() : null;
  if (!lead) return data({ error: "Kayıt bulunamadı." }, 404);
  if (intent === "status") {
    const s = text("status", 20) as Status;
    if (!(s in STATUS)) return data({ error: "Geçersiz durum." }, 400);
    await db.update(outreachLeads).set({ status: s, updatedAt: new Date() }).where(eq(outreachLeads.id, id));
    await audit(admin.id, "outreach.status", "outreach", id, { status: s });
  } else if (intent === "note") {
    await db.update(outreachLeads).set({ note: text("note", 500) || null, updatedAt: new Date() }).where(eq(outreachLeads.id, id));
  } else if (intent === "delete") {
    await db.delete(outreachLeads).where(eq(outreachLeads.id, id));
    await audit(admin.id, "outreach.delete", "outreach", id);
  }
  return { ok: true };
}

const MESSAGE = `Merhaba, ${SITE.name}.com'dan yazıyorum. İnsanlar yapmak istedikleri işi yazıyor, onaylı firma ve ustalar teklif veriyor. Firma ya da bireysel usta olarak kayıt ve teklif vermek ücretsiz. İsterseniz kaydınızı birlikte açalım: https://${SITE.domain}/hizmet-ver`;

export default function YonetimDavetler({ loaderData: d, actionData }: Route.ComponentProps) {
  const nav = useNavigation();
  const busy = nav.state !== "idle";
  const input = "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm";
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <AdminNav title="Firma davetleri" />
      <p className="mt-4 text-sm text-slate-500">Aradığın ya da yazdığın firmaları burada takip et. Yalnızca herkese açık iş telefonlarını kaydet; toplu SMS ya da e-posta gönderme, önce kişisel arama ya da WhatsApp ile izin iste.</p>

      <div className="mt-5 flex flex-wrap gap-2">
        <a href="/yonetim/davetler" className={`rounded-full px-4 py-2 text-sm font-semibold ${!d.filter ? "bg-brand-600 text-white" : "text-slate-600 ring-1 ring-slate-200"}`}>Hepsi</a>
        {d.counts.map(([k, n]) => (
          <a key={k} href={`/yonetim/davetler?durum=${k}`} className={`rounded-full px-4 py-2 text-sm font-semibold ${d.filter === k ? "bg-brand-600 text-white" : "text-slate-600 ring-1 ring-slate-200"}`}>{STATUS[k]} · {n}</a>
        ))}
      </div>

      <Form method="post" className="mt-6 grid gap-3 rounded-3xl bg-white p-5 ring-1 ring-slate-200/70 sm:grid-cols-6">
        <input type="hidden" name="intent" value="add" />
        <input name="name" placeholder="Firma adı" required className={`${input} sm:col-span-2`} />
        <input name="phone" placeholder="İş telefonu" inputMode="tel" className={input} />
        <input name="serviceText" placeholder="Hizmet (ör. Boya badana)" required className={input} />
        <input name="cityText" placeholder="İl" required className={input} />
        <input name="source" placeholder="Nereden bulundu" className={`${input} sm:col-span-2`} />
        <input name="note" placeholder="Not" className={`${input} sm:col-span-3`} />
        <button disabled={busy} className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60 sm:col-span-1">Ekle</button>
        {actionData && "error" in actionData && <p className="text-sm text-red-600 sm:col-span-6">{actionData.error}</p>}
      </Form>

      {d.list.length === 0 && <p className="mt-10 text-center text-slate-500">Henüz kayıt yok.</p>}
      <div className="mt-6 space-y-3">
        {d.list.map((r) => (
          <article key={r.id} className="rounded-3xl bg-white p-5 ring-1 ring-slate-200/70">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1 basis-60">
                <p className="font-bold text-ink">{r.name}</p>
                <p className="text-sm text-slate-500">{r.serviceText} · {r.cityText}{r.source ? ` · ${r.source}` : ""}</p>
                {r.phone && (
                  <p className="mt-1 text-sm">
                    <a href={`tel:${r.phone}`} className="font-semibold text-brand-700 hover:underline">{r.phone}</a>
                    {r.wa && <> · <a href={`https://wa.me/${r.wa}?text=${encodeURIComponent(MESSAGE)}`} target="_blank" rel="noreferrer" className="font-semibold text-emerald-700 hover:underline">WhatsApp ile yaz</a></>}
                  </p>
                )}
              </div>
              <Form method="post" className="flex items-center gap-2">
                <input type="hidden" name="intent" value="status" />
                <input type="hidden" name="id" value={r.id} />
                <select name="status" defaultValue={r.status} onChange={(e) => e.currentTarget.form?.requestSubmit()} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold">
                  {STATUS_KEYS.map((k) => <option key={k} value={k}>{STATUS[k]}</option>)}
                </select>
              </Form>
            </div>
            <Form method="post" className="mt-3 flex flex-wrap gap-2">
              <input type="hidden" name="intent" value="note" />
              <input type="hidden" name="id" value={r.id} />
              <input name="note" defaultValue={r.note ?? ""} placeholder="Not" className={`${input} flex-1`} />
              <button className="rounded-full px-4 py-2 text-sm font-semibold text-slate-600 ring-1 ring-slate-200">Notu kaydet</button>
            </Form>
            <Form method="post" className="mt-2" onSubmit={(e) => { if (!confirm("Bu kayıt silinsin mi?")) e.preventDefault(); }}>
              <input type="hidden" name="intent" value="delete" />
              <input type="hidden" name="id" value={r.id} />
              <button className="py-2 text-xs font-semibold text-red-700 hover:underline">Sil</button>
            </Form>
          </article>
        ))}
      </div>
    </div>
  );
}
