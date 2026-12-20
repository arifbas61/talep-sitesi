import { data, Form, Link, redirect, useNavigation } from "react-router";
import type { Route } from "./+types/firma-talep";
import { and, eq, sql } from "drizzle-orm";
import { SITE } from "~/config";
import { cities, districts, offers, requestFiles, requests, reviews, sectors, services, users } from "~/db/schema";
import { getReviewForRequest } from "~/lib/reviews.server";
import { getDb } from "~/lib/db.server";
import { getUser, recordAttempt, requireUser, tooManyAttempts } from "~/lib/auth.server";
import { getCompanyByOwner } from "~/lib/company.server";
import { deleteFile, fileUrl, uploadFile } from "~/lib/files.server";
import { companyMatches, notify } from "~/lib/notify.server";
import { questionsFor } from "~/lib/questions";
import { ago, dateTr, hasContactInfo, tl } from "~/lib/offer-format";
import { Alert } from "~/components/Form";

export function meta() {
  return [{ title: `Talep ve teklif | ${SITE.name}` }, { name: "robots", content: "noindex" }];
}

async function load(request: Request, id: string) {
  // Girişsiz ziyaretçi: hizmet veren olarak katılma sayfasına, talebi hatırlayarak.
  const visitor = await getUser(request);
  if (!visitor) throw redirect(`/hizmet-ver?talep=${encodeURIComponent(id)}`);
  const user = await requireUser(request);
  const company = await getCompanyByOwner(user.id);
  if (!company || company.status !== "approved") throw redirect(`/firma/talepler?talep=${encodeURIComponent(id)}`);
  const db = getDb();
  const row = await db
    .select({ r: requests, service: services, sector: sectors, city: cities.name, district: districts.name, customer: users })
    .from(requests)
    .innerJoin(services, eq(services.id, requests.serviceId))
    .innerJoin(sectors, eq(sectors.id, services.sectorId))
    .innerJoin(cities, eq(cities.id, requests.cityId))
    .leftJoin(districts, eq(districts.id, requests.districtId))
    .innerJoin(users, eq(users.id, requests.userId))
    .where(eq(requests.id, id))
    .get();
  if (!row) throw data("Talep bulunamadı", { status: 404 });
  if (row.r.userId === user.id) throw redirect(`/taleplerim/${id}`);
  const offer = await db.select().from(offers).where(and(eq(offers.requestId, id), eq(offers.companyId, company.id))).get();
  if (!offer) {
    if (row.r.status !== "open") throw redirect(`/firma/talepler?kapali=${encodeURIComponent(id)}`);
    const preferred = row.r.preferredCompanyId === company.id;
    if (!preferred && !(await companyMatches(company.id, row.r.serviceId, row.r.cityId))) throw redirect(`/firma/talepler?uyumsuz=${encodeURIComponent(id)}`);
  }
  return { user, company, row, offer };
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const { row, offer } = await load(request, params.id);
  const db = getDb();
  const files = await db.select().from(requestFiles).where(eq(requestFiles.requestId, row.r.id));
  let answers: Record<string, unknown> = {};
  try { answers = JSON.parse(row.r.answersJson ?? "{}"); } catch {}
  const answerRows = questionsFor(row.service.slug, row.sector.slug)
    .filter((q) => answers[q.id] != null)
    .map((q) => [q.label, Array.isArray(answers[q.id]) ? (answers[q.id] as string[]).join(", ") : `${answers[q.id]}${q.unit ? ` ${q.unit}` : ""}`] as [string, string]);
  const accepted = offer?.status === "accepted";
  const [first, ...rest] = row.customer.name.split(" ");
  const open = row.r.status === "open" && row.r.deadlineAt > new Date();
  const rv = accepted ? await getReviewForRequest(row.r.id) : null;
  return {
    review: rv && rv.status === "published" ? { rating: rv.rating, comment: rv.comment, reply: rv.reply } : null,
    r: {
      id: row.r.id,
      service: row.service.name,
      place: row.district ? `${row.district}, ${row.city}` : row.city,
      description: row.r.description,
      neededDate: row.r.neededDate,
      budgetMin: row.r.budgetMin,
      budgetMax: row.r.budgetMax,
      offerCount: row.r.offerCount,
      createdAt: row.r.createdAt.toISOString(),
      deadlineAt: row.r.deadlineAt.toISOString(),
      open,
    },
    customer: accepted
      ? { name: row.customer.name, phone: row.customer.phone, email: row.customer.email }
      : { name: `${first} ${rest.length ? rest[rest.length - 1].charAt(0) + "." : ""}`, phone: null, email: null },
    answerRows,
    photos: files.map((f) => ({ id: f.id, url: fileUrl(f.fileKey)! })),
    offer: offer
      ? { price: offer.price / 100, vatIncluded: offer.vatIncluded, deliveryDays: offer.deliveryDays, message: offer.message, status: offer.status, fileUrl: fileUrl(offer.fileKey), validUntil: offer.validUntil?.toISOString() ?? null, createdAt: offer.createdAt.toISOString() }
      : null,
  };
}

type Errors = Partial<Record<"price" | "deliveryDays" | "message" | "file" | "form", string>>;

export async function action({ request, params }: Route.ActionArgs) {
  const { user, company, row, offer } = await load(request, params.id);
  const db = getDb();
  const form = await request.formData();
  const intent = form.get("intent");
  const ukey = `teklif-islem:${row.r.id}:${user.id}`;
  if (await tooManyAttempts(ukey, 20, 60)) return data({ errors: { form: "Çok fazla işlem yaptın. Biraz sonra tekrar dene." } as Errors }, 429);
  await recordAttempt(ukey);
  const origin = new URL(request.url).origin;
  const open = row.r.status === "open" && row.r.deadlineAt > new Date();

  if (intent === "yanitla") {
    if (offer?.status !== "accepted") return data({ errors: { form: "Bu işlem yapılamadı." } as Errors }, 400);
    const rv = await getReviewForRequest(row.r.id);
    if (!rv || rv.reply) return data({ errors: { form: "Yanıtlanacak değerlendirme yok." } as Errors }, 400);
    const reply = String(form.get("reply") ?? "").trim();
    if (reply.length < 5 || reply.length > 1000) return data({ errors: { form: "Yanıt 5 ile 1000 karakter arasında olmalı." } as Errors }, 400);
    if (hasContactInfo(reply)) return data({ errors: { form: "Yanıta telefon ya da e-posta yazma." } as Errors }, 400);
    await db.update(reviews).set({ reply }).where(eq(reviews.id, rv.id));
    return redirect(`/firma/talepler/${row.r.id}`);
  }

  if (intent === "geri-cek") {
    if (!offer || offer.status !== "active") return data({ errors: { form: "Geri çekilecek teklif yok." } as Errors }, 400);
    await db.update(offers).set({ status: "withdrawn", updatedAt: new Date() }).where(eq(offers.id, offer.id));
    await db.update(requests).set({ offerCount: sql`max(${requests.offerCount} - 1, 0)` }).where(eq(requests.id, row.r.id));
    return redirect(`/firma/talepler/${row.r.id}`);
  }

  if (!open) return data({ errors: { form: "Bu talep artık tekliflere kapalı." } as Errors }, 400);
  if (offer && !["active", "withdrawn"].includes(offer.status)) return data({ errors: { form: "Bu teklif artık değiştirilemez." } as Errors }, 400);

  const errors: Errors = {};
  const price = Number(String(form.get("price") ?? "").replace(/\./g, "").replace(",", "."));
  if (!Number.isFinite(price) || price < 1 || price > 100_000_000) errors.price = "Geçerli bir fiyat yaz.";
  const daysRaw = String(form.get("deliveryDays") ?? "").trim();
  const deliveryDays = daysRaw ? Number(daysRaw) : null;
  if (deliveryDays != null && (!Number.isInteger(deliveryDays) || deliveryDays < 0 || deliveryDays > 365)) errors.deliveryDays = "0 ile 365 arasında bir gün sayısı yaz.";
  const message = String(form.get("message") ?? "").trim();
  if (message.length < 20) errors.message = "Müşteriye işi nasıl yapacağını birkaç cümleyle anlat (en az 20 karakter).";
  else if (message.length > 2000) errors.message = "Mesaj en fazla 2000 karakter olabilir.";
  else if (hasContactInfo(message)) errors.message = "Teklife telefon ya da e-posta yazma. Müşteri teklifini kabul edince iletişim bilgileriniz karşılıklı paylaşılır.";
  const validDays = [7, 15, 30].includes(Number(form.get("validDays"))) ? Number(form.get("validDays")) : 15;
  const file = form.get("file");
  let fileKey = offer?.fileKey ?? null;
  if (file instanceof File && file.size > 0) {
    const up = await uploadFile(file, `private/teklif/${row.r.id}/${company.id}/`);
    if (!up.ok) errors.file = up.error;
    else {
      await deleteFile(fileKey);
      fileKey = up.key;
    }
  }
  if (Object.keys(errors).length) return data({ errors }, 400);

  const values = { price: Math.round(price * 100), vatIncluded: form.get("vatIncluded") === "on", deliveryDays, message, fileKey, validUntil: new Date(Date.now() + validDays * 86400_000), status: "active" as const, updatedAt: new Date() };
  if (offer) {
    await db.update(offers).set(values).where(eq(offers.id, offer.id));
    if (offer.status === "withdrawn") await db.update(requests).set({ offerCount: sql`${requests.offerCount} + 1` }).where(eq(requests.id, row.r.id));
  } else {
    await db.insert(offers).values({ id: crypto.randomUUID(), requestId: row.r.id, companyId: company.id, ...values });
    await db.update(requests).set({ offerCount: sql`${requests.offerCount} + 1` }).where(eq(requests.id, row.r.id));
  }
  await notify(
    row.r.userId,
    offer ? "offer_updated" : "new_offer",
    { title: offer ? `${company.title} teklifini güncelledi` : `Yeni teklif: ${tl(values.price)}`, text: `${company.title}, "${row.service.name}" talebine ${tl(values.price)} teklif verdi.`, url: `/taleplerim/${row.r.id}` },
    { email: true, origin, button: "Teklifleri karşılaştır" },
  );
  void user;
  return redirect(`/firma/talepler/${row.r.id}?gonderildi=1`);
}

export default function FirmaTalep({ loaderData: d, actionData }: Route.ComponentProps) {
  const nav = useNavigation();
  const busy = nav.state === "submitting";
  const e = (actionData && "errors" in actionData ? actionData.errors : {}) as Errors;
  const r = d.r;
  const sent = typeof window !== "undefined" && new URLSearchParams(location.search).has("gonderildi");
  const when = /^\d{4}-\d{2}-\d{2}$/.test(r.neededDate ?? "") ? dateTr(r.neededDate!) : r.neededDate;
  const editable = r.open && (!d.offer || ["active", "withdrawn"].includes(d.offer.status));
  const input = "w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 md:py-14">
      <Link to="/firma/talepler" className="text-sm text-slate-500 hover:text-brand-700">← İş fırsatları</Link>
      <div className="mt-4 grid gap-6 md:grid-cols-[1fr_380px]">
        <section className="rounded-3xl bg-white p-6 ring-1 ring-slate-200/70 md:p-8">
          <p className="text-sm font-semibold text-brand-700">{r.service}</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink">{r.place}</h1>
          <p className="mt-1 text-sm text-slate-500">{d.customer.name} · {ago(r.createdAt)} · {r.offerCount} teklif</p>
          <dl className="mt-6 divide-y divide-slate-100 rounded-2xl bg-cream px-5 text-sm">
            {[...d.answerRows, ["Ne zaman", when ?? "-"], ["Bütçe", r.budgetMin || r.budgetMax ? `${r.budgetMin?.toLocaleString("tr-TR") ?? "?"} - ${r.budgetMax?.toLocaleString("tr-TR") ?? "?"} TL` : "Belirtilmedi"]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-slate-500">{k}</dt><dd className="text-right font-semibold text-ink">{v}</dd></div>
            ))}
          </dl>
          <h2 className="mt-6 font-bold text-ink">Müşterinin açıklaması</h2>
          <p className="mt-2 whitespace-pre-line text-slate-700">{r.description}</p>
          {d.photos.length > 0 && (
            <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-4">
              {d.photos.map((p) => <a key={p.id} href={p.url} target="_blank" rel="noreferrer" className="block aspect-square overflow-hidden rounded-xl ring-1 ring-slate-200"><img src={p.url} alt="" className="h-full w-full object-cover" /></a>)}
            </div>
          )}
          {d.offer?.status === "accepted" && (
            <div className="mt-6 rounded-2xl bg-emerald-50 p-5 ring-1 ring-emerald-200">
              <p className="font-bold text-emerald-900">Teklifin kabul edildi 🎉 Müşterinin iletişim bilgileri:</p>
              <p className="mt-2 text-emerald-900">{d.customer.name}<br />{d.customer.phone ?? "Telefon eklenmemiş"}<br />{d.customer.email}</p>
            </div>
          )}
          {d.review && (
            <div className="mt-6 rounded-2xl bg-cream p-5">
              <p className="font-bold text-ink">Müşterinin değerlendirmesi</p>
              <p className="mt-1 text-2xl text-accent-500">{"★".repeat(d.review.rating)}<span className="text-slate-300">{"★".repeat(5 - d.review.rating)}</span></p>
              {d.review.comment && <p className="mt-1 whitespace-pre-line text-slate-700">{d.review.comment}</p>}
              {d.review.reply ? (
                <p className="mt-3 rounded-xl bg-white p-3 text-sm text-slate-700"><b>Yanıtın:</b> {d.review.reply}</p>
              ) : (
                <Form method="post" className="mt-3 space-y-2">
                  <input type="hidden" name="intent" value="yanitla" />
                  <textarea name="reply" rows={2} maxLength={1000} required placeholder="Müşterine teşekkür et ya da yorumuna kısaca yanıt ver. Yanıtın firma sayfanda görünür." className={input} />
                  <button className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700">Yanıtla</button>
                </Form>
              )}
            </div>
          )}
          {d.offer && (
            <Link to={`/mesaj/${r.id}`} className="mt-6 inline-block rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white">💬 Müşteriyle mesajlaş</Link>
          )}
        </section>

        <aside>
          <div className="rounded-3xl bg-white p-6 ring-1 ring-slate-200/70 md:sticky md:top-24">
            {sent && <div className="mb-4"><Alert kind="success">Teklifin müşteriye iletildi. Müşteri cevap verince haber vereceğiz.</Alert></div>}
            {e.form && <div className="mb-4"><Alert>{e.form}</Alert></div>}
            {d.offer && d.offer.status !== "active" && d.offer.status !== "withdrawn" && (
              <div>
                <p className="text-sm text-slate-500">Teklifin</p>
                <p className="text-3xl font-extrabold text-ink">{d.offer.price.toLocaleString("tr-TR")} TL</p>
                <p className="mt-2 font-semibold">{d.offer.status === "accepted" ? "Kabul edildi" : "Müşteri başka bir teklifi seçti"}</p>
              </div>
            )}
            {editable ? (
              <Form method="post" encType="multipart/form-data" className="space-y-4">
                <h2 className="text-lg font-bold text-ink">{d.offer?.status === "active" ? "Teklifini güncelle" : "Teklif ver"}</h2>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-slate-700">Fiyat</span>
                  <div className="flex items-center rounded-xl border border-slate-200 px-4 focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-100">
                    <input name="price" inputMode="decimal" defaultValue={d.offer?.price ?? ""} placeholder="0" className="w-full py-3 text-lg font-bold outline-none" />
                    <span className="text-slate-500">TL</span>
                  </div>
                  {e.price && <span className="mt-1 block text-sm text-red-600">{e.price}</span>}
                </label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="vatIncluded" defaultChecked={d.offer?.vatIncluded ?? true} className="h-4 w-4 accent-brand-600" /> KDV dahil</label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block"><span className="mb-1.5 block text-sm font-semibold text-slate-700">Kaç günde biter?</span><input name="deliveryDays" type="number" min={0} defaultValue={d.offer?.deliveryDays ?? ""} className={input} />{e.deliveryDays && <span className="mt-1 block text-xs text-red-600">{e.deliveryDays}</span>}</label>
                  <label className="block"><span className="mb-1.5 block text-sm font-semibold text-slate-700">Geçerlilik</span><select name="validDays" defaultValue="15" className={input}><option value="7">7 gün</option><option value="15">15 gün</option><option value="30">30 gün</option></select></label>
                </div>
                <label className="block"><span className="mb-1.5 block text-sm font-semibold text-slate-700">Müşteriye mesajın</span>
                  <textarea name="message" rows={5} defaultValue={d.offer?.message ?? ""} placeholder="Fiyata neler dahil, işi nasıl yaparsın, ne zaman başlayabilirsin?" className={input} />
                  {e.message && <span className="mt-1 block text-sm text-red-600">{e.message}</span>}
                </label>
                <label className="block text-sm"><span className="mb-1.5 block font-semibold text-slate-700">Teklif dosyası <span className="font-normal text-slate-400">(isteğe bağlı, PDF ya da resim)</span></span><input type="file" name="file" accept="application/pdf,image/jpeg,image/png,image/webp" className="text-xs" />{e.file && <span className="mt-1 block text-red-600">{e.file}</span>}
                  {d.offer?.fileUrl && <a href={d.offer.fileUrl} target="_blank" rel="noreferrer" className="mt-1 block text-brand-700 underline">Yüklü dosyayı gör</a>}</label>
                <button disabled={busy} className="w-full rounded-full bg-accent-500 px-6 py-3.5 font-bold text-ink hover:brightness-95 disabled:opacity-60">{busy ? "Gönderiliyor…" : d.offer?.status === "active" ? "Teklifi güncelle" : "Teklifi gönder"}</button>
                <p className="text-center text-xs text-slate-500">Teklif vermek ücretsizdir. İletişim bilgilerin müşteri kabul edince paylaşılır.</p>
              </Form>
            ) : !d.offer ? (
              <p className="text-slate-600">Bu talep tekliflere kapandı.</p>
            ) : null}
            {d.offer?.status === "active" && (
              <Form method="post" className="mt-3" onSubmit={(ev) => { if (!confirm("Teklifini geri çekmek istiyor musun?")) ev.preventDefault(); }}>
                <input type="hidden" name="intent" value="geri-cek" />
                <button className="w-full text-sm font-semibold text-slate-500 hover:text-red-600">Teklifimi geri çek</button>
              </Form>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
