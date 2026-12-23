import { and, eq, gt } from "drizzle-orm";
import { appKeys, pushSubscriptions, sessions } from "~/db/schema";
import { getDb } from "./db.server";
import { allowedEndpoint, createVapidKeys, encryptPayload, vapidHeader, type VapidKeys } from "./webpush";

const SUBJECT = "mailto:info@birtalep.com";

/** İmzalama anahtarı ilk kullanımda bir kez üretilir ve veritabanında saklanır. */
export async function getVapidKeys(): Promise<VapidKeys> {
  const db = getDb();
  const read = () => db.select().from(appKeys).where(eq(appKeys.name, "vapid")).get();
  let row = await read();
  if (!row) {
    await db.insert(appKeys).values({ name: "vapid", value: JSON.stringify(await createVapidKeys()) }).onConflictDoNothing();
    row = await read();
  }
  return JSON.parse(row!.value) as VapidKeys;
}

/** Kullanıcının açık oturumlu cihazlarına bildirim yollar. Hata siteyi etkilemez. */
export async function sendPush(userId: string, notice: { title: string; text: string; url: string }) {
  try {
    const db = getDb();
    const subs = await db
      .select({ endpoint: pushSubscriptions.endpoint, p256dh: pushSubscriptions.p256dh, auth: pushSubscriptions.auth })
      .from(pushSubscriptions)
      .innerJoin(sessions, eq(sessions.id, pushSubscriptions.sessionId))
      .where(and(eq(sessions.userId, userId), gt(sessions.expiresAt, new Date())))
      .limit(10);
    if (!subs.length) return;
    const keys = await getVapidKeys();
    const payload = JSON.stringify({ title: notice.title.slice(0, 120), text: notice.text.slice(0, 300), url: notice.url });
    await Promise.all(subs.map(async (s) => {
      if (!allowedEndpoint(s.endpoint, import.meta.env.DEV)) return;
      const res = await fetch(s.endpoint, {
        method: "POST",
        redirect: "manual",
        headers: {
          Authorization: await vapidHeader(s.endpoint, keys, SUBJECT),
          "Content-Encoding": "aes128gcm",
          "Content-Type": "application/octet-stream",
          TTL: "86400",
          Urgency: "high",
        },
        body: await encryptPayload(s, payload),
      });
      // Abonelik artık geçersiz: sil.
      if (res.status === 404 || res.status === 410) await db.delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, s.endpoint));
      else if (!res.ok) console.error("Anlık bildirim gönderilemedi", res.status);
    }));
  } catch (err) {
    console.error("Anlık bildirim hatası", String(err));
  }
}
