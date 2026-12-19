import { and, asc, eq, inArray } from "drizzle-orm";
import { cities, companies, companyDocuments, companyRegions, companyServices, sectors, services } from "~/db/schema";
import { normalizeTr } from "./catalog";
import { getDb } from "./db.server";

export type CompanyStatus = "draft" | "pending" | "approved" | "rejected" | "suspended";

/** 10 haneli vergi kimlik numarası kontrolü. */
export function isValidVkn(v: string) {
  if (!/^\d{10}$/.test(v)) return false;
  const d = v.split("").map(Number);
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    const tmp = (d[i] + 10 - (i + 1)) % 10;
    sum += tmp === 9 ? 9 : (tmp * 2 ** (9 - i)) % 9;
  }
  return (10 - (sum % 10)) % 10 === d[9];
}

/** 11 haneli T.C. kimlik numarası kontrolü (şahıs firmaları için). */
export function isValidTckn(v: string) {
  if (!/^[1-9]\d{10}$/.test(v)) return false;
  const d = v.split("").map(Number);
  const odd = d[0] + d[2] + d[4] + d[6] + d[8];
  const even = d[1] + d[3] + d[5] + d[7];
  if ((((odd * 7 - even) % 10) + 10) % 10 !== d[9]) return false;
  return d.slice(0, 10).reduce((a, b) => a + b, 0) % 10 === d[10];
}

export function slugify(s: string) {
  return normalizeTr(s)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function uniqueCompanySlug(title: string, exceptId?: string) {
  const base = slugify(title) || "firma";
  const db = getDb();
  for (let i = 0; i < 50; i++) {
    const slug = i === 0 ? base : `${base}-${i + 1}`;
    const hit = await db.select({ id: companies.id }).from(companies).where(eq(companies.slug, slug)).limit(1);
    if (!hit.length || hit[0].id === exceptId) return slug;
  }
  return `${base}-${crypto.randomUUID().slice(0, 6)}`;
}

export async function getCompanyByOwner(userId: string) {
  const rows = await getDb().select().from(companies).where(eq(companies.ownerUserId, userId)).limit(1);
  return rows[0] ?? null;
}

export async function getCompanyExtras(companyId: string) {
  const db = getDb();
  const [svc, reg, docs] = await Promise.all([
    db.select({ id: companyServices.serviceId }).from(companyServices).where(eq(companyServices.companyId, companyId)),
    db.select({ id: companyRegions.cityId }).from(companyRegions).where(eq(companyRegions.companyId, companyId)),
    db.select().from(companyDocuments).where(eq(companyDocuments.companyId, companyId)),
  ]);
  return { serviceIds: svc.map((s) => s.id), cityIds: reg.map((r) => r.id), documents: docs };
}

/** D1 bir sorguda en fazla 100 değer kabul eder: toplu eklemeleri parçalara böl. */
function chunks<T>(arr: T[], n: number) {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
}

export async function setCompanyServices(companyId: string, ids: number[]) {
  const db = getDb();
  const valid = ids.length ? await db.select({ id: services.id }).from(services).where(inArray(services.id, ids)) : [];
  await db.delete(companyServices).where(eq(companyServices.companyId, companyId));
  for (const part of chunks(valid, 40)) await db.insert(companyServices).values(part.map((v) => ({ companyId, serviceId: v.id })));
  return valid.length;
}

export async function setCompanyRegions(companyId: string, ids: number[]) {
  const db = getDb();
  const valid = ids.length ? await db.select({ id: cities.id }).from(cities).where(inArray(cities.id, ids)) : [];
  await db.delete(companyRegions).where(eq(companyRegions.companyId, companyId));
  for (const part of chunks(valid, 40)) await db.insert(companyRegions).values(part.map((v) => ({ companyId, cityId: v.id })));
  return valid.length;
}

/** Onaya göndermeden önce eksikleri listeler. */
export function missingSteps(c: { title: string; taxNo: string; phone: string | null; cityId: number | null; kind?: string }, x: { serviceIds: number[]; cityIds: number[]; documents: { type: string }[] }) {
  const out: string[] = [];
  const biz = c.kind !== "individual";
  if (!c.title || (biz && !c.taxNo) || !c.phone || !c.cityId) out.push("Firma bilgileri");
  if (!x.serviceIds.length) out.push("Hizmet alanları");
  if (!x.cityIds.length) out.push("Hizmet verilen iller");
  if (biz && !x.documents.some((d) => d.type === "tax_certificate")) out.push("Vergi levhası");
  return out;
}

/** Herkese açık firma profili (yalnızca onaylı firmalar). */
export async function getPublicCompany(slug: string) {
  const db = getDb();
  const rows = await db
    .select({ c: companies, city: cities.name })
    .from(companies)
    .leftJoin(cities, eq(cities.id, companies.cityId))
    .where(and(eq(companies.slug, slug), eq(companies.status, "approved")))
    .limit(1);
  if (!rows.length) return null;
  const { c, city } = rows[0];
  const [svc, reg] = await Promise.all([
    db
      .select({ name: services.name, slug: services.slug, sector: sectors.name })
      .from(companyServices)
      .innerJoin(services, eq(services.id, companyServices.serviceId))
      .innerJoin(sectors, eq(sectors.id, services.sectorId))
      .where(eq(companyServices.companyId, c.id))
      .orderBy(asc(sectors.sort), asc(services.sort)),
    db
      .select({ name: cities.name, slug: cities.slug })
      .from(companyRegions)
      .innerJoin(cities, eq(cities.id, companyRegions.cityId))
      .where(eq(companyRegions.companyId, c.id))
      .orderBy(asc(cities.name)),
  ]);
  return { company: c, city, services: svc, regions: reg };
}
