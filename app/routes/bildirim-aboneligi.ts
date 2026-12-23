import { eq } from "drizzle-orm";
import type { Route } from "./+types/bildirim-aboneligi";
import { pushSubscriptions } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import { getUser, readCookie, sha256 } from "~/lib/auth.server";
import { getVapidKeys } from "~/lib/push.server";
import { allowedEndpoint, fromB64url } from "~/lib/webpush";

/** Açık anahtar (abonelik kurmak için). */
export async function loader({ request }: Route.LoaderArgs) {
  if (!(await getUser(request))) return Response.json({ error: "Giriş gerekli" }, { status: 401 });
  return Response.json({ key: (await getVapidKeys()).publicKey }, { headers: { "Cache-Control": "no-store" } });
}

export async function action({ request }: Route.ActionArgs) {
  const user = await getUser(request);
  const token = readCookie(request, "bt_oturum");
  if (!user || !token) return Response.json({ error: "Giriş gerekli" }, { status: 401 });
  // Yalnızca kendi sitemizden gelen istekler.
  if (request.headers.get("Origin") !== new URL(request.url).origin) return Response.json({ error: "Geçersiz istek" }, { status: 403 });
  const body = (await request.json().catch(() => null)) as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } } | null;
  const endpoint = body?.endpoint;
  if (typeof endpoint !== "string" || endpoint.length > 1000 || !allowedEndpoint(endpoint, import.meta.env.DEV)) {
    return Response.json({ error: "Geçersiz abonelik" }, { status: 400 });
  }
  const db = getDb();
  if (request.method === "DELETE") {
    await db.delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, endpoint));
    return Response.json({ ok: true });
  }
  const p256dh = body?.keys?.p256dh, auth = body?.keys?.auth;
  const size = (v: unknown) => { try { return typeof v === "string" && v.length < 200 ? fromB64url(v).length : 0; } catch { return 0; } };
  if (size(p256dh) !== 65 || size(auth) !== 16) return Response.json({ error: "Geçersiz abonelik" }, { status: 400 });
  const values = { sessionId: await sha256(token), p256dh: p256dh as string, auth: auth as string };
  await db.insert(pushSubscriptions).values({ endpoint, ...values }).onConflictDoUpdate({ target: pushSubscriptions.endpoint, set: values });
  return Response.json({ ok: true });
}
