import { data, Form, Link, redirect } from "react-router";
import type { Route } from "./+types/sifre-yenile";
import { and, eq, gt, isNull } from "drizzle-orm";
import { SITE } from "~/config";
import { sessions, users, verificationTokens } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import { consumeVerificationToken, hashPassword, passwordProblem, sha256 } from "~/lib/auth.server";
import { Alert, AuthCard, Field, SubmitButton } from "~/components/Form";

export function meta() {
  return [{ title: `Yeni şifre belirle | ${SITE.name}` }, { name: "robots", content: "noindex" }];
}

/** Bağlantıyı açmak belirteci harcamaz; yalnızca geçerli mi diye bakar. */
export async function loader({ request }: Route.LoaderArgs) {
  const token = new URL(request.url).searchParams.get("t") ?? "";
  if (!token) return { valid: false, token };
  const rows = await getDb()
    .select({ id: verificationTokens.id })
    .from(verificationTokens)
    .where(
      and(
        eq(verificationTokens.tokenHash, await sha256(token)),
        eq(verificationTokens.purpose, "password_reset"),
        isNull(verificationTokens.usedAt),
        gt(verificationTokens.expiresAt, new Date()),
      ),
    )
    .limit(1);
  return { valid: rows.length > 0, token };
}

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  const token = String(form.get("t") ?? "");
  const password = String(form.get("password") ?? "");
  const again = String(form.get("password2") ?? "");
  const problem = passwordProblem(password) ?? (password !== again ? "İki şifre birbirinin aynısı değil." : null);
  if (problem) return data({ error: problem }, 400);

  const userId = await consumeVerificationToken(token, "password_reset");
  if (!userId) return data({ error: "Bağlantının süresi dolmuş. Lütfen yeni bağlantı iste." }, 400);

  const db = getDb();
  await db.update(users).set({ passwordHash: await hashPassword(password), emailVerified: true }).where(eq(users.id, userId));
  // Güvenlik: tüm açık oturumları kapat.
  await db.delete(sessions).where(eq(sessions.userId, userId));
  return redirect("/giris?yenilendi=1");
}

export default function SifreYenile({ loaderData, actionData }: Route.ComponentProps) {
  if (!loaderData.valid) {
    return (
      <AuthCard title="Bağlantı geçersiz" subtitle="Bu şifre yenileme bağlantısının süresi dolmuş ya da daha önce kullanılmış.">
        <Link to="/sifremi-unuttum" className="block w-full rounded-full bg-brand-600 px-6 py-3.5 text-center font-semibold text-white hover:bg-brand-700">Yeni bağlantı iste</Link>
      </AuthCard>
    );
  }
  return (
    <AuthCard title="Yeni şifre belirle" subtitle="Bundan sonra bu şifreyle giriş yapacaksın.">
      <Form method="post" className="space-y-5">
        {actionData?.error && <Alert>{actionData.error}</Alert>}
        <input type="hidden" name="t" value={loaderData.token} />
        <Field label="Yeni şifre" name="password" type="password" autoComplete="new-password" hint="En az 8 karakter, bir harf ve bir rakam." required autoFocus />
        <Field label="Yeni şifre (tekrar)" name="password2" type="password" autoComplete="new-password" required />
        <SubmitButton pendingText="Kaydediliyor…">Şifremi kaydet</SubmitButton>
      </Form>
    </AuthCard>
  );
}
