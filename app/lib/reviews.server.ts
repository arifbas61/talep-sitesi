import { and, desc, eq, sql } from "drizzle-orm";
import { companies, requests, reviews, services, users } from "~/db/schema";
import { getDb } from "./db.server";

/** Firmanın ortalama puanını ve değerlendirme sayısını yayındaki yorumlardan yeniden hesaplar. */
export async function recomputeRating(companyId: string) {
  const db = getDb();
  const r = await db
    .select({ avg: sql<number>`coalesce(avg(${reviews.rating}), 0)`, n: sql<number>`count(*)` })
    .from(reviews)
    .where(and(eq(reviews.companyId, companyId), eq(reviews.status, "published")))
    .get();
  await db.update(companies).set({ ratingAvg: Number(r?.avg ?? 0), ratingCount: Number(r?.n ?? 0) }).where(eq(companies.id, companyId));
}

/** "Ayşe Yılmaz" → "Ayşe Y." (gizlilik için soyadının yalnızca baş harfi). */
export function shortName(full: string) {
  const parts = full.trim().split(/\s+/);
  if (parts.length < 2) return parts[0] ?? "Müşteri";
  return `${parts.slice(0, -1).join(" ")} ${parts.at(-1)!.charAt(0).toLocaleUpperCase("tr-TR")}.`;
}

export async function getReviewForRequest(requestId: string) {
  return getDb().select().from(reviews).where(eq(reviews.requestId, requestId)).get();
}

/** Firmanın herkese açık sayfasındaki yorumlar. */
export async function listCompanyReviews(companyId: string, limit = 30) {
  const rows = await getDb()
    .select({ rv: reviews, name: users.name, service: services.name })
    .from(reviews)
    .innerJoin(users, eq(users.id, reviews.userId))
    .innerJoin(requests, eq(requests.id, reviews.requestId))
    .innerJoin(services, eq(services.id, requests.serviceId))
    .where(and(eq(reviews.companyId, companyId), eq(reviews.status, "published")))
    .orderBy(desc(reviews.createdAt))
    .limit(limit);
  return rows.map(({ rv, name, service }) => ({
    id: rv.id,
    rating: rv.rating,
    comment: rv.comment,
    reply: rv.reply,
    author: shortName(name),
    service,
    createdAt: rv.createdAt.toISOString(),
  }));
}
