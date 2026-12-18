import { data, Form, Link, redirect } from "react-router";
import type { Route } from "./+types/talep-detay";
import { and, eq } from "drizzle-orm";
import { SITE } from "~/config";
import { cities, districts, requestFiles, requests, sectors, services } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import { requireUser } from "~/lib/auth.server";
import { fileUrl } from "~/lib/files.server";
import { questionsFor } from "~/lib/questions";
import { REQUEST_STATUS } from "~/lib/request-status";
import { Alert } from "~/components/Form";

export function meta() {
  return [{ title: `Talebim | ${SITE.name}` }, { name: "robots", content: "noindex" }];
}

async function loadOwn(request: Request, id: string) {
  const user = await requireUser(request);
  const row = await getDb()
    .select({ r: requests, service: services, sector: sectors, city: cities.name, district: districts.name })
    .from(requests)
    .innerJoin(services, eq(services.id, requests.serviceId))
    .innerJoin(sectors, eq(sectors.id, services.sectorId))
    .innerJoin(cities, eq(cities.id, requests.cityId))
    .leftJoin(districts, eq(districts.id, requests.districtId))
    .where(eq(requests.id, id))
    .get();
  if (!row || (row.r.userId !== user.id && user.role !== "admin")) throw data("Talep bulunamadı", { status: 404 });
  return { user, row };
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const { user, row } = await loadOwn(request, params.id);
  const files = await getDb().select().from(requestFiles).where(eq(requestFiles.requestId, row.r.id));
  const qs = questionsFor(row.service.slug, row.sector.slug);
  let answers: Record<string, unknown> = {};
  try { answers = JSON.parse(row.r.answersJson ?? "{}"); } catch {}
  const answerRows = qs
    .filter((q) => answers[q.id] != null)
    .map((q) => [q.label, Array.isArray(answers[q.id]) ? (answers[q.id] as string[]).join(", ") : `${answers[q.id]}${q.unit ? ` ${q.unit}` : ""}`] as [string, string]);
  const isNew = new URL(request.url).searchParams.get("yeni") === "1";
  return {
    isNew,
    emailVerified: user.emailVerified,
    email: user.email,
    r: {
      id: row.r.id,
      title: row.r.title,
      status: row.r.status,
      description: row.r.description,
      neededDate: row.r.neededDate,
      budgetMin: row.r.budgetMin,
      budgetMax: row.r.budgetMax,
      offerCount: row.r.offerCount,
      createdAt: row.r.createdAt.toISOString(),
      deadlineAt: row.r.deadlineAt.toISOString(),
      service: row.service.name,
      serviceSlug: row.service.slug,
      place: row.district ? `${row.district}, ${row.city}` : row.city,
    },
    answerRows,
    photos: files.map((f) => ({ id: f.id, url: fileUrl(f.fileKey), name: f.name })),
  };
}

export async function action({ request, params }: Route.ActionArgs) {
  const { row } = await loadOwn(request, params.id);
  const form = await request.formData();
  if (form.get("intent") === "iptal" && ["open", "pending_review"].includes(row.r.status)) {
    await getDb().update(requests).set({ status: "cancelled" }).where(and(eq(requests.id, row.r.id)));
    return redirect(`/taleplerim/${row.r.id}`);
  }
  return data({ error: "Bu işlem yapılamadı." }, 400);
}

export default function TalepDetay({ loaderData, actionData }: Route.ComponentProps) {
  const { r, answerRows, photos, isNew, emailVerified, email } = loaderData;
  const st = REQUEST_STATUS[r.status];
  const when = /^\d{4}-\d{2}-\d{2}$/.test(r.neededDate ?? "") ? new Date(r.neededDate!).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }) : r.neededDate;
  const budget = r.budgetMin || r.budgetMax ? `${r.budgetMin ? r.budgetMin.toLocaleString("tr-TR") : "?"} - ${r.budgetMax ? r.budgetMax.toLocaleString("tr-TR") : "?"} TL` : "Belirtilmedi";
  const daysLeft = Math.max(0, Math.ceil((new Date(r.deadlineAt).getTime() - Date.now()) / 86400_000));

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:py-14">
      <Link to="/taleplerim" className="text-sm text-slate-500 hover:text-brand-700">← Taleplerim</Link>

      {isNew && (
        <div className="mt-4 rounded-3xl bg-brand-700 p-6 text-white md:p-8">
          <p className="text-2xl font-extrabold">Talebin alındı 🎉</p>
          <p className="mt-2 text-white/80">
            {r.status === "open"
              ? "Bölgendeki belgeli firmalara iletiyoruz. Teklifler geldikçe sana e-postayla haber vereceğiz."
              : <>Son bir adım kaldı: <b>{email}</b> adresine gönderdiğimiz bağlantıya tıklayıp e-postanı doğrula. Doğruladığın an talebin firmalara açılır.</>}
          </p>
        </div>
      )}
      {actionData && "error" in actionData && <div className="mt-4"><Alert>{actionData.error}</Alert></div>}

      <div className="mt-6 grid gap-6 md:grid-cols-[1fr_300px]">
        <section className="rounded-3xl bg-white p-6 ring-1 ring-slate-200/70 md:p-8">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${st.cls}`}>{st.label}</span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink">{r.title}</h1>
          <p className="mt-1 text-sm text-slate-500">{new Date(r.createdAt).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })} tarihinde oluşturuldu</p>

          <dl className="mt-6 divide-y divide-slate-100 rounded-2xl bg-cream px-5 text-sm">
            {[["Hizmet", r.service], ...answerRows, ["Ne zaman", when ?? "-"], ["Yer", r.place], ["Bütçe", budget]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-slate-500">{k}</dt><dd className="text-right font-semibold text-ink">{v}</dd></div>
            ))}
          </dl>
          <h2 className="mt-6 font-bold text-ink">Açıklama</h2>
          <p className="mt-2 whitespace-pre-line text-slate-700">{r.description}</p>
          {photos.length > 0 && (
            <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-5">
              {photos.map((p) => (
                <a key={p.id} href={p.url!} target="_blank" rel="noreferrer" className="block aspect-square overflow-hidden rounded-xl ring-1 ring-slate-200">
                  <img src={p.url!} alt={p.name} className="h-full w-full object-cover" />
                </a>
              ))}
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <div className="rounded-3xl bg-white p-6 ring-1 ring-slate-200/70">
            <p className="text-sm text-slate-500">Gelen teklifler</p>
            <p className="mt-1 text-4xl font-extrabold text-ink">{r.offerCount}</p>
            <p className="mt-3 text-sm text-slate-600">{st.hint}</p>
            {r.status === "open" && <p className="mt-2 text-sm text-slate-500">Tekliflere {daysLeft} gün daha açık.</p>}
            {!emailVerified && r.status === "pending_review" && (
              <Link to="/hesabim" className="mt-4 block rounded-full bg-ink px-4 py-2.5 text-center text-sm font-semibold text-white">Doğrulama bağlantısını tekrar gönder</Link>
            )}
          </div>
          {["open", "pending_review"].includes(r.status) && (
            <Form method="post" onSubmit={(e) => { if (!confirm("Talebini kapatmak istediğine emin misin? Firmalar artık teklif veremez.")) e.preventDefault(); }}>
              <input type="hidden" name="intent" value="iptal" />
              <button className="w-full rounded-full px-4 py-2.5 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-white">Talebi kapat</button>
            </Form>
          )}
          <Link to={`/talep-olustur?hizmet=${r.serviceSlug}`} className="block text-center text-sm font-semibold text-brand-700 hover:underline">Benzer bir talep daha oluştur</Link>
        </aside>
      </div>
    </div>
  );
}
