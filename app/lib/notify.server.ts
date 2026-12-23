import { waitUntil } from "cloudflare:workers";
import { and, eq, gt, isNull, sql } from "drizzle-orm";
import { companies, companyRegions, companyServices, notifications, requests, services, cities, users } from "~/db/schema";
import { getDb } from "./db.server";
import { sendNoticeEmail } from "./email.server";
import { sendPush } from "./push.server";

export type NoticePayload = { title: string; text: string; url: string };

/** Site içi bildirim kaydeder, açık cihazlara anlık bildirim yollar ve isteğe bağlı olarak e-posta gönderir (yanıtı bekletmeden). */
export async function notify(userId: string, type: string, p: NoticePayload, opts: { email?: boolean; origin?: string; button?: string } = {}) {
  const db = getDb();
  await db.insert(notifications).values({ id: crypto.randomUUID(), userId, type, payloadJson: JSON.stringify(p) });
  const push = sendPush(userId, p);
  try { waitUntil(push); } catch { await push; }
  if (opts.email && opts.origin) {
    const u = await db.select({ email: users.email, name: users.name }).from(users).where(eq(users.id, userId)).get();
    if (u) {
      const job = sendNoticeEmail(u.email, p.title, `Merhaba ${u.name.split(" ")[0]}, ${p.title.charAt(0).toLocaleLowerCase("tr-TR")}${p.title.slice(1)}`, [p.text], { label: opts.button ?? "Görüntüle", url: opts.origin + p.url });
      try { waitUntil(job); } catch { await job; }
    }
  }
}

/** Bir talebi görebilecek (hizmeti ve ili uyan, onaylı) firmalar. */
export async function matchingCompanies(serviceId: number, cityId: number) {
  return getDb()
    .selectDistinct({ id: companies.id, ownerUserId: companies.ownerUserId })
    .from(companies)
    .innerJoin(companyServices, and(eq(companyServices.companyId, companies.id), eq(companyServices.serviceId, serviceId)))
    .innerJoin(companyRegions, and(eq(companyRegions.companyId, companies.id), eq(companyRegions.cityId, cityId)))
    .where(eq(companies.status, "approved"));
}

/** Firma bu talebi görebilir mi? (onaylı + hizmet ve il uyumu) */
export async function companyMatches(companyId: string, serviceId: number, cityId: number) {
  const list = await matchingCompanies(serviceId, cityId);
  return list.some((c) => c.id === companyId);
}

/** Talep tekliflere açıldığında uygun firmalara haber ver. */
export async function notifyNewRequest(origin: string, requestId: string) {
  const db = getDb();
  const r = await db
    .select({ id: requests.id, userId: requests.userId, preferred: requests.preferredCompanyId, serviceId: requests.serviceId, cityId: requests.cityId, status: requests.status, service: services.name, city: cities.name })
    .from(requests)
    .innerJoin(services, eq(services.id, requests.serviceId))
    .innerJoin(cities, eq(cities.id, requests.cityId))
    .where(eq(requests.id, requestId))
    .get();
  if (!r || r.status !== "open") return 0;
  const firms = (await matchingCompanies(r.serviceId, r.cityId)).filter((f) => f.ownerUserId !== r.userId).slice(0, 200);
  // Müşteri bu talebi bir firmanın sayfasından başlattıysa o firmaya özel haber ver.
  if (r.preferred) {
    const p = await db.select({ ownerUserId: companies.ownerUserId, status: companies.status }).from(companies).where(eq(companies.id, r.preferred)).get();
    if (p && p.status === "approved" && p.ownerUserId !== r.userId) {
      await notify(p.ownerUserId, "new_request", { title: `Bir müşteri senden teklif istiyor: ${r.service} (${r.city})`, text: "Müşteri bu talebi senin profilinden gönderdi. Hızlı teklif vermen işi alma şansını artırır.", url: `/firma/talepler/${r.id}` }, { email: true, origin, button: "Talebi gör, teklif ver" });
    }
  }
  for (const f of firms) {
    if (f.id === r.preferred) continue;
    await notify(f.ownerUserId, "new_request", { title: `Yeni talep: ${r.service} (${r.city})`, text: "Bölgende yeni bir iş var. İlk teklifi veren sen ol.", url: `/firma/talepler/${r.id}` }, { email: true, origin, button: "Talebi gör, teklif ver" });
  }
  return firms.length;
}

export async function unreadCount(userId: string) {
  const row = await getDb().select({ n: sql<number>`count(*)` }).from(notifications).where(and(eq(notifications.userId, userId), isNull(notifications.readAt))).get();
  return row?.n ?? 0;
}

/** Son X dakikada aynı türde okunmamış bildirim var mı (e-posta yağmurunu önlemek için). */
export async function recentUnread(userId: string, type: string, url: string, minutes: number) {
  const rows = await getDb()
    .select({ p: notifications.payloadJson })
    .from(notifications)
    .where(and(eq(notifications.userId, userId), eq(notifications.type, type), isNull(notifications.readAt), gt(notifications.createdAt, new Date(Date.now() - minutes * 60_000))));
  return rows.some((r) => (JSON.parse(r.p) as NoticePayload).url === url);
}
