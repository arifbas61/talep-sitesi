import { useEffect, useRef } from "react";
import { data, Form, Link, redirect, useNavigation } from "react-router";
import type { Route } from "./+types/mesaj";
import { and, asc, eq, isNull, ne } from "drizzle-orm";
import { SITE } from "~/config";
import { companies, messages, offers, requests, services, users } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import { recordAttempt, requireUser, tooManyAttempts } from "~/lib/auth.server";
import { getCompanyByOwner } from "~/lib/company.server";
import { notify, recentUnread } from "~/lib/notify.server";
import { hasContactInfo } from "~/lib/offer-format";
import { pageUrl } from "~/lib/page-url";
import { Alert } from "~/components/Form";

export function meta() {
  return [{ title: `Mesajlar | ${SITE.name}` }, { name: "robots", content: "noindex" }];
}

/** Talep sahibi ile teklif veren firma arasındaki yazışma. Müşteri: /mesaj/:talep/:firma, firma: /mesaj/:talep */
async function load(request: Request, talep: string, firma?: string) {
  const user = await requireUser(request);
  const db = getDb();
  const r = await db.select({ id: requests.id, userId: requests.userId, status: requests.status, service: services.name, customerName: users.name }).from(requests).innerJoin(services, eq(services.id, requests.serviceId)).innerJoin(users, eq(users.id, requests.userId)).where(eq(requests.id, talep)).get();
  if (!r) throw data("Bulunamadı", { status: 404 });
  let companyId: string;
  let side: "customer" | "company";
  if (r.userId === user.id) {
    if (!firma) throw redirect(`/taleplerim/${talep}`);
    companyId = firma;
    side = "customer";
  } else {
    const c = await getCompanyByOwner(user.id);
    if (!c) throw data("Bulunamadı", { status: 404 });
    companyId = c.id;
    side = "company";
  }
  const offer = await db.select({ status: offers.status }).from(offers).where(and(eq(offers.requestId, talep), eq(offers.companyId, companyId))).get();
  const company = await db.select({ id: companies.id, title: companies.title, slug: companies.slug, ownerUserId: companies.ownerUserId }).from(companies).where(eq(companies.id, companyId)).get();
  if (!offer || !company) throw data("Bu yazışmaya erişimin yok", { status: 404 });
  return { user, r, company, side, offer };
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const { user, r, company, side, offer } = await load(request, params.talep, params.firma);
  const db = getDb();
  const list = await db.select().from(messages).where(and(eq(messages.requestId, r.id), eq(messages.companyId, company.id))).orderBy(asc(messages.createdAt));
  await db.update(messages).set({ readAt: new Date() }).where(and(eq(messages.requestId, r.id), eq(messages.companyId, company.id), ne(messages.senderUserId, user.id), isNull(messages.readAt)));
  const [first, ...rest] = r.customerName.split(" ");
  return {
    side,
    service: r.service,
    other: side === "customer" ? company.title : `${first} ${rest.length ? rest[rest.length - 1].charAt(0) + "." : ""}`,
    backUrl: side === "customer" ? `/taleplerim/${r.id}` : `/firma/talepler/${r.id}`,
    accepted: offer.status === "accepted",
    closed: !["open", "accepted"].includes(r.status) || offer.status === "withdrawn",
    list: list.map((m) => ({ id: m.id, mine: m.senderUserId === user.id, body: m.body, at: m.createdAt.toISOString(), read: Boolean(m.readAt) })),
  };
}

export async function action({ request, params }: Route.ActionArgs) {
  const { user, r, company, side, offer } = await load(request, params.talep, params.firma);
  const form = await request.formData();
  const body = String(form.get("body") ?? "").trim();
  if (await tooManyAttempts(`mesaj:${user.id}`, 60, 60)) return data({ error: "Çok fazla mesaj gönderdin. Biraz sonra tekrar dene." }, 429);
  if (body.length < 1) return data({ error: "Boş mesaj gönderilemez." }, 400);
  if (body.length > 2000) return data({ error: "Mesaj en fazla 2000 karakter olabilir." }, 400);
  if (!["open", "accepted"].includes(r.status) || offer.status === "withdrawn") return data({ error: "Bu yazışma kapandı." }, 400);
  if (offer.status !== "accepted" && hasContactInfo(body)) return data({ error: "Teklif kabul edilmeden telefon ya da e-posta paylaşılamaz. Kabulden sonra iletişim bilgileriniz otomatik paylaşılır." }, 400);
  await recordAttempt(`mesaj:${user.id}`);
  const db = getDb();
  await db.insert(messages).values({ id: crypto.randomUUID(), requestId: r.id, companyId: company.id, senderUserId: user.id, body });
  const to = side === "customer" ? company.ownerUserId : r.userId;
  const url = side === "customer" ? `/mesaj/${r.id}` : `/mesaj/${r.id}/${company.id}`;
  // Aynı yazışmadan 15 dakika içinde okunmamış bildirim varsa tekrar e-posta atma.
  const quiet = await recentUnread(to, "message", url, 15);
  await notify(to, "message", { title: `Yeni mesaj: ${side === "customer" ? "müşteriden" : company.title}`, text: body.slice(0, 160), url }, { email: !quiet, origin: new URL(request.url).origin, button: "Mesajı oku ve cevapla" });
  return redirect(pageUrl(request).pathname);
}

export default function Mesaj({ loaderData: d, actionData }: Route.ComponentProps) {
  const nav = useNavigation();
  const formRef = useRef<HTMLFormElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (nav.state === "idle") formRef.current?.reset();
    // Yalnızca yazışma kutusunu en alta kaydır; sayfanın kendisi yerinden oynamasın.
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [nav.state, d.list.length]);
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:py-12">
      <Link to={d.backUrl} className="text-sm text-slate-500 hover:text-brand-700">← Talebe dön</Link>
      <div className="mt-3 rounded-3xl bg-white ring-1 ring-slate-200/70">
        <div className="border-b border-slate-100 px-4 py-4 md:px-6">
          <p className="font-bold text-ink">{d.other}</p>
          <p className="text-xs text-slate-500">{d.service}{d.accepted ? " · Teklif kabul edildi" : ""}</p>
        </div>
        <div ref={listRef} className="max-h-[55vh] min-h-[260px] space-y-3 overflow-y-auto bg-cream/60 px-4 py-5 md:px-6">
          {d.list.length === 0 && <p className="py-10 text-center text-sm text-slate-500">Henüz mesaj yok. Sorunu sor, detayları netleştir.</p>}
          {d.list.map((m) => (
            <div key={m.id} className={`flex ${m.mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${m.mine ? "rounded-br-md bg-brand-600 text-white" : "rounded-bl-md bg-white text-ink ring-1 ring-slate-200"}`}>
                <p className="whitespace-pre-line [overflow-wrap:anywhere]">{m.body}</p>
                <p className={`mt-1 text-[11px] ${m.mine ? "text-white/70" : "text-slate-400"}`}>
                  {new Date(m.at).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}{m.mine && (m.read ? " · Okundu" : "")}
                </p>
              </div>
            </div>
          ))}
        </div>
        {d.closed ? (
          <p className="px-6 py-4 text-sm text-slate-500">Bu yazışma kapandı.</p>
        ) : (
          <Form ref={formRef} method="post" className="flex items-end gap-2 border-t sm:gap-3 border-slate-100 p-4">
            <textarea name="body" rows={2} required maxLength={2000} placeholder="Mesajını yaz…" className="min-w-0 flex-1 resize-none rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100" />
            <button disabled={nav.state !== "idle"} className="rounded-full bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-60">Gönder</button>
          </Form>
        )}
        {actionData && "error" in actionData && <div className="px-4 pb-4"><Alert>{actionData.error}</Alert></div>}
        {!d.accepted && !d.closed && <p className="px-6 pb-4 text-xs text-slate-500">Güvenliğin için teklif kabul edilene kadar telefon ve e-posta paylaşılmaz.</p>}
      </div>
    </div>
  );
}
