import { useState } from "react";
import { Turnstile } from "~/components/Turnstile";
import { TURNSTILE_ERROR, turnstileOk, turnstileSiteKey } from "~/lib/turnstile.server";
import { data, Form, Link, redirect } from "react-router";
import { sendMetaEvent } from "~/lib/meta.server";
import { withEvent } from "~/lib/meta";
import type { Route } from "./+types/kayit";
import { eq } from "drizzle-orm";
import { SITE } from "~/config";
import { users } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import {
  createSession,
  createVerificationToken,
  getUser,
  hashPassword,
  isValidEmail,
  normalizeEmail,
  passwordProblem,
  recordAttempt,
  safeRedirect,
  tooManyAttempts,
} from "~/lib/auth.server";
import { sendVerifyEmail } from "~/lib/email.server";
import { Alert, AuthCard, Field, SubmitButton } from "~/components/Form";
import { pageUrl } from "~/lib/page-url";
import { SocialLogin } from "~/components/SocialLogin";
import { enabledProviders } from "~/lib/oauth.server";

export function meta() {
  return [{ title: `Ücretsiz üye ol | ${SITE.name}` }, { name: "robots", content: "noindex" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  if (await getUser(request)) {
    const s = new URL(request.url).searchParams.get("sonra");
    throw redirect(s && s.startsWith("/") && !s.startsWith("//") ? s : "/hesabim");
  }
  const url = new URL(request.url);
  return { tur: url.searchParams.get("tur") === "firma" ? "company" : "customer", sonra: url.searchParams.get("sonra"), providers: enabledProviders(), turnstile: turnstileSiteKey() };
}

type Errors = Partial<Record<"name" | "email" | "password" | "kvkk" | "form", string>>;

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  const name = String(form.get("name") ?? "").trim().replace(/\s+/g, " ");
  const email = normalizeEmail(form.get("email"));
  const password = String(form.get("password") ?? "");
  const accountType = form.get("accountType") === "company" ? "company" : "customer";
  const kvkk = form.get("kvkk") === "on";
  const marketing = form.get("marketing") === "on";
  const values = { name, email, accountType };

  // Botlar için gizli alan: dolu gelirse sessizce reddet.
  if (String(form.get("website") ?? "") !== "") return data({ errors: { form: "Kayıt yapılamadı." } as Errors, values }, 400);

  const errors: Errors = {};
  if (name.length < 3 || name.length > 80) errors.name = "Adını ve soyadını yaz (3-80 karakter).";
  if (!isValidEmail(email)) errors.email = "Geçerli bir e-posta adresi yaz.";
  const pw = passwordProblem(password);
  if (pw) errors.password = pw;
  if (!kvkk) errors.kvkk = "Devam etmek için aydınlatma metnini okuyup onaylaman gerekiyor.";
  if (Object.keys(errors).length) return data({ errors, values }, 400);

  const ip = request.headers.get("CF-Connecting-IP") ?? "yerel";
  if (!(await turnstileOk(form, ip))) return data({ errors: { form: TURNSTILE_ERROR } as Errors, values }, 400);
  if (await tooManyAttempts(`kayit:${ip}`, 10, 60)) {
    return data({ errors: { form: "Çok fazla deneme yapıldı. Lütfen bir saat sonra tekrar dene." } as Errors, values }, 429);
  }
  await recordAttempt(`kayit:${ip}`);

  const db = getDb();
  const exists = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (exists.length) {
    return data({ errors: { email: "Bu e-posta ile zaten bir hesap var. Giriş yapmayı dene." } as Errors, values }, 400);
  }

  const id = crypto.randomUUID();
  await db.insert(users).values({
    id,
    email,
    name,
    passwordHash: await hashPassword(password),
    accountType,
    kvkkAcceptedAt: new Date(),
    marketingConsent: marketing,
  });

  const token = await createVerificationToken(id, "email_verify");
  await sendVerifyEmail(request, email, name.split(" ")[0], token);

  const cookie = await createSession(request, id);
  const next = accountType === "company" ? "/hesabim?hosgeldin=firma" : safeRedirect(form.get("sonra"), "/hesabim?hosgeldin=1");
  const eventId = `kayit-${id}`;
  await sendMetaEvent(request, { name: "CompleteRegistration", eventId, email, sourceUrl: pageUrl(request).href, customData: { content_name: accountType === "company" ? "hizmet veren" : "hizmet alan" } });
  return redirect(next.includes("hosgeldin=") ? withEvent(next, eventId) : next, { headers: { "Set-Cookie": cookie } });
}

const types = [
  { v: "customer", t: "Hizmet almak istiyorum", d: "Talep oluşturup teklif toplayacağım", icon: "📝" },
  { v: "company", t: "Hizmet veriyorum", d: "Firmam ya da kendi adıma teklif vereceğim", icon: "🧰" },
] as const;

export default function Kayit({ loaderData, actionData }: Route.ComponentProps) {
  const e = (actionData?.errors ?? {}) as Errors;
  const v = actionData?.values;
  const [type, setType] = useState<string>(v?.accountType ?? loaderData.tur);

  return (
    <AuthCard
      title="Ücretsiz üye ol"
      subtitle="Bir dakikada hesabını aç."
      footer={<>Zaten üye misin? <Link to="/giris" className="font-semibold text-brand-700 hover:underline">Giriş yap</Link></>}
    >
      <Form method="post" className="space-y-5" noValidate>
        {e.form && <Alert>{e.form}</Alert>}
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-slate-700">Ne yapmak istiyorsun?</legend>
          <div className="grid grid-cols-2 gap-3">
            {types.map((o) => (
              <label
                key={o.v}
                className={`cursor-pointer rounded-2xl border-2 p-3.5 transition ${type === o.v ? "border-brand-600 bg-brand-50" : "border-slate-200 hover:border-slate-300"}`}
              >
                <input type="radio" name="accountType" value={o.v} checked={type === o.v} onChange={() => setType(o.v)} className="sr-only" />
                <span className="text-xl" aria-hidden>{o.icon}</span>
                <span className="mt-1 block text-sm font-bold text-ink">{o.t}</span>
                <span className="mt-0.5 block text-xs leading-snug text-slate-500">{o.d}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <SocialLogin providers={loaderData.providers} sonra={loaderData.sonra} tur={type} />
        <Field label={type === "company" ? "Yetkili adı soyadı" : "Adın soyadın"} name="name" autoComplete="name" defaultValue={v?.name} error={e.name} required />
        <Field label="E-posta" name="email" type="email" autoComplete="email" inputMode="email" defaultValue={v?.email} error={e.email} required />
        <Field label="Şifre" name="password" type="password" autoComplete="new-password" error={e.password} hint="En az 8 karakter, bir harf ve bir rakam." required />

        {/* Botları yakalamak için görünmez alan */}
        <div className="hidden" aria-hidden><label>Web sitesi<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        {loaderData.sonra && <input type="hidden" name="sonra" value={loaderData.sonra} />}

        <Turnstile siteKey={loaderData.turnstile} resetOn={actionData} />
        <div className="space-y-3 text-sm">
          <label className="flex items-start gap-3">
            <input type="checkbox" name="kvkk" className="mt-0.5 h-4 w-4 accent-brand-600" />
            <span className="text-slate-600">
              <Link to="/kvkk" target="_blank" className="font-semibold text-brand-700 hover:underline">Aydınlatma metnini</Link> ve{" "}
              <Link to="/kullanim-kosullari" target="_blank" className="font-semibold text-brand-700 hover:underline">kullanım koşullarını</Link> okudum, kabul ediyorum.
            </span>
          </label>
          {e.kvkk && <p className="text-red-600">{e.kvkk}</p>}
          <label className="flex items-start gap-3">
            <input type="checkbox" name="marketing" className="mt-0.5 h-4 w-4 accent-brand-600" />
            <span className="text-slate-600">Kampanya ve fırsatlardan e-postayla haberdar olmak istiyorum. (İsteğe bağlı)</span>
          </label>
        </div>

        <SubmitButton pendingText="Hesabın açılıyor…">Üye ol</SubmitButton>
      </Form>
    </AuthCard>
  );
}
