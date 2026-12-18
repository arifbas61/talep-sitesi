import { and, asc, eq, sql } from "drizzle-orm";
import { getDb } from "./db.server";
import { cities, companies, companyRegions, companyServices, sectors, services } from "~/db/schema";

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


export async function listCities() {
  return getDb().select().from(cities).orderBy(asc(cities.name));
}

export async function getCityBySlug(slug: string) {
  return getDb().query.cities.findFirst({ where: eq(cities.slug, slug) });
}

/** Bir ilde, bir hizmette onaylı firma sayısı (gerçek veri; uydurma sayı gösterilmez). */
export async function countCompanies(opts: { serviceId?: number; cityId?: number }) {
  const db = getDb();
  const conds = [eq(companies.status, "approved")];
  let q = db.select({ n: sql<number>`count(distinct ${companies.id})` }).from(companies).$dynamic();
  if (opts.serviceId) {
    q = q.innerJoin(companyServices, eq(companyServices.companyId, companies.id));
    conds.push(eq(companyServices.serviceId, opts.serviceId));
  }
  if (opts.cityId) {
    q = q.innerJoin(companyRegions, eq(companyRegions.companyId, companies.id));
    conds.push(eq(companyRegions.cityId, opts.cityId));
  }
  const row = await q.where(and(...conds)).get();
  return row?.n ?? 0;
}

/** Türkçe il adı ekleri: "İstanbul'da", "Ankara'da", "İzmir'de" */
export function locative(name: string) {
  const vowels = name.toLocaleLowerCase("tr-TR").match(/[aeıioöuü]/g) ?? [];
  const last = vowels.at(-1) ?? "a";
  const back = "aıou".includes(last);
  const lastChar = name.toLocaleLowerCase("tr-TR").at(-1) ?? "";
  const hard = "fstkçşhp".includes(lastChar);
  return `${name}'${hard ? "t" : "d"}${back ? "a" : "e"}`;
}

export const POPULAR_SERVICE_SLUGS = [
  "boya-badana",
  "evden-eve-nakliyat",
  "ev-temizligi",
  "komple-ev-tadilati",
  "klima-montaj-ve-bakim",
  "kombi-bakim-ve-tamiri",
  "web-sitesi-yapimi",
  "koltuk-yikama",
  "parca-esya-tasima",
  "su-tesisati",
  "ozel-ders",
  "dugun-organizasyonu",
];
export const POPULAR_CITY_SLUGS = ["istanbul", "ankara", "izmir", "bursa", "antalya", "kocaeli", "adana", "konya"];
