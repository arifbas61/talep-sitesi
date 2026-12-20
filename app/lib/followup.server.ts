import { and, eq, isNull, lt } from "drizzle-orm";
import { getDb } from "./db.server";
import { notify } from "./notify.server";
import { cities, districts, requests, services, users } from "~/db/schema";

const DAY = 24 * 60 * 60 * 1000;

/** 24 saati geçmiş, hâlâ açık ve hiç teklif almamış talepler. */
export async function staleRequests(opts: { onlyUnnotified?: boolean; includeDone?: boolean } = {}) {
  const db = getDb();
  const conds = [eq(requests.status, "open"), eq(requests.offerCount, 0), lt(requests.createdAt, new Date(Date.now() - DAY))];
  if (opts.onlyUnnotified) conds.push(isNull(requests.staleNotifiedAt));
  if (!opts.includeDone) conds.push(isNull(requests.followupDoneAt));
  return db
    .select({
      id: requests.id,
      title: requests.title,
      createdAt: requests.createdAt,
      note: requests.followupNote,
      doneAt: requests.followupDoneAt,
      service: services.name,
      serviceSlug: services.slug,
      city: cities.name,
      citySlug: cities.slug,
      district: districts.name,
      customer: users.name,
      customerId: users.id,
    })
    .from(requests)
    .innerJoin(services, eq(services.id, requests.serviceId))
    .innerJoin(cities, eq(cities.id, requests.cityId))
    .leftJoin(districts, eq(districts.id, requests.districtId))
    .innerJoin(users, eq(users.id, requests.userId))
    .where(and(...conds))
    .orderBy(requests.createdAt)
    .limit(200);
}

/** Saatlik görev: yeni "teklifsiz 24 saat" talepleri yöneticilere ve müşteriye bildirir. */
export async function runFollowupCheck(origin: string) {
  const db = getDb();
  const list = await staleRequests({ onlyUnnotified: true });
  if (!list.length) return 0;
  const admins = await db.select({ id: users.id }).from(users).where(eq(users.role, "admin"));
  for (const r of list) {
    const where = r.district ? `${r.district}, ${r.city}` : r.city;
    for (const a of admins) {
      await notify(
        a.id,
        "request_stale",
        { title: `24 saattir teklif yok: ${r.service} (${where})`, text: "Bu talebe henüz teklif gelmedi. Bölgede bu işi yapan bir firma ya da usta bulup ara, birtalep'e davet et.", url: "/yonetim/takip" },
        { email: true, origin, button: "Takip listesini aç" },
      );
    }
    await notify(
      r.customerId,
      "request_stale_customer",
      { title: "Talebin için firma arıyoruz", text: `"${r.title}" talebine henüz teklif gelmedi. Ekibimiz bölgende bu işi yapan firma ve ustalara ulaşıyor. Teklif gelince sana haber vereceğiz.`, url: `/taleplerim/${r.id}` },
      { email: true, origin, button: "Talebimi gör" },
    );
    await db.update(requests).set({ staleNotifiedAt: new Date() }).where(eq(requests.id, r.id));
  }
  return list.length;
}

/** Saatlik görev: son tarihi geçen açık talepleri kapatır ve müşteriye "yenile" bağlantısı gönderir. */
export async function expireRequests(origin: string) {
  const db = getDb();
  const rows = await db
    .select({ id: requests.id, title: requests.title, userId: requests.userId, serviceSlug: services.slug, citySlug: cities.slug })
    .from(requests)
    .innerJoin(services, eq(services.id, requests.serviceId))
    .innerJoin(cities, eq(cities.id, requests.cityId))
    .where(and(eq(requests.status, "open"), lt(requests.deadlineAt, new Date())))
    .limit(200);
  for (const r of rows) {
    await db.update(requests).set({ status: "expired" }).where(and(eq(requests.id, r.id), eq(requests.status, "open")));
    await notify(
      r.userId,
      "request_expired",
      { title: "Talebinin süresi doldu", text: `"${r.title}" talebinin teklif süresi bitti. Hâlâ bu işe ihtiyacın varsa tek tıkla yeniden açabilirsin.`, url: `/talep-olustur?hizmet=${r.serviceSlug}&il=${r.citySlug}` },
      { email: true, origin, button: "Talebi yenile" },
    );
  }
  return rows.length;
}
