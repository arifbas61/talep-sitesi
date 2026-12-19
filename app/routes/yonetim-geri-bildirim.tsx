import type { Route } from "./+types/yonetim-geri-bildirim";
import { desc } from "drizzle-orm";
import { testFeedback } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import { requireAdmin } from "~/lib/admin.server";
import { privateMeta } from "~/lib/seo";
import { AdminNav } from "~/components/AdminNav";

export const meta = () => privateMeta("Test geri bildirimleri | Yönetim");

const USE = { yes: "Evet", maybe: "Belki", no: "Hayır" } as const;

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const rows = await getDb().select().from(testFeedback).orderBy(desc(testFeedback.createdAt)).limit(500);
  const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null);
  const promoters = rows.filter((r) => r.nps >= 9).length;
  const detractors = rows.filter((r) => r.nps <= 6).length;
  return {
    total: rows.length,
    customers: rows.filter((r) => r.role === "customer").length,
    companies: rows.filter((r) => r.role === "company").length,
    ease: avg(rows.map((r) => r.ease)),
    nps: rows.length ? Math.round(((promoters - detractors) / rows.length) * 100) : null,
    wouldUse: rows.filter((r) => r.wouldUse === "yes").length,
    list: rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
  };
}

export default function YonetimGeriBildirim({ loaderData: d }: Route.ComponentProps) {
  const stat = (label: string, value: string, hint?: string) => (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <p className="text-xs font-semibold text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-extrabold text-ink">{value}</p>
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
    </div>
  );
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <AdminNav title="Test geri bildirimleri" />
      <p className="mt-4 text-sm text-slate-600">
        Test edenlere şu bağlantıyı gönder: <strong>birtalep.com/geri-bildirim</strong> (firmalar için <strong>birtalep.com/geri-bildirim?rol=firma</strong>).
      </p>
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {stat("Toplam cevap", String(d.total), `${d.customers} müşteri, ${d.companies} firma`)}
        {stat("Kolaylık (1-5)", d.ease === null ? "-" : String(d.ease))}
        {stat("Kullanırım diyen", `${d.wouldUse} / ${d.total}`)}
        {stat("Tavsiye puanı", d.nps === null ? "-" : String(d.nps), "-100 ile +100 arası")}
      </div>
      <div className="mt-8 space-y-4">
        {d.list.length === 0 && <p className="text-slate-500">Henüz cevap yok.</p>}
        {d.list.map((r) => (
          <article key={r.id} className="rounded-2xl border border-slate-200 bg-white p-5 text-sm">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="rounded-full bg-brand-50 px-2 py-0.5 font-semibold text-brand-700">{r.role === "company" ? "Firma" : "Müşteri"}</span>
              <span>{r.nickname || "İsimsiz"}</span>
              <span>· {new Date(r.createdAt).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}</span>
              <span>· Kolaylık {r.ease}/5</span>
              <span>· Tavsiye {r.nps}/10</span>
              <span>· Kullanır mı: {USE[r.wouldUse]}</span>
              {r.payRange && <span>· Ödeme: {r.payRange}</span>}
            </div>
            <dl className="mt-3 space-y-2">
              {([
                ["Zorlandığı yer", r.hardest],
                ["Anlamadığı", r.unclear],
                ["Neden", r.wouldUseWhy],
                ["Güven", r.trust],
                ["Eksik özellik", r.missing],
              ] as const)
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k}>
                    <dt className="font-semibold text-ink">{k}</dt>
                    <dd className="whitespace-pre-wrap text-slate-700">{v}</dd>
                  </div>
                ))}
            </dl>
          </article>
        ))}
      </div>
    </div>
  );
}
