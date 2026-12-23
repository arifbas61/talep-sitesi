import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import type { HeaderUser } from "./Header";

type Rol = "alan" | "veren";
type Adim = { simge: string; baslik: string; metin: string; git?: { to: string; yazi: string } };

/** Turu açmak için: window.dispatchEvent(new Event(TUR_OLAYI)) */
export const TUR_OLAYI = "tanitim-turu";

// Kendiliğinden yalnızca giriş yapmış kullanıcıya, bu sayfalarda ve bir kez açılır.
const OTOMATIK = ["/hesabim", "/hesabim/firma", "/firma/talepler", "/taleplerim"];
const anahtar = (rol: Rol) => `tur-goruldu-${rol}`;

function adimlar(rol: Rol, girisli: boolean): Adim[] {
  if (rol === "alan") {
    return [
      { simge: "📝", baslik: "Talep oluştur", metin: "Hizmeti seç, birkaç soruyu yanıtla, il ve ilçeni gir. Ücretsizdir.", git: { to: "/talep-olustur", yazi: "Talep oluştur" } },
      { simge: "📨", baslik: "Talebin hizmet verenlere gider", metin: "O işi senin bölgende yapan onaylı firma ve ustalar talebini görür. Teklif geldikçe e-posta alırsın." },
      { simge: "📋", baslik: "Tekliflerini tek yerde gör", metin: "Gelen teklifler “Taleplerim” sayfasında fiyat, süre ve açıklamayla listelenir.", git: girisli ? { to: "/taleplerim", yazi: "Taleplerim" } : undefined },
      { simge: "🤝", baslik: "Karşılaştır ve seç", metin: "Hizmet verenle mesajlaşabilirsin. Bir teklifi kabul edince telefonlar karşılıklı açılır. Kabul etmek zorunda değilsin." },
      { simge: "⭐", baslik: "İş bitince değerlendir", metin: "Puanın ve yorumun hizmet verenin profilinde görünür, sonrakilere yol gösterir." },
    ];
  }
  return [
    { simge: "👤", baslik: "Profilini oluştur", metin: "Firma ya da bireysel usta olarak bilgilerini gir. Kayıt ücretsizdir.", git: girisli ? { to: "/hesabim/firma", yazi: "Hizmet veren profilim" } : { to: "/hizmet-ver", yazi: "Hizmet veren olarak katıl" } },
    { simge: "🧰", baslik: "Hizmetlerini ve illerini seç", metin: "Sana yalnızca seçtiğin işler ve iller için talep gösterilir. Sonra sayfanın en altından onaya gönder." },
    { simge: "✅", baslik: "Onayını bekle", metin: "Profilin genellikle 1 iş günü içinde incelenir. Onaylanınca e-posta alırsın." },
    { simge: "🔎", baslik: "“İş fırsatları”na bak", metin: "“Açık talepler” sekmesinde sana uygun işler, “Tekliflerim” sekmesinde verdiklerin durur. Yeni talepte e-posta da gelir.", git: girisli ? { to: "/firma/talepler", yazi: "İş fırsatları" } : undefined },
    { simge: "💬", baslik: "Teklif ver ve işi al", metin: "Fiyatını, süreni ve açıklamanı yaz. Teklif vermek ücretsizdir. Teklifin kabul edilirse telefonlar karşılıklı açılır." },
  ];
}

function oku(k: string) {
  try { return localStorage.getItem(k); } catch { return "1"; }
}
function yaz(k: string) {
  try { localStorage.setItem(k, "1"); } catch { /* gizli sekme: yalnızca bu sefer hatırlanmaz */ }
}

export function TanitimTuru({ user }: { user: HeaderUser }) {
  const { pathname } = useLocation();
  const [acik, setAcik] = useState(false);
  const [rol, setRol] = useState<Rol | null>(null);
  const [sira, setSira] = useState(0);
  const kutu = useRef<HTMLDivElement>(null);
  const kendiRolu: Rol | null = user ? (user.accountType === "company" ? "veren" : "alan") : null;

  useEffect(() => {
    const ac = () => { setRol(kendiRolu); setSira(0); setAcik(true); };
    window.addEventListener(TUR_OLAYI, ac);
    return () => window.removeEventListener(TUR_OLAYI, ac);
  }, [kendiRolu]);

  useEffect(() => {
    if (!kendiRolu || !OTOMATIK.includes(pathname) || oku(anahtar(kendiRolu))) return;
    yaz(anahtar(kendiRolu));
    setRol(kendiRolu); setSira(0); setAcik(true);
  }, [kendiRolu, pathname]);

  useEffect(() => {
    if (!acik) return;
    const onceki = document.activeElement as HTMLElement | null;
    const tus = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAcik(false);
      if (e.key !== "Tab" || !kutu.current) return;
      const liste = kutu.current.querySelectorAll<HTMLElement>("a, button");
      const ilk = liste[0], son = liste[liste.length - 1];
      if (e.shiftKey && (document.activeElement === ilk || document.activeElement === kutu.current)) { e.preventDefault(); son?.focus(); }
      else if (!e.shiftKey && document.activeElement === son) { e.preventDefault(); ilk?.focus(); }
    };
    document.addEventListener("keydown", tus);
    document.body.style.overflow = "hidden";
    kutu.current?.focus();
    return () => { document.removeEventListener("keydown", tus); document.body.style.overflow = ""; onceki?.focus(); };
  }, [acik]);

  if (!acik) return null;
  const liste = rol ? adimlar(rol, !!user) : [];
  const adim = liste[sira];
  const son = sira === liste.length - 1;
  const kapat = () => setAcik(false);

  return (
    <div className="fixed inset-0 z-[60] grid place-items-end bg-ink/60 p-3 sm:place-items-center">
      <div ref={kutu} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Tanıtım turu" className="max-h-full w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 text-center shadow-2xl outline-none">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
            {rol ? `${rol === "alan" ? "Hizmet alan" : "Hizmet veren"} · ${sira + 1}/${liste.length}` : "Tanıtım turu"}
          </p>
          <button type="button" onClick={kapat} className="-mr-2 rounded-full px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100">Kapat</button>
        </div>

        {!rol || !adim ? (
          <>
            <h2 className="mt-3 text-2xl font-extrabold text-ink">birtalep nasıl kullanılır?</h2>
            <p className="mt-2 text-slate-600">Sana uygun olanı seç, adım adım gösterelim.</p>
            <div className="mt-5 grid gap-3">
              <button type="button" onClick={() => { setRol("alan"); setSira(0); }} className="rounded-2xl bg-brand-600 px-5 py-4 font-semibold text-white">Hizmet alacağım</button>
              <button type="button" onClick={() => { setRol("veren"); setSira(0); }} className="rounded-2xl bg-ink px-5 py-4 font-semibold text-white">Bu hizmeti veriyorum</button>
            </div>
          </>
        ) : (
          <>
            <div aria-live="polite" className="mt-3 min-h-52">
              <div aria-hidden className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-100 text-3xl">{adim.simge}</div>
              <h2 className="mt-4 text-xl font-extrabold text-ink">{adim.baslik}</h2>
              <p className="mt-2 text-slate-600">{adim.metin}</p>
              {adim.git && (
                <Link to={adim.git.to} onClick={kapat} className="mt-3 inline-block py-2 font-semibold text-brand-700 underline">{adim.git.yazi} →</Link>
              )}
            </div>
            <div aria-hidden className="mt-4 flex justify-center gap-1.5">
              {liste.map((a, i) => <span key={a.baslik} className={`h-2 rounded-full ${i === sira ? "w-6 bg-brand-600" : "w-2 bg-slate-200"}`} />)}
            </div>
            <div className="mt-5 flex gap-3">
              {(sira > 0 || !user) && (
                <button type="button" onClick={() => (sira > 0 ? setSira(sira - 1) : setRol(null))} className="flex-1 rounded-full px-5 py-3 font-semibold text-slate-700 ring-1 ring-slate-300">Geri</button>
              )}
              <button type="button" onClick={() => (son ? kapat() : setSira(sira + 1))} className="flex-1 rounded-full bg-brand-600 px-5 py-3 font-semibold text-white">{son ? "Bitir" : "İleri"}</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
