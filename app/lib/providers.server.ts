import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "./db.server";
import { fileUrl } from "./files.server";
import { cities, companies, companyRegions, companyServices, services } from "~/db/schema";

export type Provider = {
  slug: string;
  title: string;
  kind: "business" | "individual";
  logo: string | null;
  city: string | null;
  ratingAvg: number;
  ratingCount: number;
  about: string | null;
  services: string[];
};

/** Onaylı firma ve ustalar; hizmete ve hizmet verdiği ile göre süzülür. Puanı yüksek olan önce. */
export async function listProviders(opts: { serviceId?: number; cityId?: number; limit?: number } = {}): Promise<Provider[]> {
  const db = getDb();
  const conds = [eq(companies.status, "approved")];
  let q = db
    .selectDistinct({ c: companies, city: cities.name })
    .from(companies)
    .leftJoin(cities, eq(cities.id, companies.cityId))
    .$dynamic();
  if (opts.serviceId) {
    q = q.innerJoin(companyServices, eq(companyServices.companyId, companies.id));
    conds.push(eq(companyServices.serviceId, opts.serviceId));
  }
  if (opts.cityId) {
    q = q.innerJoin(companyRegions, eq(companyRegions.companyId, companies.id));
    conds.push(eq(companyRegions.cityId, opts.cityId));
  }
  const rows = await q
    .where(and(...conds))
    .orderBy(desc(sql`${companies.ratingAvg} * min(${companies.ratingCount}, 10)`), desc(companies.ratingCount), desc(companies.reviewedAt))
    .limit(opts.limit ?? 24);
  if (!rows.length) return [];
  const ids = rows.map((r) => r.c.id);
  const svc = await db
    .select({ companyId: companyServices.companyId, name: services.name })
    .from(companyServices)
    .innerJoin(services, eq(services.id, companyServices.serviceId))
    .where(inArray(companyServices.companyId, ids));
  return rows.map(({ c, city }) => ({
    slug: c.slug,
    title: c.title,
    kind: c.kind,
    logo: fileUrl(c.logoKey),
    city,
    ratingAvg: c.ratingAvg,
    ratingCount: c.ratingCount,
    about: c.about ? c.about.slice(0, 140) : null,
    services: svc.filter((s) => s.companyId === c.id).map((s) => s.name).slice(0, 4),
  }));
}
