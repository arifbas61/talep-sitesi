import { providerBadge } from "~/lib/catalog";
import { useState } from "react";
import { data, Form, Link, redirect } from "react-router";
import type { Route } from "./+types/talep-detay";
import { and, asc, eq, ne, sql } from "drizzle-orm";
import { SITE } from "~/config";
import { cities, companies, districts, offers, requestFiles, requests, reviews, sectors, services, users } from "~/db/schema";
import { notify } from "~/lib/notify.server";
import { hasContactInfo, tl } from "~/lib/offer-format";
import { getReviewForRequest, recomputeRating } from "~/lib/reviews.server";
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
  const offerRows = await getDb()
    .select({ o: offers, c: { title: companies.title, kind: companies.kind, slug: companies.slug, logoKey: companies.logoKey, ratingAvg: companies.ratingAvg, ratingCount: companies.ratingCount, phone: companies.phone, foundedYear: companies.foundedYear } })
    .from(offers)
    .innerJoin(companies, eq(companies.id, offers.companyId))
    .where(and(eq(offers.requestId, row.r.id), ne(offers.status, "withdrawn")))
    .orderBy(asc(offers.price));
  const accepted = offerRows.find((x) => x.o.status === "accepted");
  const review = await getReviewForRequest(row.r.id);
  return {
    review: review ? { rating: review.rating, comment: review.comment, reply: review.reply } : null,
    acceptedCompany: accepted ? accepted.c.title : null,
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
    offers: offerRows.map(({ o, c }) => ({
      id: o.id,
      companyId: o.companyId,
      price: o.price,
      vatIncluded: o.vatIncluded,
      deliveryDays: o.deliveryDays,
      message: o.message,
      status: o.status,
      fileUrl: fileUrl(o.fileKey),
      createdAt: o.createdAt.toISOString(),
      validUntil: o.validUntil?.toISOString() ?? null,
      company: { title: c.title, kind: c.kind, slug: c.slug, logo: fileUrl(c.logoKey), ratingAvg: c.ratingAvg, ratingCount: c.ratingCount, foundedYear: c.foundedYear, phone: o.status === "accepted" ? c.phone : null },
    })),
    hasAccepted: Boolean(accepted),
  };
}

export async function action({ request, params }: Route.ActionArgs) {
  const { row } = await loadOwn(request, params.id);
  const form = await request.formData();
  if (form.get("intent") === "iptal" && ["open", "pending_review"].includes(row.r.status)) {
    await getDb().update(requests).set({ status: "cancelled" }).where(and(eq(requests.id, row.r.id)));
    return redirect(`/taleplerim/${row.r.id}`);
  }
  if (form.get("intent") === "kabul" && row.r.status === "open") {
    const db = getDb();
    const offerId = String(form.get("offerId") ?? "");
    const o = await db.select({ o: offers, ownerUserId: companies.ownerUserId, title: companies.title }).from(offers).innerJoin(companies, eq(companies.id, offers.companyId)).where(and(eq(offers.id, offerId), eq(offers.requestId, row.r.id), eq(offers.status, "active"))).get();
    if (!o) return data({ error: "Teklif bulunamadı ya da geri çekilmiş." }, 400);
    await db.update(offers).set({ status: "accepted", updatedAt: new Date() }).where(eq(offers.id, o.o.id));
    const others = await db.update(offers).set({ status: "rejected", updatedAt: new Date() }).where(and(eq(offers.requestId, row.r.id), eq(offers.status, "active"), ne(offers.id, o.o.id))).returning({ companyId: offers.companyId });
    await db.update(requests).set({ status: "accepted", acceptedOfferId: o.o.id }).where(eq(requests.id, row.r.id));
    const origin = new URL(request.url).origin;
    await notify(o.ownerUserId, "offer_accepted", { title: "Teklifin kabul edildi 🎉", text: `"${row.service.name}" talebi için verdiğin ${tl(o.o.price)} teklif kabul edildi. Müşterinin iletişim bilgileri artık sende.`, url: `/firma/talepler/${row.r.id}` }, { email: true, origin, button: "Müşteri bilgilerini gör" });
    for (const x of others) {
      const c = await db.select({ ownerUserId: companies.ownerUserId }).from(companies).where(eq(companies.id, x.companyId)).get();
      if (c) await notify(c.ownerUserId, "offer_rejected", { title: "Müşteri başka bir teklifi seçti", text: `"${row.service.name}" talebi için müşteri başka bir firmayla anlaştı. Yeni taleplerde başarılar!`, url: `/firma/talepler/${row.r.id}` });
    }
    return redirect(`/taleplerim/${row.r.id}?kabul=1`);
  }
  if (form.get("intent") === "degerlendir" && ["accepted", "completed"].includes(row.r.status) && row.r.acceptedOfferId) {
    const db = getDb();
    if (await getReviewForRequest(row.r.id)) return data({ error: "Bu iş için zaten değerlendirme yaptın." }, 400);
    const rating = Number(form.get("rating"));
    const comment = String(form.get("comment") ?? "").trim();
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return data({ error: "Lütfen 1 ile 5 arasında bir puan seç." }, 400);
    if (comment.length > 1000) return data({ error: "Yorum en fazla 1000 karakter olabilir." }, 400);
    if (comment && hasContactInfo(comment)) return data({ error: "Yoruma telefon numarası ya da e-posta yazma." }, 400);
    const o = await db.select({ companyId: offers.companyId, ownerUserId: companies.ownerUserId }).from(offers).innerJoin(companies, eq(companies.id, offers.companyId)).where(eq(offers.id, row.r.acceptedOfferId)).get();
    if (!o) return data({ error: "Kabul ettiğin teklif bulunamadı." }, 400);
    await db.insert(reviews).values({ id: crypto.randomUUID(), requestId: row.r.id, companyId: o.companyId, userId: row.r.userId, rating, comment: comment || null });
    await db.update(requests).set({ status: "completed" }).where(eq(requests.id, row.r.id));
    await recomputeRating(o.companyId);
    await notify(o.ownerUserId, "review_received", { title: `Yeni değerlendirme: ${"★".repeat(rating)}`, text: `"${row.service.name}" işi için müşterin seni değerlendirdi.${comment ? ` "${comment.slice(0, 120)}"` : ""}`, url: `/firma/talepler/${row.r.id}` }, { email: true, origin: new URL(request.url).origin, button: "Değerlendirmeyi gör" });
    return redirect(`/taleplerim/${row.r.id}?tesekkur=1`);
  }
  void sql; void users;
  return data({ error: "Bu işlem yapılamadı." }, 400);
}

export default function TalepDetay({ loaderData, actionData }: Route.ComponentProps) {
  const { r, answerRows, photos, isNew, emailVerified, email, offers: offerList, hasAccepted, review, acceptedCompany } = loaderData;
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
              ? "Bölgendeki onaylı firma ve ustalara iletiyoruz. Teklifler geldikçe sana e-postayla haber vereceğiz."
              : <>Son bir adım kaldı: <b>{email}</b> adresine gönderdiğimiz bağlantıya tıklayıp e-postanı doğrula. Doğruladığın an talebin firmalara açılır.</>}
          </p>
        </div>
      )}
      {actionData && "error" in actionData && <div className="mt-4"><Alert>{actionData.error}</Alert></div>}

      {["accepted", "completed"].includes(r.status) && acceptedCompany && <ReviewBox company={acceptedCompany} review={review} />}

      {offerList.length > 0 && <Offers list={offerList} requestId={r.id} canAccept={r.status === "open" && !hasAccepted} />}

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
          <Link to={`/talep-olustur?hizmet=${r.serviceSlug}`} className="block py-2 text-center text-sm font-semibold text-brand-700 hover:underline">Benzer bir talep daha oluştur</Link>
        </aside>
      </div>
    </div>
  );
}

type OfferView = Route.ComponentProps["loaderData"]["offers"][number];

function Offers({ list, requestId, canAccept }: { list: OfferView[]; requestId: string; canAccept: boolean }) {
  const min = Math.min(...list.map((o) => o.price));
  return (
    <section className="mt-6">
      <div className="flex items-end justify-between">
        <h2 className="text-xl font-extrabold text-ink">Gelen teklifler ({list.length})</h2>
        <p className="text-sm text-slate-500">Fiyata göre sıralı</p>
      </div>
      <div className="mt-4 grid gap-4">
        {list.map((o) => (
          <article key={o.id} className={`rounded-3xl bg-white p-6 ring-1 ${o.status === "accepted" ? "ring-2 ring-emerald-400" : "ring-slate-200/70"}`}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                {o.company.logo ? <img src={o.company.logo} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover ring-1 ring-slate-200" /> : <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-100 font-bold text-brand-700">{o.company.title.charAt(0)}</span>}
                <div>
                  <Link to={`/firma/${o.company.slug}`} target="_blank" className="font-bold text-ink hover:underline">{o.company.title}</Link>
                  <p className="text-xs text-slate-500">
                    <span className="font-semibold text-emerald-700">✓ {providerBadge(o.company.kind)}</span>
                    {o.company.ratingCount > 0 && <> · ★ {o.company.ratingAvg.toFixed(1)} ({o.company.ratingCount})</>}
                    {o.company.foundedYear && <> · {o.company.foundedYear}'den beri</>}
                  </p>
                </div>
              </div>
              <div className="sm:text-right">
                <p className="text-2xl font-extrabold text-ink">{tl(o.price)}</p>
                <p className="text-xs text-slate-500">{o.vatIncluded ? "KDV dahil" : "KDV hariç"}{o.deliveryDays != null && ` · ${o.deliveryDays} günde`}</p>
                {o.price === min && list.length > 1 && <span className="mt-1 inline-block rounded-full bg-accent-500/25 px-2.5 py-0.5 text-xs font-semibold text-ink">En uygun fiyat</span>}
              </div>
            </div>
            <p className="mt-4 whitespace-pre-line text-sm text-slate-700">{o.message}</p>
            {o.fileUrl && <a href={o.fileUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-brand-700 underline">📎 Teklif dosyası</a>}
            {o.status === "accepted" && (
              <div className="mt-4 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900 ring-1 ring-emerald-200">
                <b>Bu teklifi kabul ettin.</b> Firmanın telefonu: {o.company.phone ?? "eklenmemiş, mesajla ulaşabilirsin"}. Firma da senin iletişim bilgilerini görebilir.
              </div>
            )}
            {o.status === "rejected" && <p className="mt-3 text-xs text-slate-400">Başka bir teklifi seçtin.</p>}
            <div className="mt-4 flex flex-wrap gap-3">
              <Link to={`/mesaj/${requestId}/${o.companyId}`} className="rounded-full px-5 py-2.5 text-sm font-semibold text-ink ring-1 ring-slate-200 hover:bg-slate-50">💬 Mesaj yaz</Link>
              {canAccept && o.status === "active" && (
                <Form method="post" onSubmit={(e) => { if (!confirm(`${o.company.title} firmasının ${tl(o.price)} teklifini kabul ediyor musun? Telefon numaran bu firmayla paylaşılacak, diğer teklifler kapanacak.`)) e.preventDefault(); }}>
                  <input type="hidden" name="intent" value="kabul" />
                  <input type="hidden" name="offerId" value={o.id} />
                  <button className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">Bu teklifi kabul et</button>
                </Form>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function ReviewBox({ company, review }: { company: string; review: { rating: number; comment: string | null; reply: string | null } | null }) {
  if (review) {
    return (
      <section className="mt-6 rounded-3xl bg-white p-6 ring-1 ring-slate-200/70 md:p-8">
        <h2 className="text-lg font-extrabold text-ink">Değerlendirmen</h2>
        <p className="mt-2 text-2xl text-accent-500" aria-label={`${review.rating} yıldız`}>{"★".repeat(review.rating)}<span className="text-slate-200">{"★".repeat(5 - review.rating)}</span></p>
        {review.comment && <p className="mt-2 whitespace-pre-line text-slate-700">{review.comment}</p>}
        {review.reply && (
          <div className="mt-4 rounded-2xl bg-cream p-4 text-sm">
            <p className="font-semibold text-ink">{company} yanıtladı:</p>
            <p className="mt-1 whitespace-pre-line text-slate-700">{review.reply}</p>
          </div>
        )}
        <p className="mt-4 text-sm text-slate-500">Teşekkürler! Yorumun firmanın sayfasında diğer müşterilere yol gösteriyor.</p>
      </section>
    );
  }
  return (
    <section className="mt-6 rounded-3xl bg-brand-700 p-6 text-white md:p-8">
      <h2 className="text-xl font-extrabold">İş bitti mi? {company} firmasını değerlendir</h2>
      <p className="mt-1 text-white/80">Puanın ve yorumun firmanın sayfasında yayınlanır; diğer müşterilerin doğru seçim yapmasına yardım eder.</p>
      <Form method="post" className="mt-5 space-y-4">
        <input type="hidden" name="intent" value="degerlendir" />
        <fieldset>
          <legend className="text-sm font-semibold">Puanın</legend>
          <StarPicker />
        </fieldset>
        <label className="block">
          <span className="text-sm font-semibold">Yorumun (isteğe bağlı)</span>
          <textarea name="comment" rows={3} maxLength={1000} placeholder="Firma zamanında geldi mi? İşçilik nasıldı? Fiyat teklifle uyumlu muydu?" className="mt-2 w-full rounded-2xl border-0 bg-white/95 p-4 text-ink placeholder:text-slate-400 focus:ring-2 focus:ring-accent-500" />
        </label>
        <button className="rounded-full bg-accent-500 px-6 py-3 font-bold text-ink hover:brightness-95">Değerlendirmeyi gönder</button>
      </Form>
    </section>
  );
}

function StarPicker() {
  const [value, setValue] = useState(0);
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  const labels = ["", "Çok kötü", "Kötü", "Orta", "İyi", "Çok iyi"];
  return (
    <div className="mt-2 flex items-center gap-3">
      <div className="flex gap-1 *:grid *:h-11 *:w-10 *:place-items-center" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={`relative cursor-pointer text-4xl leading-none transition ${n <= shown ? "text-accent-500" : "text-white/30"}`} onMouseEnter={() => setHover(n)}>
            <input type="radio" name="rating" value={n} required className="sr-only" checked={value === n} onChange={() => setValue(n)} />
            <span aria-hidden>★</span>
            <span className="sr-only">{n} yıldız</span>
          </label>
        ))}
      </div>
      {shown > 0 && <span className="text-sm font-semibold">{labels[shown]}</span>}
    </div>
  );
}
