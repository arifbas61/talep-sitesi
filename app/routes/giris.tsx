import { data, Form, Link, redirect } from "react-router";
import type { Route } from "./+types/giris";
import { eq } from "drizzle-orm";
import { SITE } from "~/config";
import { users } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import { createSession, getUser, normalizeEmail, recordAttempt, safeRedirect, tooManyAttempts, verifyPassword } from "~/lib/auth.server";
import { Alert, AuthCard, Field, SubmitButton } from "~/components/Form";
import { SocialLogin } from "~/components/SocialLogin";
import { enabledProviders } from "~/lib/oauth.server";

export function meta() {
  return [{ title: `Giriş yap | ${SITE.name}` }, { name: "robots", content: "noindex" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  if (await getUser(request)) {
    const s = new URL(request.url).searchParams.get("sonra");
    throw redirect(s && s.startsWith("/") && !s.startsWith("//") ? s : "/hesabim");
  }
  const url = new URL(request.url);
  return { sonra: url.searchParams.get("sonra"), yenilendi: url.searchParams.has("yenilendi"), hata: url.searchParams.get("hata")?.slice(0, 200) ?? null, providers: enabledProviders() };
}

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  const email = normalizeEmail(form.get("email"));
  const password = String(form.get("password") ?? "");
  const ip = request.headers.get("CF-Connecting-IP") ?? "yerel";

  if (await tooManyAttempts(`giris:${email}`, 5, 15) || (await tooManyAttempts(`giris-ip:${ip}`, 30, 15))) {
    return data({ error: "Çok fazla hatalı deneme yapıldı. 15 dakika sonra tekrar dene ya da şifreni yenile.", email }, 429);
  }

  const rows = await getDb().select().from(users).where(eq(users.email, email)).limit(1);
  const user = rows[0];
  const ok = await verifyPassword(password, user?.passwordHash ?? null);
  if (!user || !ok) {
    await recordAttempt(`giris:${email}`);
    await recordAttempt(`giris-ip:${ip}`);
    return data({ error: "E-posta ya da şifre hatalı.", email }, 400);
  }
  if (user.status !== "active") {
    return data({ error: "Bu hesap şu an kullanıma kapalı. Destek ekibimize yazabilirsin.", email }, 403);
  }

  const cookie = await createSession(request, user.id);
  return redirect(safeRedirect(form.get("sonra")), { headers: { "Set-Cookie": cookie } });
}

export default function Giris({ loaderData, actionData }: Route.ComponentProps) {
  return (
    <AuthCard
      title="Tekrar hoş geldin"
      subtitle="Hesabına giriş yap."
      footer={<>Hesabın yok mu? <Link to="/kayit" className="font-semibold text-brand-700 hover:underline">Ücretsiz üye ol</Link></>}
    >
      {loaderData.hata && <div className="mb-5"><Alert>{loaderData.hata}</Alert></div>}
      <SocialLogin providers={loaderData.providers} sonra={loaderData.sonra} />
      <Form method="post" className="space-y-5">
        {loaderData.yenilendi && <Alert kind="success">Şifren yenilendi. Yeni şifrenle giriş yapabilirsin.</Alert>}
        {actionData?.error && <Alert>{actionData.error}</Alert>}
        <Field label="E-posta" name="email" type="email" autoComplete="email" inputMode="email" defaultValue={actionData?.email} required autoFocus />
        <div>
          <Field label="Şifre" name="password" type="password" autoComplete="current-password" required />
          <div className="mt-2 text-right">
            <Link to="/sifremi-unuttum" className="text-sm font-semibold text-brand-700 hover:underline">Şifremi unuttum</Link>
          </div>
        </div>
        {loaderData.sonra && <input type="hidden" name="sonra" value={loaderData.sonra} />}
        <SubmitButton pendingText="Giriş yapılıyor…">Giriş yap</SubmitButton>
      </Form>
    </AuthCard>
  );
}
