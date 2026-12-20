import { Link } from "react-router";
import type { Route } from "./+types/son-talepler";
import { listRecentRequests } from "~/lib/recent-requests.server";
import { RecentRequestList } from "~/components/RecentRequests";
import { seo } from "~/lib/seo";

export function meta({}: Route.MetaArgs) {
  return seo({
    title: "Son talepler: şu an teklif bekleyen işler | birtalep",
    description: "birtalep'te son açılan hizmet talepleri. Firmaysan ücretsiz kaydol, bölgendeki işlere teklif ver.",
    path: "/son-talepler",
  });
}

export async function loader() {
  return { items: await listRecentRequests(48) };
}

export default function SonTalepler({ loaderData }: Route.ComponentProps) {
  const { items } = loaderData;
  const open = items.filter((i) => i.status === "open").length;
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-14">
      <h1 className="text-3xl font-extrabold tracking-tight text-ink md:text-4xl">Son talepler</h1>
      <p className="mt-2 max-w-2xl text-slate-600">
        Son 60 günde açılan işler. {open > 0 && <>Şu an <strong>{open}</strong> talep teklif bekliyor. </>}
        Kişisel bilgiler gizlidir; detayları yalnızca onaylı firmalar görür.
      </p>
      <div className="mt-8">
        {items.length ? (
          <RecentRequestList items={items} />
        ) : (
          <div className="rounded-3xl bg-white p-8 text-center ring-1 ring-ink/5">
            <p className="text-lg font-bold text-ink">İlk talebi sen aç</p>
            <p className="mt-1 text-slate-600">Henüz yeni talep yok. Talep oluştur, bölgendeki firmalar sana teklif göndersin.</p>
            <Link to="/talep-olustur" className="mt-4 inline-block rounded-full bg-brand-600 px-6 py-3 font-semibold text-white">Talep oluştur</Link>
          </div>
        )}
      </div>
      <div className="mt-10 rounded-3xl bg-ink p-6 text-white md:flex md:items-center md:justify-between">
        <div>
          <p className="text-lg font-bold">Bu işleri sen mi yapıyorsun?</p>
          <p className="text-white/70">Ücretsiz kaydol, belgelerini yükle, bölgendeki taleplere teklif ver.</p>
        </div>
        <Link to="/hizmet-ver" className="mt-4 inline-block rounded-full bg-accent-500 px-6 py-3 font-semibold text-ink md:mt-0">Hizmet veren olarak katıl</Link>
      </div>
    </div>
  );
}
