import { useEffect, useMemo, useState } from "react";
import { Turnstile } from "~/components/Turnstile";
import { TURNSTILE_ERROR, turnstileOk, turnstileSiteKey } from "~/lib/turnstile.server";
import { data, Form, Link, redirect, useActionData, useLocation, useNavigation } from "react-router";
import type { Route } from "./+types/talep-olustur";
import { and, asc, eq } from "drizzle-orm";
import { SITE } from "~/config";
import { companies, companyServices, districts, requestFiles, requests, users } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import { getServiceBySlug, listCities, listSectorsWithServices } from "~/lib/catalog.server";
import {
  createSession,
  createVerificationToken,
  getUser,
  hashPassword,
  isValidEmail,
  normalizeEmail,
  passwordProblem,
  recordAttempt,
  tooManyAttempts,
} from "~/lib/auth.server";
import { sendVerifyEmail } from "~/lib/email.server";
import { uploadFile } from "~/lib/files.server";
import { notifyNewRequest } from "~/lib/notify.server";
import { sendMetaEvent } from "~/lib/meta.server";
import { withEvent } from "~/lib/meta";
import { normalizeTr } from "~/lib/catalog";
import { descriptionProblem, questionsFor, wizardLabels, WHEN_OPTIONS, type Question } from "~/lib/questions";
import { pageUrl } from "~/lib/page-url";
import { Alert } from "~/components/Form";

const MAX_PHOTOS = 5;
const OPEN_DAYS = 14;

export function meta({ loaderData: data }: Route.MetaArgs) {
  const n = data && "service" in data && data.service ? data.service.name : null;
  return [{ title: `${n ? `${n} için ` : ""}teklif al | ${SITE.name}` }, { name: "robots", content: "noindex" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const slug = url.searchParams.get("hizmet");
  const user = await getUser(request);
  const userView = user ? { name: user.name, email: user.email, accountType: user.accountType } : null;
  const firm = await preferredFirm(url.searchParams.get("firma"));

  if (!slug) {
    const sectors = await listSectorsWithServices();
    const only = firm ? new Set(firm.serviceIds) : null;
    return {
      mode: "pick" as const,
      user: userView,
      firm: firm && { title: firm.title, slug: firm.slug },
      il: url.searchParams.get("il"),
      sectors: sectors
        .map((s) => ({ name: s.name, slug: s.slug, services: s.services.filter((v) => !only || only.has(v.id)).map((v) => ({ name: v.name, slug: v.slug })) }))
        .filter((s) => s.services.length),
    };
  }

  const found = await getServiceBySlug(slug);
  if (!found) throw redirect("/talep-olustur");
  const cityRows = await listCities();
  const distRows = await getDb().select().from(districts).orderBy(asc(districts.name));
  const citySlug = url.searchParams.get("il");
  return {
    mode: "form" as const,
    user: userView,
    service: { id: found.service.id, name: found.service.name, slug: found.service.slug },
    sector: { name: found.sector.name, slug: found.sector.slug },
    questions: questionsFor(found.service.slug, found.sector.slug),
    cities: cityRows.map((c) => ({ id: c.id, name: c.name, slug: c.slug })),
    districts: distRows.map((d) => [d.id, d.cityId, d.name] as [number, number, string]),
    presetCityId: cityRows.find((c) => c.slug === citySlug)?.id ?? null,
    turnstile: user ? null : turnstileSiteKey(),
    firm: firm && { title: firm.title, slug: firm.slug },
  };
}

/** "Teklif iste" bir firmanın sayfasından geldiyse o firma (yalnızca onaylıysa). */
async function preferredFirm(slug: string | null) {
  if (!slug) return null;
  const db = getDb();
  const c = await db.select({ id: companies.id, title: companies.title, slug: companies.slug, ownerUserId: companies.ownerUserId }).from(companies).where(and(eq(companies.slug, slug), eq(companies.status, "approved"))).get();
  if (!c) return null;
  const svc = await db.select({ id: companyServices.serviceId }).from(companyServices).where(eq(companyServices.companyId, c.id));
  return { ...c, serviceIds: svc.map((s) => s.id) };
}

type Errors = Partial<Record<string, string>>;

function cleanAnswers(qs: Question[], raw: unknown) {
  const out: Record<string, string | string[] | number> = {};
  const errors: Errors = {};
  const src = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  for (const q of qs) {
    const v = src[q.id];
    if (q.type === "single") {
      if (typeof v === "string" && q.options?.includes(v)) out[q.id] = v;
    } else if (q.type === "multi") {
      const arr = Array.isArray(v) ? v.filter((x) => typeof x === "string" && q.options?.includes(x)) : [];
      if (arr.length) out[q.id] = arr as string[];
    } else {
      const n = Number(v);
      if (v !== "" && v != null && Number.isFinite(n) && n >= 0 && n < 1e9) out[q.id] = Math.round(n);
    }
    if (q.required && out[q.id] == null) errors[`q_${q.id}`] = "Bu soruyu cevapla.";
  }
  return { out, errors };
}

export async function action({ request }: Route.ActionArgs) {
  const url = new URL(request.url);
  const found = await getServiceBySlug(url.searchParams.get("hizmet") ?? "");
  if (!found) return data({ errors: { form: "Hizmet bulunamadı." } as Errors }, 400);
  const form = await request.formData();
  if (String(form.get("website") ?? "") !== "") return data({ errors: { form: "Talep gönderilemedi." } as Errors }, 400);

  const db = getDb();
  const qs = questionsFor(found.service.slug, found.sector.slug);
  let rawAnswers: unknown = {};
  try {
    rawAnswers = JSON.parse(String(form.get("answers") ?? "{}"));
  } catch {}
  const { out: answers, errors } = cleanAnswers(qs, rawAnswers);

  const when = String(form.get("when") ?? "");
  const date = String(form.get("date") ?? "");
  if (!(WHEN_OPTIONS as readonly string[]).includes(when)) errors.when = "Ne zaman istediğini seç.";
  if (when === "Belirli bir tarihte") {
    const d = new Date(date);
    const today = new Date(new Date().toISOString().slice(0, 10));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(d.getTime()) || d < today) errors.when = "Bugünden sonraki bir tarih seç.";
  }

  const cityId = Number(form.get("cityId"));
  const districtId = Number(form.get("districtId")) || null;
  const cityOk = cityId ? await db.query.cities.findFirst({ where: (c, { eq }) => eq(c.id, cityId) }) : null;
  if (!cityOk) errors.city = "İl seç.";
  let districtName: string | null = null;
  if (districtId) {
    const d = await db.query.districts.findFirst({ where: (t, { eq }) => eq(t.id, districtId) });
    if (!d || d.cityId !== cityId) errors.city = "İlçe seçili ille uyuşmuyor.";
    else districtName = d.name;
  }

  const description = String(form.get("description") ?? "").trim();
  const dp = descriptionProblem(description);
  if (dp) errors.description = dp;

  const budgetMin = Number(form.get("budgetMin")) || null;
  const budgetMax = Number(form.get("budgetMax")) || null;
  if ((budgetMin && (budgetMin < 0 || budgetMin > 1e9)) || (budgetMax && (budgetMax < 0 || budgetMax > 1e9))) errors.budget = "Geçerli bir tutar yaz.";
  else if (budgetMin && budgetMax && budgetMin > budgetMax) errors.budget = "En az tutar, en çok tutardan büyük olamaz.";

  const photos = form.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  if (photos.length > MAX_PHOTOS) errors.photos = `En fazla ${MAX_PHOTOS} fotoğraf ekleyebilirsin.`;

  // Kullanıcı: giriş yapmışsa o, değilse burada hesap açılır.
  let user = await getUser(request);
  let newUser: { id: string; email: string; name: string; phone: string | null } | null = null;
  let password = "";
  if (!user) {
    const name = String(form.get("name") ?? "").trim().replace(/\s+/g, " ");
    const email = normalizeEmail(form.get("email"));
    const phone = String(form.get("phone") ?? "").replace(/[^\d]/g, "");
    password = String(form.get("password") ?? "");
    if (name.length < 3 || name.length > 80) errors.name = "Adını ve soyadını yaz (3-80 karakter).";
    if (!isValidEmail(email)) errors.email = "Geçerli bir e-posta adresi yaz.";
    if (phone && !/^0?5\d{9}$/.test(phone)) errors.phone = "Telefonu 05xx xxx xx xx biçiminde yaz ya da boş bırak.";
    const pw = passwordProblem(password);
    if (pw) errors.password = pw;
    if (form.get("kvkk") !== "on") errors.kvkk = "Devam etmek için aydınlatma metnini onaylaman gerekiyor.";
    if (!errors.email) {
      const exists = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
      if (exists.length) errors.email = "Bu e-postayla zaten bir hesap var. Önce giriş yap, talebin kaybolmaz.";
    }
    newUser = { id: crypto.randomUUID(), email, name, phone: phone ? (phone.startsWith("0") ? phone : `0${phone}`) : null };
  }

  if (Object.keys(errors).length) return data({ errors }, 400);

  const ip = request.headers.get("CF-Connecting-IP") ?? "yerel";
  if (!user && !(await turnstileOk(form, ip))) return data({ errors: { form: TURNSTILE_ERROR } as Errors }, 400);
  if (await tooManyAttempts(`talep:${ip}`, 10, 60)) return data({ errors: { form: "Çok fazla talep gönderildi. Bir saat sonra tekrar dene." } as Errors }, 429);
  await recordAttempt(`talep:${ip}`);

  let cookie: string | null = null;
  if (newUser) {
    await db.insert(users).values({
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      phone: newUser.phone,
      passwordHash: await hashPassword(password),
      accountType: "customer",
      kvkkAcceptedAt: new Date(),
      marketingConsent: form.get("marketing") === "on",
    });
    const token = await createVerificationToken(newUser.id, "email_verify");
    await sendVerifyEmail(request, newUser.email, newUser.name.split(" ")[0], token);
    cookie = await createSession(request, newUser.id);
    user = { id: newUser.id, name: newUser.name, email: newUser.email, accountType: "customer", role: "user", emailVerified: false };
  }

  const firm = await preferredFirm(url.searchParams.get("firma"));
  const id = crypto.randomUUID();
  const place = districtName ? `${districtName}, ${cityOk!.name}` : cityOk!.name;
  await db.insert(requests).values({
    id,
    userId: user!.id,
    serviceId: found.service.id,
    title: `${found.service.name} (${place})`,
    description,
    cityId,
    districtId,
    budgetMin,
    budgetMax,
    neededDate: when === "Belirli bir tarihte" ? date : when,
    deadlineAt: new Date(Date.now() + OPEN_DAYS * 86400_000),
    status: user!.emailVerified ? "open" : "pending_review",
    answersJson: JSON.stringify(answers),
    preferredCompanyId: firm && firm.ownerUserId !== user!.id ? firm.id : null,
  });

  for (const p of photos.slice(0, MAX_PHOTOS)) {
    const up = await uploadFile(p, `private/talep/${id}/`, { imagesOnly: true });
    if (up.ok) await db.insert(requestFiles).values({ id: crypto.randomUUID(), requestId: id, fileKey: up.key, name: p.name.slice(0, 120), size: p.size, mime: up.type });
  }

  if (user!.emailVerified) await notifyNewRequest(url.origin, id);
  const eventId = `talep-${id}`;
  await sendMetaEvent(request, { name: "Lead", eventId, email: user!.email, sourceUrl: pageUrl(request).href, customData: { content_name: found.service.slug } });
  return redirect(withEvent(`/taleplerim/${id}?yeni=1`, eventId), cookie ? { headers: { "Set-Cookie": cookie } } : undefined);
}

/* ------------------------------ Görünüm ------------------------------ */

export default function TalepOlustur({ loaderData }: Route.ComponentProps) {
  if (loaderData.mode === "pick") return <ServicePicker sectors={loaderData.sectors} firm={loaderData.firm} il={loaderData.il} />;
  return <Wizard {...loaderData} />;
}

function ServicePicker({ sectors, firm, il }: { sectors: { name: string; slug: string; services: { name: string; slug: string }[] }[]; firm: { title: string; slug: string } | null; il: string | null }) {
  const extra = `${firm ? `&firma=${firm.slug}` : ""}${il ? `&il=${il}` : ""}`;
  const [q, setQ] = useState("");
  const nq = normalizeTr(q);
  const list = sectors
    .map((s) => ({ ...s, services: nq ? s.services.filter((v) => normalizeTr(v.name).includes(nq) || normalizeTr(s.name).includes(nq)) : s.services }))
    .filter((s) => s.services.length);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:py-14">
      <p className="text-sm font-semibold text-brand-600">Adım 1</p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink">Hangi hizmete ihtiyacın var?</h1>
      {firm && <p className="mt-3 rounded-2xl bg-brand-50 px-4 py-3 text-sm text-brand-700">Talebin <b>{firm.title}</b>'e iletilecek. Aşağıda bu firmanın verdiği hizmetler var.</p>}
      <input
        autoFocus
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Örneğin: boya, nakliyat, web sitesi…"
        className="mt-6 w-full rounded-2xl border border-slate-200 bg-white px-5 py-4 text-lg outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
      />
      <div className="mt-8 space-y-8">
        {list.map((s) => (
          <section key={s.slug}>
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">{s.name}</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {s.services.map((v) => (
                <Link key={v.slug} to={`/talep-olustur?hizmet=${v.slug}${extra}`} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-ink hover:border-brand-500 hover:bg-brand-50">
                  {v.name}
                </Link>
              ))}
            </div>
          </section>
        ))}
        {!list.length && <p className="text-slate-500">Aradığın hizmeti bulamadık. Daha genel bir kelime dene.</p>}
      </div>
    </div>
  );
}

type FormData = Extract<Route.ComponentProps["loaderData"], { mode: "form" }>;

function Wizard({ user, service, sector, questions, cities, districts: dists, presetCityId, turnstile, firm }: FormData) {
  const nav = useNavigation();
  const busy = nav.state === "submitting";
  const [actionErrors, setActionErrors] = useState<Errors>({});
  const storeKey = `talep:${service.slug}`;
  const L = wizardLabels(sector.slug);

  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [when, setWhen] = useState("");
  const [date, setDate] = useState("");
  const [cityId, setCityId] = useState<number | "">(presetCityId ?? "");
  const [districtId, setDistrictId] = useState<number | "">("");
  const [description, setDescription] = useState("");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [step, setStep] = useState(0);
  const [touched, setTouched] = useState(false);
  const [photoCount, setPhotoCount] = useState(0);

  // Yarım kalan talep sayfa yenilenince kaybolmasın.
  useEffect(() => {
    try {
      const s = JSON.parse(sessionStorage.getItem(storeKey) ?? "null");
      if (s) {
        setAnswers(s.answers ?? {});
        setWhen(s.when ?? "");
        setDate(s.date ?? "");
        if (s.cityId) setCityId(s.cityId);
        setDistrictId(s.districtId ?? "");
        setDescription(s.description ?? "");
        setBudgetMin(s.budgetMin ?? "");
        setBudgetMax(s.budgetMax ?? "");
      }
    } catch {}
  }, [storeKey]);
  useEffect(() => {
    sessionStorage.setItem(storeKey, JSON.stringify({ answers, when, date, cityId, districtId, description, budgetMin, budgetMax }));
  }, [storeKey, answers, when, date, cityId, districtId, description, budgetMin, budgetMax]);

  const cityDistricts = useMemo(
    () => dists.filter((d) => d[1] === cityId).sort((a, b) => a[2].localeCompare(b[2], "tr")),
    [dists, cityId],
  );

  type Step = { key: string; title: string; problem: () => string | null; body: React.ReactNode };
  const steps: Step[] = [
    ...questions.map<Step>((q) => ({
      key: `q_${q.id}`,
      title: q.label,
      problem: () => (q.required && !(Array.isArray(answers[q.id]) ? answers[q.id].length : answers[q.id]) ? "Devam etmek için bir seçim yap." : null),
      body: <QuestionInput q={q} value={answers[q.id]} onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))} onPick={() => q.type === "single" && setTimeout(next, 180)} />,
    })),
    {
      key: "when",
      title: L?.when ?? "Ne zaman yapılsın?",
      problem: () => (!when ? "Bir seçenek seç." : when === "Belirli bir tarihte" && !date ? "Tarih seç." : null),
      body: (
        <div className="space-y-2.5">
          {WHEN_OPTIONS.map((o) => (
            <Choice key={o} active={when === o} onClick={() => { setWhen(o); if (o !== "Belirli bir tarihte") setTimeout(next, 180); }}>{o}</Choice>
          ))}
          {when === "Belirli bir tarihte" && (
            <input type="date" value={date} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setDate(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" />
          )}
        </div>
      ),
    },
    {
      key: "city",
      title: L?.place ?? "İş nerede yapılacak?",
      problem: () => (!cityId ? "İl seç." : null),
      body: (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-slate-700">İl</span>
            <select value={cityId} onChange={(e) => { setCityId(Number(e.target.value) || ""); setDistrictId(""); }} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3">
              <option value="">İl seç</option>
              {cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-slate-700">İlçe <span className="font-normal text-slate-400">(isteğe bağlı)</span></span>
            <select value={districtId} disabled={!cityId} onChange={(e) => setDistrictId(Number(e.target.value) || "")} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 disabled:bg-slate-50">
              <option value="">{cityId ? "İlçe seç" : "Önce il seç"}</option>
              {cityDistricts.map((d) => <option key={d[0]} value={d[0]}>{d[2]}</option>)}
            </select>
          </label>
        </div>
      ),
    },
    {
      key: "description",
      title: L?.description ?? "İşini birkaç cümleyle anlat",
      problem: () => descriptionProblem(description),
      body: (
        <div>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={6}
            maxLength={3000}
            placeholder={L?.example ?? `Örnek: ${service.name} için teklif almak istiyorum. Ölçüler, mevcut durum, özel istekler…`}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
          />
          <p className="mt-1 text-right text-xs text-slate-400">{description.trim().length} / 3000</p>
          <label htmlFor="photos" className="mt-4 block cursor-pointer rounded-2xl border-2 border-dashed border-slate-200 p-5 text-center text-sm text-slate-600 hover:border-brand-400">
            <span className="font-semibold text-brand-700">📷 Fotoğraf ekle</span> (isteğe bağlı, en fazla {MAX_PHOTOS} adet, her biri 5 MB)
            {photoCount > 0 && <span className="mt-1 block font-semibold text-ink">{photoCount} fotoğraf seçildi</span>}
          </label>
          <p className="mt-2 text-xs text-slate-500">Telefon ya da e-posta yazma; iletişim bilgilerin yalnızca seçtiğin firmayla paylaşılır.</p>
        </div>
      ),
    },
    {
      key: "budget",
      title: "Aklında bir bütçe var mı?",
      problem: () => (budgetMin && budgetMax && Number(budgetMin) > Number(budgetMax) ? "En az tutar, en çok tutardan büyük olamaz." : null),
      body: (
        <div>
          <div className="grid grid-cols-2 gap-4">
            <MoneyInput label="En az" value={budgetMin} onChange={setBudgetMin} />
            <MoneyInput label="En çok" value={budgetMax} onChange={setBudgetMax} />
          </div>
          <p className="mt-3 text-sm text-slate-500">Bilmiyorsan boş bırak. Firmalar senin için fiyat çıkarır.</p>
        </div>
      ),
    },
  ];
  const totalSteps = steps.length + 1; // son adım: gönderim
  const isLast = step === steps.length;
  const cur = steps[step];
  const curProblem = cur ? cur.problem() : null;

  function next() {
    setTouched(false);
    setStep((s) => Math.min(s + 1, steps.length));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function tryNext() {
    if (cur && cur.problem()) return setTouched(true);
    next();
  }

  const cityName = cities.find((c) => c.id === cityId)?.name;
  const distName = dists.find((d) => d[0] === districtId)?.[2];

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 md:py-12">
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold text-brand-700">{service.name}</span>
        <Link to={firm ? `/talep-olustur?firma=${firm.slug}` : "/talep-olustur"} className="text-slate-500 hover:text-brand-700">Hizmeti değiştir</Link>
      </div>
      {firm && <p className="mt-3 rounded-2xl bg-brand-50 px-4 py-3 text-sm text-brand-700">Talebin önce <b>{firm.title}</b>'e iletilecek. Bölgendeki diğer onaylı firma ve ustalar da teklif verebilir, karşılaştırıp seçersin.</p>}
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100" aria-label={`Adım ${step + 1} / ${totalSteps}`}>
        <div className="h-full rounded-full bg-gradient-to-r from-brand-600 to-brand-500 transition-all" style={{ width: `${((step + 1) / totalSteps) * 100}%` }} />
      </div>
      <p className="mt-2 text-xs text-slate-500">Adım {step + 1} / {totalSteps}</p>

      <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 md:p-8">
        {!isLast && cur ? (
          <>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink">{cur.title}</h1>
            <div className="mt-6">{cur.body}</div>
            {((touched && curProblem) || actionErrors[cur.key]) && <p className="mt-4 text-sm text-red-600">{(touched && curProblem) || actionErrors[cur.key]}</p>}
          </>
        ) : (
          <FinalStep
            user={user}
            errors={actionErrors}
            summary={[
              ["Hizmet", service.name],
              ...questions.filter((q) => answers[q.id] && String(answers[q.id]).length).map((q) => [q.label, Array.isArray(answers[q.id]) ? (answers[q.id] as string[]).join(", ") : `${answers[q.id]}${q.unit ? ` ${q.unit}` : ""}`] as [string, string]),
              ["Ne zaman", when === "Belirli bir tarihte" ? new Date(date).toLocaleDateString("tr-TR") : when],
              ["Yer", distName ? `${distName}, ${cityName}` : cityName ?? ""],
              ["Fotoğraf", photoCount ? `${photoCount} adet` : "Yok"],
              ["Bütçe", budgetMin || budgetMax ? `${budgetMin ? fmt(budgetMin) : "?"} - ${budgetMax ? fmt(budgetMax) : "?"} TL` : "Belirtilmedi"],
            ]}
            description={description}
          />
        )}

        <Form id="talep-form" method="post" encType="multipart/form-data" className={isLast ? "mt-6" : "hidden"} onSubmit={() => sessionStorage.removeItem(storeKey)}>
          <input type="hidden" name="answers" value={JSON.stringify(answers)} />
          <input type="hidden" name="when" value={when} />
          <input type="hidden" name="date" value={date} />
          <input type="hidden" name="cityId" value={cityId} />
          <input type="hidden" name="districtId" value={districtId} />
          <input type="hidden" name="description" value={description} />
          <input type="hidden" name="budgetMin" value={budgetMin} />
          <input type="hidden" name="budgetMax" value={budgetMax} />
          <input id="photos" type="file" name="photos" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(e) => setPhotoCount(e.target.files?.length ?? 0)} />
          <div className="hidden" aria-hidden><label>Web sitesi<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
          {!user && <GuestFields errors={actionErrors} />}
          {!user && isLast && <Turnstile siteKey={turnstile} resetOn={actionErrors} />}
          <button type="submit" disabled={busy} className="mt-6 w-full rounded-full bg-accent-500 px-6 py-4 text-lg font-bold text-ink shadow-sm transition hover:brightness-95 disabled:opacity-60">
            {busy ? "Talebin gönderiliyor…" : "Talebimi gönder, teklifler gelsin"}
          </button>
          <p className="mt-3 text-center text-xs text-slate-500">Ücretsizdir. Hiçbir teklifi kabul etmek zorunda değilsin.</p>
        </Form>
        <ActionErrorsBridge onErrors={setActionErrors} onJump={(k) => {
          const i = steps.findIndex((s) => s.key === k || (k === "description" && s.key === "description") || (k === "budget" && s.key === "budget") || (k === "photos" && s.key === "description"));
          if (i >= 0) { setStep(i); setTouched(true); }
        }} />

        {!isLast && (
          <div className="mt-8 flex items-center justify-between">
            <button type="button" onClick={() => { setTouched(false); setStep((s) => Math.max(0, s - 1)); }} disabled={step === 0} className="rounded-full px-5 py-2.5 font-semibold text-slate-600 hover:bg-slate-100 disabled:invisible">← Geri</button>
            <button type="button" onClick={tryNext} className="rounded-full bg-brand-600 px-7 py-3 font-semibold text-white hover:bg-brand-700">
              {steps[step]?.key === "budget" && !budgetMin && !budgetMax ? "Bilmiyorum, devam" : "Devam"} →
            </button>
          </div>
        )}
        {isLast && (
          <button type="button" onClick={() => setStep(steps.length - 1)} className="mt-4 text-sm font-semibold text-slate-500 hover:text-brand-700">← Geri dön ve düzenle</button>
        )}
      </div>
      <p className="mt-6 text-center text-xs text-slate-400">{sector.name} · Talebin {OPEN_DAYS} gün boyunca tekliflere açık kalır.</p>
    </div>
  );
}

function ActionErrorsBridge({ onErrors, onJump }: { onErrors: (e: Errors) => void; onJump: (k: string) => void }) {
  const ad = useActionData() as { errors?: Errors } | undefined;
  useEffect(() => {
    const e = ad?.errors ?? {};
    onErrors(e);
    const stepKeys = Object.keys(e).filter((k) => k.startsWith("q_") || ["when", "city", "description", "budget", "photos"].includes(k));
    if (stepKeys.length) onJump(stepKeys[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ad]);
  return null;
}

function FinalStep({ user, errors, summary, description }: { user: FormData["user"]; errors: Errors; summary: [string, string][]; description: string }) {
  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">Son adım: talebini kontrol et</h1>
      {errors.form && <div className="mt-4"><Alert>{errors.form}</Alert></div>}
      <dl className="mt-5 divide-y divide-slate-100 rounded-2xl bg-cream px-5 text-sm">
        {summary.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-2.5">
            <dt className="text-slate-500">{k}</dt>
            <dd className="text-right font-semibold text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 whitespace-pre-line rounded-2xl border border-slate-100 p-4 text-sm text-slate-700">{description}</p>
      {user ? (
        <p className="mt-5 text-sm text-slate-600">Talep <b>{user.name}</b> ({user.email}) hesabıyla gönderilecek.</p>
      ) : (
        <p className="mt-6 font-semibold text-ink">Tekliflerin sana ulaşması için bilgilerini yaz. Hesabın da bu sırada açılır.</p>
      )}
    </div>
  );
}

function GuestFields({ errors }: { errors: Errors }) {
  const location = useLocation();
  const input = "w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100";
  const err = (k: string) => errors[k] && <p className="mt-1.5 text-sm text-red-600">{errors[k]}</p>;
  return (
    <div className="space-y-4">
      <label className="block"><span className="mb-1.5 block text-sm font-semibold text-slate-700">Adın soyadın</span><input name="name" autoComplete="name" className={input} />{err("name")}</label>
      <label className="block"><span className="mb-1.5 block text-sm font-semibold text-slate-700">E-posta</span><input name="email" type="email" autoComplete="email" className={input} />{err("email")}
        {errors.email?.includes("giriş") && <Link to={`/giris?sonra=${encodeURIComponent(location.pathname + location.search)}`} className="mt-1 inline-block text-sm font-semibold text-brand-700 hover:underline">Giriş yap →</Link>}
      </label>
      <label className="block"><span className="mb-1.5 block text-sm font-semibold text-slate-700">Cep telefonu <span className="font-normal text-slate-400">(isteğe bağlı)</span></span><input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="05xx xxx xx xx" className={input} />{err("phone")}
        <span className="mt-1 block text-xs text-slate-500">Numaran firmalara gösterilmez; yalnızca kabul ettiğin firmayla paylaşılır.</span></label>
      <label className="block"><span className="mb-1.5 block text-sm font-semibold text-slate-700">Şifre belirle</span><input name="password" type="password" autoComplete="new-password" className={input} />{err("password")}
        <span className="mt-1 block text-xs text-slate-500">Tekliflerini görmek için bu şifreyle giriş yapacaksın. En az 8 karakter, bir harf ve bir rakam.</span></label>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="kvkk" className="mt-0.5 h-4 w-4 accent-brand-600" />
        <span className="text-slate-600"><Link to="/kvkk" target="_blank" className="font-semibold text-brand-700 hover:underline">Aydınlatma metnini</Link> ve <Link to="/kullanim-kosullari" target="_blank" className="font-semibold text-brand-700 hover:underline">kullanım koşullarını</Link> okudum, kabul ediyorum.</span>
      </label>
      {err("kvkk")}
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="marketing" className="mt-0.5 h-4 w-4 accent-brand-600" />
        <span className="text-slate-600">Kampanyalardan e-postayla haberdar olmak istiyorum. (İsteğe bağlı)</span>
      </label>
      <p className="text-sm text-slate-500">Zaten üye misin? <Link to={`/giris?sonra=${encodeURIComponent(location.pathname + location.search)}`} className="font-semibold text-brand-700 hover:underline">Giriş yap</Link>, yazdıkların kaybolmaz.</p>
    </div>
  );
}

function QuestionInput({ q, value, onChange, onPick }: { q: Question; value: string | string[] | undefined; onChange: (v: string | string[]) => void; onPick: () => void }) {
  if (q.type === "number") {
    return (
      <div className="flex items-center gap-3">
        <input type="number" min={0} inputMode="numeric" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} className="w-48 rounded-xl border border-slate-200 px-4 py-3 text-lg" />
        {q.unit && <span className="text-slate-500">{q.unit}</span>}
        {!q.required && <span className="text-sm text-slate-400">(bilmiyorsan boş bırak)</span>}
      </div>
    );
  }
  const arr = Array.isArray(value) ? value : [];
  return (
    <div className="space-y-2.5">
      {q.type === "multi" && <p className="-mt-3 mb-3 text-sm text-slate-500">Birden fazla seçebilirsin.</p>}
      {q.options!.map((o) =>
        q.type === "single" ? (
          <Choice key={o} active={value === o} onClick={() => { onChange(o); onPick(); }}>{o}</Choice>
        ) : (
          <Choice key={o} multi active={arr.includes(o)} onClick={() => onChange(arr.includes(o) ? arr.filter((x) => x !== o) : [...arr, o])}>{o}</Choice>
        ),
      )}
    </div>
  );
}

function Choice({ active, multi, onClick, children }: { active: boolean; multi?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left font-medium transition ${active ? "border-brand-600 bg-brand-50 text-brand-900" : "border-slate-200 text-ink hover:border-slate-300"}`}
    >
      <span className={`flex h-5 w-5 shrink-0 items-center justify-center border-2 text-[11px] ${multi ? "rounded-md" : "rounded-full"} ${active ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300"}`}>{active ? "✓" : ""}</span>
      {children}
    </button>
  );
}

function MoneyInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</span>
      <div className="flex items-center rounded-xl border border-slate-200 px-4 focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-100">
        <input type="number" min={0} step={100} inputMode="numeric" value={value} onChange={(e) => onChange(e.target.value)} className="w-full py-3 outline-none" />
        <span className="text-slate-500">TL</span>
      </div>
    </label>
  );
}

function fmt(v: string) {
  return Number(v).toLocaleString("tr-TR");
}
