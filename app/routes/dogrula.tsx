import { Link } from "react-router";
import type { Route } from "./+types/dogrula";
import { and, eq } from "drizzle-orm";
import { SITE } from "~/config";
import { requests, users } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import { consumeVerificationToken } from "~/lib/auth.server";
import { notifyNewRequest } from "~/lib/notify.server";
import { AuthCard } from "~/components/Form";

export function meta() {
  return [{ title: `E-posta doğrulama | ${SITE.name}` }, { name: "robots", content: "noindex" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const token = new URL(request.url).searchParams.get("t") ?? "";
  const userId = token ? await consumeVerificationToken(token, "email_verify") : null;
  if (userId) {
    const db = getDb();
    await db.update(users).set({ emailVerified: true }).where(eq(users.id, userId));
    // Doğrulama bekleyen talepleri firmalara aç.
    const opened = await db.update(requests).set({ status: "open" }).where(and(eq(requests.userId, userId), eq(requests.status, "pending_review"))).returning({ id: requests.id });
    for (const r of opened) await notifyNewRequest(new URL(request.url).origin, r.id);
  }
  return { ok: Boolean(userId) };
}

export default function Dogrula({ loaderData }: Route.ComponentProps) {
  return loaderData.ok ? (
    <AuthCard title="E-postan doğrulandı ✓" subtitle="Teşekkürler! Artık hesabını tam olarak kullanabilirsin.">
      <Link to="/hesabim" className="block w-full rounded-full bg-brand-600 px-6 py-3.5 text-center font-semibold text-white hover:bg-brand-700">Hesabıma git</Link>
    </AuthCard>
  ) : (
    <AuthCard title="Bağlantı geçersiz" subtitle="Bu doğrulama bağlantısının süresi dolmuş ya da daha önce kullanılmış.">
      <Link to="/hesabim" className="block w-full rounded-full bg-brand-600 px-6 py-3.5 text-center font-semibold text-white hover:bg-brand-700">Yeni bağlantı iste</Link>
    </AuthCard>
  );
}
