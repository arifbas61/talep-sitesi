import { data, Form, Link } from "react-router";
import type { Route } from "./+types/sifremi-unuttum";
import { eq } from "drizzle-orm";
import { SITE } from "~/config";
import { users } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import { createVerificationToken, isValidEmail, normalizeEmail, recordAttempt, tooManyAttempts } from "~/lib/auth.server";
import { sendResetEmail } from "~/lib/email.server";
import { Alert, AuthCard, Field, SubmitButton } from "~/components/Form";

export function meta() {
  return [{ title: `Şifremi unuttum | ${SITE.name}` }, { name: "robots", content: "noindex" }];
}

export async function action({ request }: Route.ActionArgs) {
  const email = normalizeEmail((await request.formData()).get("email"));
  if (!isValidEmail(email)) return data({ sent: false, error: "Geçerli bir e-posta adresi yaz." }, 400);

  const ip = request.headers.get("CF-Connecting-IP") ?? "yerel";
  if ((await tooManyAttempts(`sifre:${email}`, 3, 60)) || (await tooManyAttempts(`sifre-ip:${ip}`, 10, 60))) {
    // Aynı cevabı ver: hesabın var olup olmadığını ele vermeyelim.
    return { sent: true, error: null };
  }
  await recordAttempt(`sifre:${email}`);
  await recordAttempt(`sifre-ip:${ip}`);

  const rows = await getDb().select().from(users).where(eq(users.email, email)).limit(1);
  const user = rows[0];
  if (user && user.status === "active") {
    const token = await createVerificationToken(user.id, "password_reset");
    await sendResetEmail(request, email, user.name.split(" ")[0], token);
  }
  return { sent: true, error: null };
}

export default function SifremiUnuttum({ actionData }: Route.ComponentProps) {
  if (actionData?.sent) {
    return (
      <AuthCard title="E-postanı kontrol et" subtitle="Bu adrese kayıtlı bir hesap varsa, şifre yenileme bağlantısını gönderdik. Bağlantı 1 saat geçerli.">
        <p className="text-center text-sm text-slate-500">Birkaç dakika içinde gelmezse gereksiz (spam) klasörüne de bak.</p>
        <Link to="/giris" className="mt-6 block w-full rounded-full bg-brand-600 px-6 py-3.5 text-center font-semibold text-white hover:bg-brand-700">Girişe dön</Link>
      </AuthCard>
    );
  }
  return (
    <AuthCard
      title="Şifreni mi unuttun?"
      subtitle="E-posta adresini yaz, yeni şifre belirlemen için bağlantı gönderelim."
      footer={<Link to="/giris" className="font-semibold text-brand-700 hover:underline">Girişe dön</Link>}
    >
      <Form method="post" className="space-y-5">
        {actionData?.error && <Alert>{actionData.error}</Alert>}
        <Field label="E-posta" name="email" type="email" autoComplete="email" inputMode="email" required autoFocus />
        <SubmitButton pendingText="Gönderiliyor…">Bağlantı gönder</SubmitButton>
      </Form>
    </AuthCard>
  );
}
