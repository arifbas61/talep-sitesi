import { Link } from "react-router";
import type { Route } from "./+types/firma-talepler";
import { and, desc, eq, gt, inArray, ne, or } from "drizzle-orm";
import { SITE } from "~/config";
import { cities, districts, offers, requests, services } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import { requireUser } from "~/lib/auth.server";
import { getCompanyByOwner, getCompanyExtras } from "~/lib/company.server";
import { ago } from "~/lib/offer-format";

export function meta() {
  return [{ title: `Talepler | ${SITE.name}` }, { name: "robots", content: "noindex" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireUser(request);
  const company = await getCompanyByOwner(user.id);
  const url = new URL(request.url);
  const db0 = getDb();
  // Uyarı: tıklanan talep neden açılamadı?
  const noteId = url.searchParams.get("uyumsuz") ?? url.searchParams.get("kapali") ?? url.searchParams.get("talep");
  const noteRow = noteId
    ? await db0.select({ service: services.name, city: cities.name, status: requests.status }).from(requests).innerJoin(services, eq(services.id, requests.serviceId)).innerJoin(cities, eq(cities.id, requests.cityId)).where(eq(requests.id, noteId)).get()
    : null;
  const notice = noteRow ? { kind: url.searchParams.has("uyumsuz") ? "uyumsuz" : url.searchParams.has("kapali") ? "kapali" : "talep", service: noteRow.service, city: noteRow.city } : null;

  if (!company || company.status !== "approved") {
    // Onay beklerken de bölgedeki işleri görsün (sadece özet, detay yok).
    const extras = company ? await getCompanyExtras(company.id) : { serviceIds: [] as number[], cityIds: [] as number[] };
    const conds = [eq(requests.status, "open"), gt(requests.deadlineAt, new Date()), ne(requests.userId, user.id)];
    if (extras.serviceIds.length) conds.push(inArray(requests.serviceId, extras.serviceIds));
    if (extras.cityIds.length) conds.push(inArray(requests.cityId, extras.cityIds));
    const preview = await db0
      .select({ id: requests.id, service: services.name, city: cities.name, district: districts.name, createdAt: requests.createdAt, offerCount: requests.offerCount })
      .from(requests)
      .innerJoin(services, eq(services.id, requests.serviceId))
      .innerJoin(cities, eq(cities.id, requests.cityId))
      .leftJoin(districts, eq(districts.id, requests.districtId))
      .where(and(...conds))
      .orderBy(desc(requests.createdAt))
      .limit(10);
    return {
      ready: false as const,
      status: company?.status ?? null,
      kind: company?.kind ?? null,
      filtered: extras.serviceIds.length > 0,
      notice,
      preview: preview.map((p) => ({ ...p, createdAt: p.createdAt.toISOString() })),
    };
  }
  const { serviceIds, cityIds } = await getCompanyExtras(company.id);
  const sekme = url.searchParams.get("sekme") === "tekliflerim" ? "tekliflerim" : "acik";
  const svcFilter = Number(url.searchParams.get("hizmet")) || null;
  const db = getDb();

  const mine = await db.select({ requestId: offers.requestId, status: offers.status, price: offers.price }).from(offers).where(eq(offers.companyId, company.id));
  const mineMap = new Map(mine.map((m) => [m.requestId, m]));

  const base = db
    .select({ id: requests.id, title: requests.title, description: requests.description, createdAt: requests.createdAt, offerCount: requests.offerCount, status: requests.status, budgetMin: requests.budgetMin, budgetMax: requests.budgetMax, service: services.name, city: cities.name, district: districts.name })
    .from(requests)
    .innerJoin(services, eq(services.id, requests.serviceId))
    .innerJoin(cities, eq(cities.id, requests.cityId))
    .leftJoin(districts, eq(districts.id, requests.districtId));

  let rows: Awaited<typeof base>;
  if (sekme === "tekliflerim") {
    rows = mine.length ? await base.where(inArray(requests.id, mine.map((m) => m.requestId))).orderBy(desc(requests.createdAt)).limit(100) : [];
  } else if (serviceIds.length && cityIds.length) {
    rows = await base
      .where(
        and(
          eq(requests.status, "open"),
          gt(requests.deadlineAt, new Date()),
          ne(requests.userId, user.id),
          or(
            and(inArray(requests.serviceId, svcFilter && serviceIds.includes(svcFilter) ? [svcFilter] : serviceIds), inArray(requests.cityId, cityIds)),
            eq(requests.preferredCompanyId, company.id),
          ),
        ),
      )
      .orderBy(desc(requests.createdAt))
      .limit(100);
  } else {
    rows = await base.where(and(eq(requests.status, "open"), eq(requests.preferredCompanyId, company.id))).orderBy(desc(requests.createdAt)).limit(100);
  }

  const svcNames = serviceIds.length ? await db.select({ id: services.id, name: services.name }).from(services).where(inArray(services.id, serviceIds)) : [];
  return {
    ready: true as const,
    sekme,
    svcFilter,
    svcNames,
    myOfferCount: mine.length,
    notice,
    rows: rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString(), description: r.description.slice(0, 180), mine: mineMap.get(r.id)?.status ?? null })),
  };
}

const OFFER_LABEL: Record<string, string> = { active: "Teklif verdin", accepted: "Kabul edildi 🎉", rejected: "Başka teklif seçildi", withdrawn: "Geri çektin" };

export default function FirmaTalepler({ loaderData: d }: Route.ComponentProps) {
  if (!d.ready) {
    const title =
      d.status === "pending" ? "Profilin inceleniyor, işler seni bekliyor"
      : d.status === "rejected" ? "Profilinde düzeltilmesi gereken bir şey var"
      : d.status === "suspended" ? "Hesabın askıya alındı"
      : d.status ? "Profilini tamamla, teklif vermeye başla"
      : "Teklif vermek için hizmet veren profilini oluştur";
    const text =
      d.status === "pending" ? "Genellikle 1 iş günü içinde sonuçlanır, onaylanınca e-postayla haber vereceğiz. Aşağıda bölgende şu an açık olan talepleri görüyorsun; onaydan sonra hepsine teklif verebilirsin."
      : d.status === "rejected" ? "Firma profilim sayfasındaki notu düzeltip yeniden onaya gönder."
      : d.status === "suspended" ? "Destek ekibimize info@birtalep.com adresinden yaz."
      : d.kind === "individual" ? "Hizmet verdiğin alanları ve illeri ekleyip onaya gönder. Bireysel ustalardan vergi levhası istemiyoruz."
      : "Birkaç dakikada profilini oluştur: firmaysan vergi levhanı yükle, bireysel ustaysan gerek yok. Aynı hesapla hizmet almaya da devam edebilirsin.";
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        {d.notice && <Notice n={d.notice} />}
        <div className="rounded-3xl bg-white p-8 text-center ring-1 ring-slate-200/70">
          <h1 className="text-2xl font-extrabold text-ink">{title}</h1>
          <p className="mx-auto mt-3 max-w-xl text-slate-600">{text}</p>
          <Link to="/hesabim/firma" className="mt-6 inline-block rounded-full bg-brand-600 px-6 py-3 font-semibold text-white">{d.status ? "Profilime git" : "Hizmet veren profilimi oluştur"}</Link>
        </div>
        {d.preview.length > 0 && (
          <section className="mt-8">
            <h2 className="text-lg font-bold text-ink">{d.filtered ? "Bölgendeki açık talepler" : "Sitedeki son açık talepler"}</h2>
            <p className="mt-1 text-sm text-slate-500">Detayları ve teklif formunu onaydan sonra görürsün. Müşterilerin kişisel bilgileri gizlidir.</p>
            <ul className="mt-4 space-y-2">
              {d.preview.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white px-5 py-4 ring-1 ring-slate-200/70">
                  <span className="font-semibold text-ink">{p.service} <span className="font-normal text-slate-500">· {p.district ? `${p.district}, ${p.city}` : p.city}</span></span>
                  <span className="text-sm text-slate-500" suppressHydrationWarning>{ago(p.createdAt)} · {p.offerCount ? `${p.offerCount} teklif` : "henüz teklif yok"}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 md:py-14">
      <Link to="/hesabim" className="text-sm text-slate-500 hover:text-brand-700">← Hesabım</Link>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink">İş fırsatları</h1>
      <p className="mt-1 text-slate-600">Hizmet verdiğin alanlarda ve illerde açılan talepler. Teklif vermek ücretsiz.</p>
      {d.notice && <div className="mt-4"><Notice n={d.notice} /></div>}

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Link to="?sekme=acik" className={`rounded-full px-4 py-2 text-sm font-semibold ${d.sekme === "acik" ? "bg-ink text-white" : "bg-white ring-1 ring-slate-200"}`}>Açık talepler</Link>
        <Link to="?sekme=tekliflerim" className={`rounded-full px-4 py-2 text-sm font-semibold ${d.sekme === "tekliflerim" ? "bg-ink text-white" : "bg-white ring-1 ring-slate-200"}`}>Tekliflerim ({d.myOfferCount})</Link>
        {d.sekme === "acik" && d.svcNames.length > 1 && (
          <form className="w-full sm:ml-auto sm:w-auto">
            <input type="hidden" name="sekme" value="acik" />
            <select name="hizmet" defaultValue={d.svcFilter ?? ""} onChange={(e) => e.currentTarget.form?.submit()} className="w-full rounded-full border border-slate-200 bg-white px-4 py-2 text-sm sm:max-w-xs">
              <option value="">Tüm hizmetlerim</option>
              {d.svcNames.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </form>
        )}
      </div>

      {d.rows.length === 0 ? (
        <div className="mt-6 rounded-3xl bg-white p-10 text-center ring-1 ring-slate-200/70">
          <p className="font-semibold text-ink">{d.sekme === "acik" ? "Şu an bölgende açık talep yok." : "Henüz teklif vermedin."}</p>
          <p className="mt-2 text-sm text-slate-500">Yeni bir talep açıldığında sana hemen e-postayla haber veriyoruz.</p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {d.rows.map((r) => (
            <li key={r.id}>
              <Link to={`/firma/talepler/${r.id}`} className="block rounded-2xl bg-white p-5 ring-1 ring-slate-200/70 transition hover:ring-brand-300">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-brand-700">{r.service}</p>
                    <p className="mt-0.5 font-bold text-ink">{r.district ? `${r.district}, ${r.city}` : r.city}</p>
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    <p>{ago(r.createdAt)}</p>
                    <p className="mt-0.5">{r.offerCount} teklif</p>
                  </div>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-slate-600">{r.description}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  {(r.budgetMin || r.budgetMax) && <span className="rounded-full bg-cream px-3 py-1 font-semibold text-ink">Bütçe: {r.budgetMin?.toLocaleString("tr-TR") ?? "?"} - {r.budgetMax?.toLocaleString("tr-TR") ?? "?"} TL</span>}
                  {r.mine && <span className="rounded-full bg-brand-100 px-3 py-1 font-semibold text-brand-800">{OFFER_LABEL[r.mine]}</span>}
                  {!r.mine && r.offerCount === 0 && <span className="rounded-full bg-accent-500/25 px-3 py-1 font-semibold text-ink">İlk teklifi sen ver</span>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Notice({ n }: { n: { kind: string; service: string; city: string } }) {
  const text =
    n.kind === "uyumsuz"
      ? `"${n.service} · ${n.city}" talebi hizmet verdiğin alanlarda ya da illerde değil, bu yüzden açılamadı. Bu işi de yapıyorsan profiline ${n.service} hizmetini ve ${n.city} ilini ekle.`
      : n.kind === "kapali"
        ? `"${n.service} · ${n.city}" talebi artık teklif almıyor: müşteri bir firma seçti ya da talebin süresi doldu.`
        : `"${n.service} · ${n.city}" talebine teklif vermek için önce profilinin onaylanması gerekiyor.`;
  return (
    <div className="mb-6 rounded-2xl bg-accent-500/15 px-5 py-4 text-sm text-ink">
      {text}
      {n.kind === "uyumsuz" && <Link to="/hesabim/firma" className="ml-2 font-semibold text-brand-700 hover:underline">Profilimi düzenle →</Link>}
    </div>
  );
}
