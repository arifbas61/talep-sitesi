import { Link } from "react-router";
import type { Route } from "./+types/hizmet-ver";
import { SITE } from "~/config";
import { listSectorsWithServices } from "~/lib/catalog.server";

export function meta() {
  return [
    { title: `Hizmet veren olarak katılın, yeni müşteriler bulun | ${SITE.name}` },
    { name: "description", content: "Firmanızı ücretsiz kaydedin, hizmet verdiğiniz alan ve illerdeki taleplere teklif verin." },
  ];
}

export async function loader() {
  const sectors = await listSectorsWithServices();
  return { services: sectors.flatMap((s) => s.services.slice(0, 2).map((v) => ({ ...v, icon: s.icon }))) };
}

const reasons = [
  { t: "Hazır müşteri talepleri", d: "Seçtiğiniz hizmet alanı ve illerde yeni bir talep açıldığında anında bildirim alırsınız." },
  { t: "Reklam bütçesi gerekmez", d: "Müşteri ihtiyacını zaten yazmış olur; siz yalnızca işinize uygun taleplere teklif verirsiniz." },
  { t: "Onaylı firma rozeti", d: "Vergi levhası ve belgeleriniz kontrol edilir, profilinizde güven veren rozet görünür." },
  { t: "Yorumlarla öne çıkın", d: "Tamamlanan işlerden gelen gerçek müşteri puanları profilinizde birikir." },
  { t: "Mesajla netleştirin", d: "Teklif vermeden önce veya sonra müşteriyle site içinden yazışın, detayları konuşun." },
  { t: "Mobil uyumlu panel", d: "Talepleri, tekliflerinizi ve mesajlarınızı telefondan da kolayca yönetin." },
];

const steps = [
  { t: "Ücretsiz kaydolun", d: "Firma bilgilerinizi ve vergi numaranızı girin." },
  { t: "Hizmet ve bölge seçin", d: "Hangi hizmetleri hangi illerde verdiğinizi işaretleyin." },
  { t: "Belgelerinizi yükleyin", d: "Ekibimiz kontrol eder, onaylı rozetinizi verir." },
  { t: "Teklif verin, iş alın", d: "Uygun taleplere fiyat ve süreyle teklif gönderin." },
];

export default function HizmetVer({ loaderData }: Route.ComponentProps) {
  return (
    <>
      <section className="bg-brand-900 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-100">Hizmet verenler için</p>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight md:text-5xl">Daha çok müşteriye ulaşın, daha çok iş alın</h1>
            <p className="mt-5 text-lg text-brand-100">İhtiyacını yazan müşteriler sizi bekliyor. Kayıt ücretsiz, 5 dakikanızı alır.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/kayit?tur=firma" className="rounded-lg bg-white px-6 py-3 font-semibold text-brand-900 hover:bg-brand-50">Ücretsiz üye ol</Link>
              <Link to="/giris" className="rounded-lg px-6 py-3 font-semibold text-white ring-1 ring-white/40 hover:bg-white/10">Hesabım var, giriş yap</Link>
            </div>
          </div>
          <div className="rounded-3xl bg-white/10 p-6">
            <p className="font-semibold">Hizmet verdiğiniz alanı seçin</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {loaderData.services.map((s) => (
                <Link key={s.id} to={`/kayit?tur=firma&hizmet=${s.slug}`} className="rounded-full bg-white/15 px-3 py-1.5 text-sm hover:bg-white hover:text-brand-900">{s.icon} {s.name}</Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-2xl font-bold text-slate-900 md:text-3xl">Neden {SITE.name}?</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {reasons.map((r) => (
            <div key={r.t} className="rounded-2xl border border-slate-200 p-6">
              <p className="font-semibold text-slate-900">{r.t}</p>
              <p className="mt-2 text-slate-600">{r.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-center text-2xl font-bold text-slate-900 md:text-3xl">Dört adımda başlayın</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.t} className="rounded-2xl bg-white p-6 ring-1 ring-slate-200">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-600 font-bold text-white">{i + 1}</span>
                <p className="mt-4 font-semibold text-slate-900">{s.t}</p>
                <p className="mt-1 text-sm text-slate-600">{s.d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 text-center">
            <Link to="/kayit?tur=firma" className="inline-block rounded-lg bg-brand-600 px-8 py-3 font-semibold text-white hover:bg-brand-700">Hemen ücretsiz üye ol</Link>
          </div>
        </div>
      </section>
    </>
  );
}
