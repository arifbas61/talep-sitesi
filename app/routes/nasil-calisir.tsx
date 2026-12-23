import { Link } from "react-router";
import { SITE } from "~/config";
import { seo } from "~/lib/seo";
import { TUR_OLAYI } from "~/components/TanitimTuru";

export function meta() {
  return seo({ title: `Nasıl çalışır? | ${SITE.name}`, description: "Bir talep yaz, onaylı firma ve ustalardan teklifler gelsin, karşılaştır ve seç. birtalep adım adım nasıl çalışır?", path: "/nasil-calisir" });
}

const customer = [
  { t: "İhtiyacını birkaç soruda anlat", d: "Hizmeti seç, işine özel soruları yanıtla, il ve ilçeni gir. İstersen iletişim bilgilerin gizli kalsın." },
  { t: "Firmalardan teklif al", d: "Talebin, o alanda ve bölgende çalışan onaylı firmalara iletilir. Teklifler fiyat, süre ve açıklamayla gelir." },
  { t: "Karşılaştır, sor, seç", d: "Puanlara ve yorumlara bak, firmalarla mesajlaş. Beğendiğin teklifi kabul et, diğerleri otomatik kapanır." },
  { t: "İş bitince değerlendir", d: "Puan ve yorumun firmanın profilinde görünür, diğer müşterilere yol gösterir." },
];
const company = [
  { t: "Ücretsiz kaydol", d: "Firma bilgilerini, hizmet alanlarını ve illeri seç." },
  { t: "Onaylı rozetini al", d: "Belgelerin kontrol edilir, profilin onaylı olarak yayınlanır." },
  { t: "Taleplere teklif ver", d: "Yeni talepler bildirim olarak gelir, uygun olanlara teklif ver." },
];

export default function NasilCalisir() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-center text-3xl font-bold text-slate-900 md:text-4xl">Nasıl çalışır?</h1>
      <p className="mt-3 text-center text-slate-600">Hizmet almak ücretsizdir ve hiçbir teklifi kabul etme zorunluluğu yoktur.</p>
      <div className="mt-5 text-center">
        <button type="button" onClick={() => window.dispatchEvent(new Event(TUR_OLAYI))} className="rounded-full bg-accent-500 px-6 py-3 font-semibold text-ink hover:brightness-95">▶ Tanıtım turunu başlat</button>
      </div>

      <h2 className="mt-12 text-xl font-semibold text-slate-900">Hizmet almak isteyenler için</h2>
      <ol className="mt-5 grid gap-5 md:grid-cols-2">
        {customer.map((s, i) => (
          <li key={s.t} className="flex gap-4 rounded-2xl border border-slate-200 p-5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-600 font-bold text-white">{i + 1}</span>
            <div><p className="font-semibold text-slate-900">{s.t}</p><p className="mt-1 text-slate-600">{s.d}</p></div>
          </li>
        ))}
      </ol>
      <div className="mt-6"><Link to="/talep-olustur" className="inline-block rounded-lg bg-brand-600 px-5 py-2.5 font-semibold text-white">Talep oluştur</Link></div>

      <h2 className="mt-14 text-xl font-semibold text-slate-900">Hizmet verenler için (usta ve firmalar)</h2>
      <ol className="mt-5 grid gap-5 md:grid-cols-3">
        {company.map((s, i) => (
          <li key={s.t} className="rounded-2xl border border-slate-200 p-5">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-900 font-bold text-white">{i + 1}</span>
            <p className="mt-3 font-semibold text-slate-900">{s.t}</p><p className="mt-1 text-slate-600">{s.d}</p>
          </li>
        ))}
      </ol>
      <div className="mt-6"><Link to="/hizmet-ver" className="inline-block rounded-lg border border-slate-300 px-5 py-2.5 font-semibold text-slate-800">Hizmet veren olarak katıl</Link></div>
    </div>
  );
}
