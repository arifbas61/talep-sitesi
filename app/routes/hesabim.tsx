import { data, Form, Link, useSearchParams } from "react-router";
import { UygulamaKarti } from "~/components/Uygulama";
import type { Route } from "./+types/hesabim";
import { and, eq, ne, sql } from "drizzle-orm";
import { SITE } from "~/config";
import { companies, requests, sessions, users } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import {
  createVerificationToken,
  hashPassword,
  passwordProblem,
  recordAttempt,
  requireUser,
  sha256,
  tooManyAttempts,
  verifyPassword,
} from "~/lib/auth.server";
import { sendVerifyEmail } from "~/lib/email.server";
import { Alert, Field, SubmitButton } from "~/components/Form";

export function meta() {
  return [{ title: `Hesabım | ${SITE.name}` }, { name: "robots", content: "noindex" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireUser(request);
  const db = getDb();
  const [rows, comp, reqCount] = await Promise.all([
    db.select({ phone: users.phone, createdAt: users.createdAt }).from(users).where(eq(users.id, user.id)),
    db.select({ status: companies.status, kind: companies.kind }).from(companies).where(eq(companies.ownerUserId, user.id)).get(),
    db.select({ n: sql<number>`count(*)` }).from(requests).where(eq(requests.userId, user.id)).get(),
  ]);
  return { user, phone: rows[0]?.phone ?? "", company: comp ?? null, requestCount: reqCount?.n ?? 0 };
}

function currentSessionToken(request: Request) {
  const m = (request.headers.get("Cookie") ?? "").match(/(?:^|;\s*)bt_oturum=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : "";
}

export async function action({ request }: Route.ActionArgs) {
  const user = await requireUser(request);
  const form = await request.formData();
  const intent = form.get("intent");
  const db = getDb();

  if (intent === "dogrulama") {
    if (user.emailVerified) return { ok: "E-postan zaten doğrulanmış.", intent };
    if (await tooManyAttempts(`dogrulama:${user.id}`, 3, 60)) {
      return data({ error: "Kısa sürede çok fazla bağlantı istedin. Biraz sonra tekrar dene.", intent }, 429);
    }
    await recordAttempt(`dogrulama:${user.id}`);
    const token = await createVerificationToken(user.id, "email_verify");
    const sent = await sendVerifyEmail(request, user.email, user.name.split(" ")[0], token);
    return sent
      ? { ok: `Doğrulama bağlantısını ${user.email} adresine gönderdik.`, intent }
      : data({ error: "E-posta şu an gönderilemedi. Lütfen biraz sonra tekrar dene.", intent }, 503);
  }

  if (intent === "profil") {
    const name = String(form.get("name") ?? "").trim().replace(/\s+/g, " ");
    const phone = String(form.get("phone") ?? "").replace(/[^\d+]/g, "");
    if (name.length < 3 || name.length > 80) return data({ error: "Adını ve soyadını yaz (3-80 karakter).", intent }, 400);
    if (phone && !/^(\+90|0)?5\d{9}$/.test(phone)) return data({ error: "Telefonu 05XX XXX XX XX biçiminde yaz.", intent }, 400);
    await db.update(users).set({ name, phone: phone || null }).where(eq(users.id, user.id));
    return { ok: "Bilgilerin kaydedildi.", intent };
  }

  if (intent === "sifre") {
    const current = String(form.get("current") ?? "");
    const next = String(form.get("password") ?? "");
    const rows = await db.select({ h: users.passwordHash }).from(users).where(eq(users.id, user.id));
    if (!(await verifyPassword(current, rows[0]?.h ?? null))) return data({ error: "Mevcut şifren hatalı.", intent }, 400);
    const p = passwordProblem(next);
    if (p) return data({ error: p, intent }, 400);
    await db.update(users).set({ passwordHash: await hashPassword(next) }).where(eq(users.id, user.id));
    // Bu cihaz dışındaki oturumları kapat.
    const keep = await sha256(currentSessionToken(request));
    await db.delete(sessions).where(and(eq(sessions.userId, user.id), ne(sessions.id, keep)));
    return { ok: "Şifren değiştirildi. Diğer cihazlardaki oturumların kapatıldı.", intent };
  }

  return data({ error: "Bilinmeyen işlem.", intent }, 400);
}

export default function Hesabim({ loaderData, actionData }: Route.ComponentProps) {
  const { user, phone, company, requestCount } = loaderData;
  const [params] = useSearchParams();
  const welcome = params.get("hosgeldin");
  const first = user.name.split(" ")[0];
  const isCompany = user.accountType === "company";
  const msg = (intent: string) =>
    actionData?.intent === intent ? (
      "error" in actionData && actionData.error ? <Alert>{actionData.error}</Alert> : "ok" in actionData && actionData.ok ? <Alert kind="success">{actionData.ok}</Alert> : null
    ) : null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-brand-600">{isCompany ? "Hizmet veren hesabı" : "Talep sahibi hesabı"}</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink">{welcome ? `Hoş geldin, ${first}!` : `Merhaba, ${first}`}</h1>
        </div>
        <div className="flex gap-2">
        {user.role === "admin" && <Link to="/yonetim" className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">Yönetim</Link>}
        <Form method="post" action="/cikis">
          <button className="rounded-full px-4 py-2 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-white">Çıkış yap</button>
        </Form>
        </div>
      </div>

      {!user.emailVerified && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-accent-500/15 px-5 py-4 ring-1 ring-accent-500/40">
          <p className="text-sm text-ink">
            <b>E-postanı doğrula.</b> {user.email} adresine bir bağlantı gönderdik. {isCompany ? "Teklif verebilmek" : "Talebinin firmalara iletilmesi"} için doğrulama gerekiyor.
          </p>
          <Form method="post">
            <input type="hidden" name="intent" value="dogrulama" />
            <button className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-black">Bağlantıyı tekrar gönder</button>
          </Form>
          {msg("dogrulama") && <div className="w-full">{msg("dogrulama")}</div>}
        </div>
      )}

      {/* Sıradaki adım */}
      <div className="mt-6 overflow-hidden rounded-3xl bg-brand-700 text-white">
        <div className="flex flex-wrap items-center justify-between gap-6 p-7 md:p-9">
          <div className="max-w-lg">
            <p className="text-sm font-semibold text-accent-500">Sıradaki adım</p>
            <h2 className="mt-1 text-2xl font-extrabold">
              {!isCompany
                ? requestCount ? "Taleplerini takip et" : "İlk talebini oluştur"
                : company?.status === "approved" ? "Bölgendeki işlere teklif ver"
                : company?.status === "pending" ? "Profilin inceleniyor"
                : "Profilini tamamla"}
            </h2>
            <p className="mt-2 text-white/75">
              {!isCompany
                ? "Ne yaptırmak istediğini seç, birkaç soruyu yanıtla. Bölgendeki onaylı firma ve ustalar sana teklif göndersin."
                : company?.status === "approved" ? "Hizmet verdiğin alan ve illerdeki açık talepler İş fırsatları sayfasında. Yeni talep açılınca e-postayla da haber veriyoruz."
                : company?.status === "pending" ? "Genellikle 1 iş günü içinde sonuçlanır. Bu sırada bölgendeki açık talepleri İş fırsatları sayfasında görebilirsin."
                : company?.kind === "individual" ? "Hizmet verdiğin alanları ve illeri ekleyip onaya gönder; onaylanınca taleplere teklif vermeye başlarsın."
                : "Bilgilerini, hizmet verdiğin alanları ve illeri ekle. Firmaysan vergi levhanı yükle, bireysel ustaysan gerek yok. Onaylanınca teklif vermeye başlarsın."}
            </p>
          </div>
          {isCompany ? (
            <div className="flex flex-wrap gap-3">
              <Link to="/hesabim/firma" className="rounded-full bg-accent-500 px-6 py-3 font-semibold text-ink hover:brightness-95">Hizmet veren profilim</Link>
              <Link to="/firma/talepler" className="rounded-full px-6 py-3 font-semibold text-white ring-1 ring-white/40 hover:bg-white/10">İş fırsatları</Link>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              <Link to="/talep-olustur" className="rounded-full bg-accent-500 px-6 py-3 font-semibold text-ink hover:brightness-95">Talep oluştur</Link>
              <Link to="/taleplerim" className="rounded-full px-6 py-3 font-semibold text-white ring-1 ring-white/40 hover:bg-white/10">Taleplerim</Link>
            </div>
          )}
        </div>
        <div className="border-t border-white/15 px-7 py-4 text-sm text-white/80 md:px-9">
          {isCompany ? (
            <>Senin de yaptırmak istediğin bir iş mi var? <Link to="/talep-olustur" className="font-semibold text-accent-500 hover:underline">Talep oluştur</Link>{requestCount > 0 && <> · <Link to="/taleplerim" className="font-semibold text-accent-500 hover:underline">Taleplerim ({requestCount})</Link></>}</>
          ) : (
            <>Bir işte usta ya da firma mısın? Aynı hesapla <Link to="/hesabim/firma" className="font-semibold text-accent-500 hover:underline">hizmet veren olarak da katıl →</Link></>
          )}
        </div>
      </div>

      <UygulamaKarti girisli className="mt-6" />

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className="rounded-3xl bg-white p-6 ring-1 ring-slate-200/70 md:p-7">
          <h2 className="text-lg font-bold text-ink">Bilgilerim</h2>
          <Form method="post" className="mt-5 space-y-4">
            <input type="hidden" name="intent" value="profil" />
            {msg("profil")}
            <Field label="Adın soyadın" name="name" defaultValue={user.name} autoComplete="name" required />
            <Field label="E-posta" name="email_ro" value={user.email} readOnly disabled hint={user.emailVerified ? "Doğrulandı ✓" : "Henüz doğrulanmadı"} />
            <Field label="Cep telefonu" name="phone" type="tel" inputMode="tel" defaultValue={phone} placeholder="05XX XXX XX XX" autoComplete="tel" hint="Numaran yalnızca senin izin verdiğin firmalarla paylaşılır." />
            <SubmitButton pendingText="Kaydediliyor…">Kaydet</SubmitButton>
          </Form>
        </section>

        <section className="rounded-3xl bg-white p-6 ring-1 ring-slate-200/70 md:p-7">
          <h2 className="text-lg font-bold text-ink">Şifre değiştir</h2>
          <Form method="post" className="mt-5 space-y-4">
            <input type="hidden" name="intent" value="sifre" />
            {msg("sifre")}
            <Field label="Mevcut şifre" name="current" type="password" autoComplete="current-password" required />
            <Field label="Yeni şifre" name="password" type="password" autoComplete="new-password" hint="En az 8 karakter, bir harf ve bir rakam." required />
            <SubmitButton pendingText="Kaydediliyor…">Şifremi değiştir</SubmitButton>
          </Form>
        </section>
      </div>
    </div>
  );
}
