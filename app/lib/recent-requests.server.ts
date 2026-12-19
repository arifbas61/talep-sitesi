import { and, desc, eq, gt, inArray } from "drizzle-orm";
import { cities, districts, requests, sectors, services } from "~/db/schema";
import { getDb } from "~/lib/db.server";

/**
 * Herkese açık "Son talepler": yalnızca özet bilgi (hizmet, il/ilçe, zaman, teklif sayısı, durum).
 * Açıklama, fotoğraf, bütçe, ad ve iletişim bilgisi ASLA gösterilmez (KVKK).
 */
export type RecentRequest = {
  id: string;
  service: string;
  serviceSlug: string;
  icon: string;
  city: string;
  citySlug: string;
  district: string | null;
  offers: number;
  status: "open" | "accepted" | "completed";
  createdAt: string;
};

export async function listRecentRequests(limit = 8, days = 60): Promise<RecentRequest[]> {
  const since = new Date(Date.now() - days * 86_400_000);
  const rows = await getDb()
    .select({
      id: requests.id,
      service: services.name,
      serviceSlug: services.slug,
      icon: sectors.icon,
      city: cities.name,
      citySlug: cities.slug,
      district: districts.name,
      offers: requests.offerCount,
      status: requests.status,
      createdAt: requests.createdAt,
    })
    .from(requests)
    .innerJoin(services, eq(services.id, requests.serviceId))
    .innerJoin(sectors, eq(sectors.id, services.sectorId))
    .innerJoin(cities, eq(cities.id, requests.cityId))
    .leftJoin(districts, eq(districts.id, requests.districtId))
    .where(and(inArray(requests.status, ["open", "accepted", "completed"]), gt(requests.createdAt, since)))
    .orderBy(desc(requests.createdAt))
    .limit(limit);
  return rows.map((r) => ({ ...r, status: r.status as RecentRequest["status"], createdAt: r.createdAt.toISOString() }));
}
