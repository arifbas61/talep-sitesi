import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";

/** Chrome'un "yükle" olayı sayfa açılır açılmaz gelebilir; bu yüzden modül yüklenirken dinlenir. */
type KurulumOlayi = Event & { prompt: () => Promise<void> };
let kurulum: KurulumOlayi | null = null;
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    kurulum = e as KurulumOlayi;
    window.dispatchEvent(new Event("uygulama-durumu"));
  });
  window.addEventListener("appinstalled", () => {
    kurulum = null;
    window.dispatchEvent(new Event("uygulama-durumu"));
  });
}

const kuruluMu = () => window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
const iosMu = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const uygulamaIciMi = () => /Instagram|FBAN|FBAV/.test(navigator.userAgent);
const bildirimDestegi = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

const anahtarBayt = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function sunucuya(method: "POST" | "DELETE", sub: PushSubscription) {
  const res = await fetch("/bildirim-aboneligi", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(sub.toJSON()) });
  if (!res.ok) throw new Error(String(res.status));
}

/** İzin ister ve bu cihazı bildirimlere kaydeder. İzin verilmezse false döner. */
async function bildirimAc() {
  if ((await Notification.requestPermission()) !== "granted") return false;
  const reg = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;
  const { key } = (await (await fetch("/bildirim-aboneligi")).json()) as { key: string };
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: anahtarBayt(key) }));
  await sunucuya("POST", sub);
  return true;
}

async function kurulumuBaslat() {
  const olay = kurulum;
  if (!olay) return false;
  kurulum = null;
  await olay.prompt();
  window.dispatchEvent(new Event("uygulama-durumu"));
  return true;
}

/** Her sayfada çalışır: servis çalışanını kaydeder, açık aboneliği şu anki oturuma bağlar. */
export function UygulamaHazirlik({ girisli }: { girisli: boolean }) {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").then(async (reg) => {
      if (!girisli || !bildirimDestegi() || Notification.permission !== "granted") return;
      const sub = await reg.pushManager.getSubscription();
      if (sub) await sunucuya("POST", sub);
    }).catch(() => { /* bildirim olmadan da site çalışır */ });
  }, [girisli]);
  return null;
}

type Durum = { hazir: boolean; kurulu: boolean; ios: boolean; uygulamaIci: boolean; yuklenebilir: boolean; bildirim: "yok" | "kapali" | "acik" | "engelli" };

export function UygulamaKarti({ girisli, className = "" }: { girisli: boolean; className?: string }) {
  const [d, setD] = useState<Durum>({ hazir: false, kurulu: false, ios: false, uygulamaIci: false, yuklenebilir: false, bildirim: "yok" });
  const [mesaj, setMesaj] = useState("");
  const [bekliyor, setBekliyor] = useState(false);

  async function yenile() {
    let bildirim: Durum["bildirim"] = "yok";
    if (bildirimDestegi()) {
      if (Notification.permission === "denied") bildirim = "engelli";
      else {
        const reg = await navigator.serviceWorker.getRegistration();
        bildirim = Notification.permission === "granted" && (await reg?.pushManager.getSubscription()) ? "acik" : "kapali";
      }
    }
    setD({ hazir: true, kurulu: kuruluMu(), ios: iosMu(), uygulamaIci: uygulamaIciMi(), yuklenebilir: !!kurulum, bildirim });
  }
  useEffect(() => {
    const f = () => void yenile();
    f();
    window.addEventListener("uygulama-durumu", f);
    return () => window.removeEventListener("uygulama-durumu", f);
  }, []);

  async function yukle() {
    await kurulumuBaslat();
    await yenile();
  }

  async function ac() {
    setBekliyor(true);
    setMesaj("");
    try {
      if (await bildirimAc()) setMesaj("Anlık bildirimler bu cihazda açıldı.");
    } catch {
      setMesaj("Bildirim açılamadı. Biraz sonra tekrar dene.");
    }
    await yenile();
    setBekliyor(false);
  }

  async function kapat() {
    setBekliyor(true);
    try {
      const sub = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();
      if (sub) {
        await sunucuya("DELETE", sub).catch(() => {});
        await sub.unsubscribe();
      }
      setMesaj("Anlık bildirimler bu cihazda kapatıldı.");
    } finally {
      await yenile();
      setBekliyor(false);
    }
  }

  if (!d.hazir) return null;
  const dugme = "rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60";
  return (
    <section className={`rounded-3xl bg-white p-6 ring-1 ring-slate-200/70 ${className}`}>
      <h2 className="text-lg font-bold text-ink">📲 birtalep telefonunda</h2>

      {d.kurulu ? (
        <p className="mt-2 text-sm text-slate-600">Uygulama olarak kullanıyorsun.</p>
      ) : d.uygulamaIci ? (
        <p className="mt-2 text-sm text-slate-600">Ana ekrana eklemek için bu sayfayı telefonunun tarayıcısında aç (sağ üstteki ⋯ menüsünden “Tarayıcıda aç”).</p>
      ) : d.yuklenebilir ? (
        <div className="mt-2">
          <p className="text-sm text-slate-600">Ana ekranına ekle, uygulama gibi tek dokunuşla aç.</p>
          <button type="button" onClick={yukle} className={`mt-3 ${dugme}`}>Uygulamayı indir</button>
        </div>
      ) : d.ios ? (
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-slate-600">
          <li>Safari’de <strong>Paylaş</strong> düğmesine dokun (kare ve yukarı ok; bazı telefonlarda ⋯ menüsünün içinde).</li>
          <li><strong>Ana Ekrana Ekle</strong>’yi seç, sonra <strong>Ekle</strong>’ye dokun.</li>
          <li>birtalep’i ana ekrandaki simgesinden aç.</li>
        </ol>
      ) : (
        <p className="mt-2 text-sm text-slate-600">Tarayıcının menüsünden (⋮) “Ana ekrana ekle” ya da “Uygulamayı yükle” seçeneğine dokun.</p>
      )}

      <div className="mt-5 border-t border-slate-100 pt-4">
        <p className="font-semibold text-ink">Anlık bildirim</p>
        {!girisli ? (
          <p className="mt-1 text-sm text-slate-600">Açmak için <Link to="/giris?sonra=/uygulama" className="font-semibold text-brand-700 underline">giriş yap</Link>.</p>
        ) : d.bildirim === "acik" ? (
          <>
            <p className="mt-1 text-sm text-slate-600">Açık. Yeni talep, teklif ve mesajlar bu cihaza gelir.</p>
            <button type="button" onClick={kapat} disabled={bekliyor} className="mt-2 py-2 text-sm font-semibold text-slate-500 underline">Bu cihazda kapat</button>
          </>
        ) : d.bildirim === "kapali" ? (
          <>
            <p className="mt-1 text-sm text-slate-600">Yeni talep, teklif ve mesajlar anında telefonuna gelsin.</p>
            <button type="button" onClick={ac} disabled={bekliyor} className={`mt-3 ${dugme}`}>Bildirimleri aç</button>
          </>
        ) : d.bildirim === "engelli" ? (
          <p className="mt-1 text-sm text-slate-600">Bildirimler tarayıcı ayarlarında engellenmiş. Site ayarlarından birtalep için izin ver.</p>
        ) : (
          <p className="mt-1 text-sm text-slate-600">{d.ios && !d.kurulu ? "iPhone’da bildirim için önce birtalep’i ana ekrana ekleyip oradan aç." : "Bu tarayıcı anlık bildirimi desteklemiyor. E-posta bildirimleri gelmeye devam eder."}</p>
        )}
        {mesaj && <p role="status" className="mt-2 text-sm font-semibold text-brand-700">{mesaj}</p>}
      </div>
    </section>
  );
}

/** Telefonda ana sayfanın en üstünde durur. Android'de dokununca kurulum başlar, diğerlerinde adımlar açılır. */
export function IndirSeridi() {
  const { pathname } = useLocation();
  const git = useNavigate();
  if (pathname !== "/") return null;
  return (
    <Link
      to="/uygulama"
      onClick={(e) => {
        if (!kurulum) return;
        e.preventDefault();
        void kurulumuBaslat().catch(() => git("/uygulama"));
      }}
      className="flex items-center gap-3 bg-brand-700 px-4 py-2.5 text-white md:hidden [@media(display-mode:standalone)]:hidden"
    >
      <img src="/simge-192.png" alt="" width={36} height={36} className="size-9 shrink-0 rounded-xl ring-1 ring-white/30" />
      <span className="flex-1 leading-tight">
        <span className="block text-sm font-bold">birtalep uygulaması</span>
        <span className="block text-xs text-white/85">Ücretsiz, teklifleri anında gör</span>
      </span>
      <span className="shrink-0 rounded-full bg-white px-4 py-2 text-sm font-bold text-brand-700">Hemen indir</span>
    </Link>
  );
}

/** Ana ekrana eklenmiş uygulamada, bildirimler kapalıyken ana sayfanın altında durur. */
export function BildirimCubugu({ girisli }: { girisli: boolean }) {
  const { pathname } = useLocation();
  const [durum, setDurum] = useState<"gizli" | "kapali" | "bekliyor" | "acildi" | "hata">("gizli");
  useEffect(() => {
    if (pathname !== "/" || !kuruluMu() || !bildirimDestegi() || Notification.permission === "denied") return setDurum("gizli");
    let iptal = false;
    void navigator.serviceWorker.getRegistration()
      .then((reg) => reg?.pushManager.getSubscription())
      .then((sub) => { if (!iptal) setDurum(girisli && sub && Notification.permission === "granted" ? "gizli" : "kapali"); });
    return () => { iptal = true; };
  }, [pathname, girisli]);
  useEffect(() => {
    if (durum !== "acildi") return;
    const z = setTimeout(() => setDurum("gizli"), 4000);
    return () => clearTimeout(z);
  }, [durum]);

  async function ac() {
    setDurum("bekliyor");
    try {
      setDurum((await bildirimAc()) ? "acildi" : Notification.permission === "denied" ? "gizli" : "kapali");
    } catch {
      setDurum("hata");
    }
  }

  if (durum === "gizli") return null;
  const dugme = "shrink-0 rounded-full bg-brand-600 px-5 py-3 text-sm font-bold text-white disabled:opacity-60";
  return (
    <>
      <div aria-hidden className="h-24" />
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-lg">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <p role="status" className="flex-1 text-sm font-semibold leading-snug text-ink">
            {durum === "acildi" ? "✓ Bildirimler açıldı." : durum === "hata" ? "Bildirim açılamadı. Biraz sonra tekrar dene." : girisli ? "🔔 Yeni talep, teklif ve mesajları anında öğren." : "🔔 Bildirim almak için önce giriş yap."}
          </p>
          {durum === "acildi" ? null : girisli ? (
            <button type="button" onClick={ac} disabled={durum === "bekliyor"} className={dugme}>Bildirimleri aç</button>
          ) : (
            <Link to="/giris?sonra=/" className={dugme}>Giriş yap</Link>
          )}
        </div>
      </div>
    </>
  );
}
