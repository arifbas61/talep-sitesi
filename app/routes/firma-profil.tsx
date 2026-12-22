import { useEffect, useMemo, useState } from "react";
import { data, Form, Link } from "react-router";
import type { Route } from "./+types/firma-profil";
import { and, eq } from "drizzle-orm";
import { SITE } from "~/config";
import { companies, companyDocuments, users } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import { requireUser } from "~/lib/auth.server";
import { listCities, listSectorsWithServices } from "~/lib/catalog.server";
import { normalizeTr } from "~/lib/catalog";
import {
  getCompanyByOwner,
  getCompanyExtras,
  isValidTckn,
  isValidVkn,
  missingSteps,
  setCompanyRegions,
  setCompanyServices,
  uniqueCompanySlug,
} from "~/lib/company.server";
import { deleteFile, fileUrl, uploadFile } from "~/lib/files.server";
import { Alert, Field, SubmitButton } from "~/components/Form";

export function meta() {
  return [{ title: `Firma profilim | ${SITE.name}` }, { name: "robots", content: "noindex" }];
}

/** Her üye hizmet veren profili açabilir; profil kaydedilince hesap hizmet veren moduna geçer (talepleri durur). */
async function requireCompanyUser(request: Request) {
  return requireUser(request);
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireCompanyUser(request);
  const [company, sectors, cities] = await Promise.all([getCompanyByOwner(user.id), listSectorsWithServices(), listCities()]);
  const extras = company ? await getCompanyExtras(company.id) : { serviceIds: [], cityIds: [], documents: [] };
  const missing = company ? missingSteps(company, extras) : ["Firma bilgileri", "Hizmet alanları", "Hizmet verilen iller", "Vergi levhası"];
  const hint = new URL(request.url).searchParams.get("hizmet");
  return {
    user,
    company: company && { ...company, logoUrl: fileUrl(company.logoKey) },
    serviceIds: extras.serviceIds,
    cityIds: extras.cityIds,
    documents: extras.documents.map((d) => ({ id: d.id, type: d.type, status: d.status, url: fileUrl(d.fileKey) })),
    missing,
    sectors: sectors.map((s) => ({ id: s.id, name: s.name, icon: s.icon, services: s.services.map((v) => ({ id: v.id, name: v.name, slug: v.slug })) })),
    cities: cities.map((c) => ({ id: c.id, name: c.name })),
    hint,
  };
}

type Result = { intent: string; ok?: string; error?: string; errors?: Record<string, string> };

export async function action({ request }: Route.ActionArgs) {
  const user = await requireCompanyUser(request);
  const form = await request.formData();
  const intent = String(form.get("intent") ?? "");
  const db = getDb();
  const company = await getCompanyByOwner(user.id);
  const editable = !company || ["draft", "rejected", "approved"].includes(company.status);
  const fail = (r: Omit<Result, "intent">, status = 400) => data<Result>({ intent, ...r }, status);

  if (intent === "bilgiler") {
    const kind: "business" | "individual" = form.get("kind") === "individual" ? "individual" : "business";
    const biz = kind === "business";
    const title = String(form.get("title") ?? "").trim().replace(/\s+/g, " ");
    const taxNo = biz ? String(form.get("taxNo") ?? "").replace(/\D/g, "") : "";
    const taxOffice = biz ? String(form.get("taxOffice") ?? "").trim() : "";
    const phone = String(form.get("phone") ?? "").replace(/[^\d+]/g, "");
    const website = String(form.get("website") ?? "").trim();
    const cityId = Number(form.get("cityId")) || null;
    const address = String(form.get("address") ?? "").trim();
    const foundedYear = Number(form.get("foundedYear")) || null;
    const about = String(form.get("about") ?? "").trim();

    const errors: Record<string, string> = {};
    if (title.length < 3 || title.length > 120) errors.title = biz ? "Firma unvanını yaz (3-120 karakter)." : "Profilinde görünecek adını yaz (3-120 karakter).";
    if (biz && !(isValidVkn(taxNo) || isValidTckn(taxNo))) errors.taxNo = "Geçerli bir vergi numarası (10 hane) ya da şahıs firması için T.C. kimlik numarası (11 hane) yaz.";
    if (biz && taxOffice.length < 2) errors.taxOffice = "Vergi dairesini yaz.";
    if (!/^(\+90|0)?[2-5]\d{9}$/.test(phone)) errors.phone = "Telefonu 0XXX XXX XX XX biçiminde yaz.";
    if (website && !/^https?:\/\/[^\s.]+\.[^\s]{2,}$/i.test(website)) errors.website = "Web adresi https:// ile başlamalı.";
    if (!cityId) errors.cityId = "Firmanın bulunduğu ili seç.";
    if (foundedYear && (foundedYear < 1900 || foundedYear > new Date().getFullYear())) errors.foundedYear = "Geçerli bir yıl yaz.";
    if (about.length > 1500) errors.about = "Tanıtım yazısı en fazla 1500 karakter olabilir.";
    if (Object.keys(errors).length) return fail({ errors, error: "Lütfen işaretli alanları düzelt." });

    const dup = biz ? await db.select({ id: companies.id }).from(companies).where(eq(companies.taxNo, taxNo)).limit(1) : [];
    if (dup.length && dup[0].id !== company?.id) return fail({ errors: { taxNo: "Bu vergi numarasıyla kayıtlı başka bir firma var. Destek ekibimize yaz." } });

    const values = { kind, title, taxNo, taxOffice, phone, website: website || null, cityId, address: address || null, foundedYear, about: about || null };
    if (user.accountType !== "company") await db.update(users).set({ accountType: "company" }).where(eq(users.id, user.id));
    if (!company) {
      await db.insert(companies).values({ id: crypto.randomUUID(), ownerUserId: user.id, slug: await uniqueCompanySlug(title), status: "draft", ...values });
    } else {
      if (!editable) return fail({ error: "Profilin incelemedeyken değişiklik yapılamaz." });
      const slug = company.title === title ? company.slug : await uniqueCompanySlug(title, company.id);
      // Onaylı firma vergi bilgisini değiştirirse yeniden onaya düşer.
      const reReview = company.status === "approved" && (company.taxNo !== taxNo || company.title !== title || company.kind !== kind);
      await db.update(companies).set({ ...values, slug, ...(reReview ? { status: "pending" as const, submittedAt: new Date() } : {}) }).where(eq(companies.id, company.id));
      if (reReview) return { intent, ok: "Unvan ya da vergi bilgisi değiştiği için profilin yeniden incelemeye alındı." };
    }
    return { intent, ok: biz ? "Firma bilgilerin kaydedildi." : "Bilgilerin kaydedildi." };
  }

  if (!company) return fail({ error: "Önce firma bilgilerini kaydet." });
  if (!editable) return fail({ error: "Profilin incelemedeyken değişiklik yapılamaz." });

  if (intent === "hizmetler") {
    const ids = form.getAll("service").map(Number).filter(Boolean);
    if (!ids.length) return fail({ error: "En az bir hizmet seç." });
    if (ids.length > 30) return fail({ error: "En fazla 30 hizmet seçebilirsin." });
    const n = await setCompanyServices(company.id, ids);
    return { intent, ok: `${n} hizmet alanı kaydedildi.` };
  }

  if (intent === "bolgeler") {
    const ids = form.get("tumu") === "on" ? (await listCities()).map((c) => c.id) : form.getAll("city").map(Number).filter(Boolean);
    if (!ids.length) return fail({ error: "En az bir il seç." });
    const n = await setCompanyRegions(company.id, ids);
    return { intent, ok: `${n} il kaydedildi.` };
  }

  if (intent === "logo") {
    const up = await uploadFile(form.get("file"), `public/logo/${company.id}/`, { imagesOnly: true });
    if (!up.ok) return fail({ error: up.error });
    await deleteFile(company.logoKey);
    await db.update(companies).set({ logoKey: up.key }).where(eq(companies.id, company.id));
    return { intent, ok: "Logon yüklendi." };
  }

  if (intent === "belge") {
    const type = form.get("type") === "activity_certificate" ? "activity_certificate" : form.get("type") === "other" ? "other" : "tax_certificate";
    const up = await uploadFile(form.get("file"), `private/belge/${company.id}/`);
    if (!up.ok) return fail({ error: up.error });
    const old = await db.select().from(companyDocuments).where(and(eq(companyDocuments.companyId, company.id), eq(companyDocuments.type, type)));
    for (const d of old) await deleteFile(d.fileKey);
    await db.delete(companyDocuments).where(and(eq(companyDocuments.companyId, company.id), eq(companyDocuments.type, type)));
    await db.insert(companyDocuments).values({ id: crypto.randomUUID(), companyId: company.id, type, fileKey: up.key });
    return { intent, ok: "Belgen yüklendi." };
  }

  if (intent === "onaya-gonder") {
    const extras = await getCompanyExtras(company.id);
    const missing = missingSteps(company, extras);
    if (missing.length) return fail({ error: `Eksikler var: ${missing.join(", ")}.` });
    await db.update(companies).set({ status: "pending", submittedAt: new Date(), rejectReason: null }).where(eq(companies.id, company.id));
    return { intent, ok: "Profilin incelemeye gönderildi. Genellikle 1 iş günü içinde sonuçlanır." };
  }

  return fail({ error: "Bilinmeyen işlem." });
}

const STATUS: Record<string, { t: string; d: string; cls: string }> = {
  none: { t: "Profilini oluştur", d: "Aşağıdaki bölümleri doldur, ardından onaya gönder.", cls: "bg-slate-100 text-slate-700" },
  draft: { t: "Taslak", d: "Eksikleri tamamla ve onaya gönder.", cls: "bg-slate-100 text-slate-700" },
  pending: { t: "İncelemede", d: "Bilgilerini ve belgeni kontrol ediyoruz. Sonucu e-postayla bildireceğiz.", cls: "bg-accent-500/20 text-ink" },
  approved: { t: "Onaylandı ✓", d: "Onay rozetin aktif. Hizmet verdiğin alanlardaki taleplere teklif verebilirsin.", cls: "bg-emerald-100 text-emerald-800" },
  rejected: { t: "Düzeltme gerekiyor", d: "Aşağıdaki nedeni düzeltip yeniden onaya gönder.", cls: "bg-red-100 text-red-700" },
  suspended: { t: "Askıya alındı", d: "Hesabınla ilgili bir sorun var. Destek ekibimize yaz.", cls: "bg-red-100 text-red-700" },
};

export default function FirmaProfil({ loaderData, actionData }: Route.ComponentProps) {
  const { company, sectors, cities, missing, documents } = loaderData;
  const r = actionData as Result | undefined;
  const errs = (r?.intent === "bilgiler" && r.errors) || {};
  const st = STATUS[company?.status ?? "none"];
  const locked = company?.status === "pending" || company?.status === "suspended";
  // Onaya gönder en altta; sonuç mesajı en üstte görünsün diye sayfa başına kaydır.
  useEffect(() => {
    if (r?.intent === "onaya-gonder" && r.ok) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [r]);
  const [kind, setKind] = useState<"business" | "individual">(company?.kind ?? "business");
  const biz = kind === "business";
  const steps = biz ? ["Firma bilgileri", "Hizmet alanları", "Hizmet verilen iller", "Vergi levhası"] : ["Firma bilgileri", "Hizmet alanları", "Hizmet verilen iller"];
  const stepLabel = (s: string) => (!biz && s === "Firma bilgileri" ? "Bilgilerin" : s);
  const msg = (intent: string) => (r?.intent === intent ? r.error ? <Alert>{r.error}</Alert> : r.ok ? <Alert kind="success">{r.ok}</Alert> : null : null);

  const hintId = useMemo(() => sectors.flatMap((s) => s.services).find((v) => v.slug === loaderData.hint)?.id, [sectors, loaderData.hint]);
  const [svc, setSvc] = useState<Set<number>>(() => new Set(loaderData.serviceIds.length ? loaderData.serviceIds : hintId ? [hintId] : []));
  const [q, setQ] = useState("");
  const [cty, setCty] = useState<Set<number>>(() => new Set(loaderData.cityIds));
  const toggle = (set: Set<number>, id: number) => {
    const n = new Set(set);
    n.has(id) ? n.delete(id) : n.add(id);
    return n;
  };
  const nq = normalizeTr(q);
  const taxDoc = documents.find((d) => d.type === (biz ? "tax_certificate" : "other"));

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:py-14">
      <Link to="/hesabim" className="text-sm font-semibold text-brand-700 hover:underline">← Hesabım</Link>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink">Hizmet veren profilim</h1>

      {/* Durum */}
      <div className="mt-6 rounded-3xl bg-white p-6 ring-1 ring-slate-200/70 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${st.cls}`}>{st.t}</span>
            <p className="mt-2 text-sm text-slate-600">{st.d}</p>
            {r?.intent === "onaya-gonder" && r.ok && <div className="mt-3"><Alert kind="success">{r.ok}</Alert></div>}
            {company?.status === "rejected" && company.rejectReason && <p className="mt-2 text-sm font-semibold text-red-700">Neden: {company.rejectReason}</p>}
          </div>
          {company?.status === "approved" && (
            <Link to={`/firma/${company.slug}`} className="rounded-full px-4 py-2 text-sm font-semibold text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50">Herkese açık profilim →</Link>
          )}
        </div>
        {!locked && company?.status !== "approved" && (
          <p className="mt-4 text-sm text-slate-500">Aşağıdaki adımları tamamla, sonra sayfanın en altından <a href="#onaya-gonder" className="font-semibold text-brand-700 hover:underline">onaya gönder ↓</a></p>
        )}
      </div>

      <fieldset disabled={locked} className="contents">
        {/* 1. Firma bilgileri */}
        <section className="mt-6 rounded-3xl bg-white p-6 ring-1 ring-slate-200/70 md:p-7">
          <h2 className="text-lg font-bold text-ink">1. {biz ? "Firma bilgileri" : "Bilgilerin"}</h2>
          <Form method="post" className="mt-5 grid gap-4 md:grid-cols-2">
            <input type="hidden" name="intent" value="bilgiler" />
            <div className="md:col-span-2">{msg("bilgiler")}</div>
            <fieldset className="md:col-span-2">
              <legend className="mb-2 text-sm font-semibold text-slate-700">Nasıl hizmet veriyorsun?</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {([
                  ["business", "🏢 Firma olarak", "Vergi levham var (şahıs ya da şirket)."],
                  ["individual", "🧑‍🔧 Bireysel olarak", "Usta, öğretmen, temizlikçi gibi kendi adıma çalışıyorum. Vergi levhası gerekmez."],
                ] as const).map(([v, t, d]) => (
                  <label key={v} className={`cursor-pointer rounded-2xl border-2 p-3.5 transition ${kind === v ? "border-brand-600 bg-brand-50" : "border-slate-200 hover:border-slate-300"}`}>
                    <input type="radio" name="kind" value={v} checked={kind === v} onChange={() => setKind(v)} className="sr-only" />
                    <span className="block text-sm font-bold text-ink">{t}</span>
                    <span className="mt-0.5 block text-xs leading-snug text-slate-500">{d}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="md:col-span-2">
              <Field key={kind} label={biz ? "Firma unvanı" : "Profilinde görünecek ad"} name="title" defaultValue={company?.title} error={errs.title} hint={biz ? "Vergi levhasındaki unvan. Şahıs firmasıysan adın soyadın." : "Örneğin \"Ahmet Usta\" ya da adın soyadın."} required />
            </div>
            {biz && <Field label="Vergi no / T.C. kimlik no" name="taxNo" inputMode="numeric" defaultValue={company?.taxNo} error={errs.taxNo} required />}
            {biz && <Field label="Vergi dairesi" name="taxOffice" defaultValue={company?.taxOffice} error={errs.taxOffice} required />}
            {!biz && <p className="rounded-xl bg-accent-500/15 px-4 py-3 text-sm text-ink md:col-span-2">Onaydan önce ekibimiz seni bu telefondan arayıp kısaca doğrulayacak. Profilinde "Onaylı usta" rozeti görünür.</p>}
            <Field label="Telefon" name="phone" type="tel" inputMode="tel" defaultValue={company?.phone ?? ""} placeholder="0XXX XXX XX XX" error={errs.phone} required />
            <Field label="Web sitesi (isteğe bağlı)" name="website" type="url" defaultValue={company?.website ?? ""} placeholder="https://" error={errs.website} />
            <div>
              <label htmlFor="f-cityId" className="mb-1.5 block text-sm font-semibold text-slate-700">Firmanın bulunduğu il</label>
              <select id="f-cityId" name="cityId" defaultValue={company?.cityId ?? ""} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100">
                <option value="">Seç</option>
                {cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              {errs.cityId && <p className="mt-1.5 text-sm text-red-600">{errs.cityId}</p>}
            </div>
            <Field label="Kuruluş yılı (isteğe bağlı)" name="foundedYear" inputMode="numeric" defaultValue={company?.foundedYear ?? ""} error={errs.foundedYear} />
            <div className="md:col-span-2">
              <Field label="Adres (isteğe bağlı)" name="address" defaultValue={company?.address ?? ""} />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="f-about" className="mb-1.5 block text-sm font-semibold text-slate-700">Firmanı tanıt (isteğe bağlı)</label>
              <textarea id="f-about" name="about" rows={4} maxLength={1500} defaultValue={company?.about ?? ""} placeholder="Kaç yıldır bu işi yapıyorsun, nelerde iyisin, müşterilerin seni neden tercih ediyor?" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100" />
              {errs.about && <p className="mt-1.5 text-sm text-red-600">{errs.about}</p>}
            </div>
            <div className="md:col-span-2 md:w-60"><SubmitButton pendingText="Kaydediliyor…">Bilgileri kaydet</SubmitButton></div>
          </Form>
        </section>

        {/* 2. Hizmetler */}
        <section className={`mt-6 rounded-3xl bg-white p-6 ring-1 ring-slate-200/70 md:p-7 ${!company ? "opacity-50" : ""}`}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-ink">2. Hangi işleri yapıyorsun?</h2>
              <p className="mt-1 text-sm text-slate-500">Seçtiğin hizmetlerde yeni talep açılınca haber vereceğiz. {svc.size} seçili.</p>
            </div>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Hizmet ara…" className="w-full rounded-full border border-slate-200 px-4 py-2 text-sm outline-none sm:w-auto focus:border-brand-500" />
          </div>
          <Form method="post" className="mt-5">
            <input type="hidden" name="intent" value="hizmetler" />
            {msg("hizmetler")}
            {[...svc].map((id) => <input key={id} type="hidden" name="service" value={id} />)}
            <div className="mt-3 max-h-[420px] space-y-5 overflow-y-auto pr-2">
              {sectors.map((s) => {
                const list = s.services.filter((v) => !nq || normalizeTr(v.name).includes(nq));
                if (!list.length) return null;
                return (
                  <div key={s.id}>
                    <p className="mb-2 text-sm font-bold text-slate-700">{s.icon} {s.name}</p>
                    <div className="flex flex-wrap gap-2">
                      {list.map((v) => {
                        const on = svc.has(v.id);
                        return (
                          <button type="button" key={v.id} onClick={() => setSvc(toggle(svc, v.id))} aria-pressed={on}
                            className={`rounded-full px-3 py-2 text-sm font-medium ring-1 md:py-1.5 transition ${on ? "bg-brand-600 text-white ring-brand-600" : "bg-white text-slate-700 ring-slate-200 hover:ring-slate-300"}`}>
                            {on ? "✓ " : ""}{v.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-5 md:w-60"><SubmitButton pendingText="Kaydediliyor…">Hizmetleri kaydet</SubmitButton></div>
          </Form>
        </section>

        {/* 3. Bölgeler */}
        <section className={`mt-6 rounded-3xl bg-white p-6 ring-1 ring-slate-200/70 md:p-7 ${!company ? "opacity-50" : ""}`}>
          <h2 className="text-lg font-bold text-ink">3. Hangi illerde hizmet veriyorsun?</h2>
          <p className="mt-1 text-sm text-slate-500">{cty.size === cities.length ? "Tüm Türkiye" : `${cty.size} il seçili`}</p>
          <Form method="post" className="mt-5">
            <input type="hidden" name="intent" value="bolgeler" />
            {msg("bolgeler")}
            {[...cty].map((id) => <input key={id} type="hidden" name="city" value={id} />)}
            <div className="mb-3 flex gap-2 text-sm">
              <button type="button" onClick={() => setCty(new Set(cities.map((c) => c.id)))} className="rounded-full px-3 py-1.5 font-semibold text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50">Tüm Türkiye</button>
              <button type="button" onClick={() => setCty(new Set())} className="rounded-full px-3 py-1.5 font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50">Temizle</button>
            </div>
            <div className="grid max-h-72 grid-cols-2 gap-1 overflow-y-auto pr-2 sm:grid-cols-3 md:grid-cols-4">
              {cities.map((c) => (
                <label key={c.id} className="flex items-center gap-2 rounded-lg px-1 py-2 text-sm hover:bg-slate-50 md:px-2 md:py-1.5">
                  <input type="checkbox" checked={cty.has(c.id)} onChange={() => setCty(toggle(cty, c.id))} className="h-4 w-4 accent-brand-600" />
                  {c.name}
                </label>
              ))}
            </div>
            <div className="mt-5 md:w-60"><SubmitButton pendingText="Kaydediliyor…">İlleri kaydet</SubmitButton></div>
          </Form>
        </section>

        {/* 4. Belgeler ve logo */}
        <section className={`mt-6 grid gap-6 md:grid-cols-2 ${!company ? "opacity-50" : ""}`}>
          <div className="rounded-3xl bg-white p-6 ring-1 ring-slate-200/70 md:p-7">
            <h2 className="text-lg font-bold text-ink">{biz ? "4. Vergi levhası" : "Ustalık belgesi ya da sertifika (isteğe bağlı)"}</h2>
            <p className="mt-1 text-sm text-slate-500">{biz ? "PDF ya da fotoğraf, en fazla 5 MB. Yalnızca ekibimiz görür." : "Varsa ustalık belgesi, kurs sertifikası ya da diploma. Onayı hızlandırır, yalnızca ekibimiz görür."}</p>
            {taxDoc && (
              <p className="mt-3 text-sm">
                <a href={taxDoc.url ?? "#"} target="_blank" rel="noreferrer" className="font-semibold text-brand-700 hover:underline">Yüklenen belgeyi gör</a>
                <span className="ml-2 text-slate-500">({taxDoc.status === "approved" ? "onaylandı" : taxDoc.status === "rejected" ? "reddedildi" : "kontrol bekliyor"})</span>
              </p>
            )}
            <Form method="post" encType="multipart/form-data" className="mt-4 space-y-3">
              <input type="hidden" name="intent" value="belge" />
              <input type="hidden" name="type" value={biz ? "tax_certificate" : "other"} />
              {msg("belge")}
              <input type="file" name="file" accept="application/pdf,image/jpeg,image/png,image/webp" required className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:font-semibold file:text-brand-700" />
              <SubmitButton pendingText="Yükleniyor…">{taxDoc ? "Belgeyi değiştir" : "Belgeyi yükle"}</SubmitButton>
            </Form>
          </div>
          <div className="rounded-3xl bg-white p-6 ring-1 ring-slate-200/70 md:p-7">
            <h2 className="text-lg font-bold text-ink">Logo (isteğe bağlı)</h2>
            <p className="mt-1 text-sm text-slate-500">Kare bir resim en iyi sonucu verir. JPG, PNG ya da WEBP.</p>
            {company?.logoUrl && <img src={company.logoUrl} alt="Firma logosu" className="mt-3 h-20 w-20 rounded-2xl object-cover ring-1 ring-slate-200" />}
            <Form method="post" encType="multipart/form-data" className="mt-4 space-y-3">
              <input type="hidden" name="intent" value="logo" />
              {msg("logo")}
              <input type="file" name="file" accept="image/jpeg,image/png,image/webp" required className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:font-semibold file:text-brand-700" />
              <SubmitButton pendingText="Yükleniyor…">{company?.logoUrl ? "Logoyu değiştir" : "Logo yükle"}</SubmitButton>
            </Form>
          </div>
        </section>
      </fieldset>

      {!locked && company?.status !== "approved" && (
        <section id="onaya-gonder" className="mt-6 scroll-mt-24 rounded-3xl bg-white p-6 ring-1 ring-slate-200/70 md:p-7">
          <h2 className="mb-4 text-lg font-bold text-ink">Son adım: onaya gönder</h2>
          <ol className={`grid gap-2 text-sm ${steps.length === 4 ? "sm:grid-cols-4" : "sm:grid-cols-3"}`}>
            {steps.map((s, i) => {
              const done = !missing.includes(s);
              return (
                <li key={s} className={`flex items-center gap-2 rounded-xl px-3 py-2 ${done ? "bg-emerald-50 text-emerald-800" : "bg-slate-50 text-slate-500"}`}>
                  <span className={`grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold ${done ? "bg-emerald-600 text-white" : "bg-slate-200"}`}>{done ? "✓" : i + 1}</span>
                  {stepLabel(s)}
                </li>
              );
            })}
          </ol>
          <Form method="post" className="mt-4 space-y-3">
            <input type="hidden" name="intent" value="onaya-gonder" />
            {r?.intent === "onaya-gonder" && r.error && <Alert>{r.error}</Alert>}
            <button disabled={missing.length > 0} className="rounded-full bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40">
              Onaya gönder
            </button>
            {missing.length > 0 && <span className="ml-3 text-sm text-slate-500">Önce eksikleri tamamla.</span>}
          </Form>
        </section>
      )}
    </div>
  );
}
