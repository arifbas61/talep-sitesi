import { and, asc, eq, sql } from "drizzle-orm";
import { getDb } from "./db.server";
import { sectors, services } from "~/db/schema";

export async function listSectorsWithServices() {
  const db = getDb();
  const [secs, svcs] = await Promise.all([
    db.select().from(sectors).where(eq(sectors.active, true)).orderBy(asc(sectors.sort)),
    db.select().from(services).where(eq(services.active, true)).orderBy(asc(services.sort)),
  ]);
  return secs.map((s) => ({ ...s, services: svcs.filter((v) => v.sectorId === s.id) }));
}

export async function getSectorBySlug(slug: string) {
  const db = getDb();
  const sector = await db.query.sectors.findFirst({ where: and(eq(sectors.slug, slug), eq(sectors.active, true)) });
  if (!sector) return null;
  const svcs = await db
    .select()
    .from(services)
    .where(and(eq(services.sectorId, sector.id), eq(services.active, true)))
    .orderBy(asc(services.sort));
  return { ...sector, services: svcs };
}

export async function getServiceBySlug(slug: string) {
  const db = getDb();
  const row = await db
    .select({ service: services, sector: sectors })
    .from(services)
    .innerJoin(sectors, eq(services.sectorId, sectors.id))
    .where(and(eq(services.slug, slug), eq(services.active, true)))
    .get();
  if (!row) return null;
  const siblings = await db
    .select()
    .from(services)
    .where(and(eq(services.sectorId, row.sector.id), eq(services.active, true), sql`${services.id} != ${row.service.id}`))
    .orderBy(asc(services.sort));
  return { ...row, siblings };
}

/** Türkçe karakterleri dikkate alan basit arama */
export function normalizeTr(s: string) {
  return s
    .toLocaleLowerCase("tr-TR")
    .replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u");
}
