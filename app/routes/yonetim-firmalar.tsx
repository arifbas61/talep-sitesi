import { data, Form, Link, redirect, useSearchParams } from "react-router";
import type { Route } from "./+types/yonetim-firmalar";
import { and, desc, eq } from "drizzle-orm";
import { SITE } from "~/config";
import { auditLogs, cities, companies, companyDocuments, users } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import { requireUser } from "~/lib/auth.server";
import { getCompanyExtras } from "~/lib/company.server";
import { fileUrl } from "~/lib/files.server";
import { notify } from "~/lib/notify.server";
import { siteUrl } from "~/lib/email.server";
import { AdminNav } from "~/components/AdminNav";

export function meta() {
  return [{ title: `Firma onayları | ${SITE.name}` }, { name: "robots", content: "noindex" }];
}

async function requireAdmin(request: Request) {
  const user = await requireUser(request);
  if (user.role !== "admin") throw redirect("/hesabim");
  return user;
}

const TABS = [
  { v: "pending", t: "Onay bekleyen" },
  { v: "approved", t: "Onaylı" },
  { v: "rejected", t: "Reddedilen" },
  { v: "draft", t: "Taslak" },
] as const;

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const url = new URL(request.url);
  const tab = (TABS.find((t) => t.v === url.searchParams.get("durum"))?.v ?? "pending") as (typeof TABS)[number]["v"];
  const rows = await getDb()
    .select({ c: companies, city: cities.name, owner: users.name, email: users.email, verified: users.emailVerified })
    .from(companies)
    .innerJoin(users, eq(users.id, companies.ownerUserId))
    .leftJoin(cities, eq(cities.id, companies.cityId))
    .where(eq(companies.status, tab))
    .orderBy(desc(companies.submittedAt), desc(companies.createdAt))
    .limit(100);
  const list = await Promise.all(
    rows.map(async (r) => {
      const x = await getCompanyExtras(r.c.id);
      return {
        id: r.c.id,
        title: r.c.title,
        slug: r.c.slug,
        kind: r.c.kind,
        taxNo: r.c.taxNo,
        taxOffice: r.c.taxOffice,
        phone: r.c.phone,
        city: r.city,
        owner: r.owner,
        email: r.email,
        verified: r.verified,
        submittedAt: r.c.submittedAt?.toISOString() ?? null,
        rejectReason: r.c.rejectReason,
        serviceCount: x.serviceIds.length,
        cityCount: x.cityIds.length,
        docs: x.documents.map((d) => ({ type: d.type, url: fileUrl(d.fileKey) })),
      };
    }),
  );
  return { tab, list };
}

export async function action({ request }: Route.ActionArgs) {
  const admin = await requireAdmin(request);
  const form = await request.formData();
  const id = String(form.get("id") ?? "");
  const decision = form.get("decision");
  const reason = String(form.get("reason") ?? "").trim();
  const db = getDb();
  if (decision === "approve") {
    await db.update(companies).set({ status: "approved", rejectReason: null, reviewedAt: new Date() }).where(eq(companies.id, id));
    await db.update(companyDocuments).set({ status: "approved" }).where(and(eq(companyDocuments.companyId, id), eq(companyDocuments.status, "pending")));
    const c = await db.select({ owner: companies.ownerUserId, title: companies.title, slug: companies.slug, kind: companies.kind }).from(companies).where(eq(companies.id, id)).get();
    if (c) {
      await notify(
        c.owner,
        "company_approved",
        {
          title: c.kind === "individual" ? "Profilin onaylandı, hoş geldin!" : "Firman onaylandı, hoş geldin!",
          text: `${c.title} artık "${c.kind === "individual" ? "Onaylı usta" : "Belgeli firma"}" rozetiyle yayında. Hizmet verdiğin illerdeki açık taleplere ücretsiz teklif verebilirsin. İyi bir teklifte fiyatı, ne kadar sürede biteceğini ve kısa bir not yaz: ilk 24 saatte verilen teklifler daha çok kabul ediliyor.`,
          url: "/firma/talepler",
        },
        { email: true, origin: siteUrl(request), button: "Açık taleplere bak" },
      );
    }
  } else if (decision === "reject") {
    if (reason.length < 5) return data({ error: "Reddetme nedenini yaz; firma bunu görecek.", id }, 400);
    await db.update(companies).set({ status: "rejected", rejectReason: reason, reviewedAt: new Date() }).where(eq(companies.id, id));
  } else if (decision === "suspend") {
    await db.update(companies).set({ status: "suspended", reviewedAt: new Date() }).where(eq(companies.id, id));
  } else {
    return data({ error: "Bilinmeyen işlem.", id }, 400);
  }
  await db.insert(auditLogs).values({ id: crypto.randomUUID(), actorUserId: admin.id, action: `company.${decision}`, targetType: "company", targetId: id, detailJson: reason ? JSON.stringify({ reason }) : null });
  return { ok: true, id };
}

export default function YonetimFirmalar({ loaderData, actionData }: Route.ComponentProps) {
  const [params] = useSearchParams();
  const { list, tab } = loaderData;
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <AdminNav title="Firma onayları" />
      <nav className="mt-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link key={t.v} to={`?durum=${t.v}`} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === t.v ? "bg-ink text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>{t.t}</Link>
        ))}
      </nav>
      {list.length === 0 && <p className="mt-10 text-center text-slate-500">Bu listede firma yok.</p>}
      <div className="mt-6 space-y-4">
        {list.map((c) => (
          <article key={c.id} className="rounded-3xl bg-white p-6 ring-1 ring-slate-200/70">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-ink">{c.title}</h2>
                <p className="mt-1 text-sm text-slate-600">
                  {c.kind === "individual" ? <><b className="text-amber-700">Bireysel usta</b> · onaylamadan önce telefonla ara</> : <>Vergi: <b>{c.taxNo}</b> · {c.taxOffice}</>} · {c.city ?? "il yok"} · {c.phone}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Yetkili: {c.owner} ({c.email}) {c.verified ? <span className="text-emerald-700">✓ e-posta doğrulandı</span> : <span className="text-red-600">e-posta doğrulanmadı</span>}
                </p>
                <p className="mt-1 text-sm text-slate-500">{c.serviceCount} hizmet · {c.cityCount} il {c.submittedAt && `· gönderim ${new Date(c.submittedAt).toLocaleString("tr-TR")}`}</p>
                {c.rejectReason && <p className="mt-1 text-sm text-red-700">Red nedeni: {c.rejectReason}</p>}
                <div className="mt-2 flex gap-3 text-sm">
                  {c.docs.map((d) => (
                    <a key={d.type} href={d.url ?? "#"} target="_blank" rel="noreferrer" className="font-semibold text-brand-700 hover:underline">
                      {d.type === "tax_certificate" ? "Vergi levhası" : "Belge"} ↗
                    </a>
                  ))}
                  {tab === "approved" && <Link to={`/firma/${c.slug}`} className="font-semibold text-brand-700 hover:underline">Profil ↗</Link>}
                </div>
              </div>
              <div className="flex w-full flex-col gap-2 sm:w-72">
                {tab !== "approved" && (
                  <Form method="post">
                    <input type="hidden" name="id" value={c.id} />
                    <button name="decision" value="approve" className="w-full rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Onayla</button>
                  </Form>
                )}
                {tab !== "rejected" && (
                  <Form method="post" className="flex gap-2">
                    <input type="hidden" name="id" value={c.id} />
                    <input name="reason" placeholder="Red nedeni" className="min-w-0 flex-1 rounded-full border border-slate-200 px-3 py-2 text-sm" />
                    <button name="decision" value="reject" className="rounded-full px-4 py-2 text-sm font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-50">Reddet</button>
                  </Form>
                )}
                {actionData && "error" in actionData && actionData.id === c.id && <p className="text-sm text-red-600">{actionData.error}</p>}
              </div>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-8 text-xs text-slate-400">{params.toString() && ""}Tüm onay ve red işlemleri kayıt altına alınır.</p>
    </div>
  );
}
