import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { CONSENT_COOKIE, CONSENT_KEY, GOOGLE_DONUSUM_KAYIT, GOOGLE_DONUSUM_TALEP, GOOGLE_TAG_ID, META_PIXEL_ID } from "~/lib/meta";

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown };
declare global {
  interface Window { fbq?: Fbq; _fbq?: Fbq; dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void }
}

function readConsent(): "evet" | "hayir" | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "evet" || v === "hayir" ? v : null;
  } catch {
    return null;
  }
}

function saveConsent(v: "evet" | "hayir") {
  try { localStorage.setItem(CONSENT_KEY, v); } catch { /* yok */ }
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${v}; Path=/; Max-Age=${180 * 86400}; SameSite=Lax${secure}`;
}

function loadPixel() {
  if (window.fbq) return;
  const f: Fbq = function (...args: unknown[]) {
    if (f.callMethod) f.callMethod(...args); else f.queue!.push(args);
  } as Fbq;
  f.push = f; f.loaded = true; f.version = "2.0"; f.queue = [];
  window.fbq = f; window._fbq = f;
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(s);
  window.fbq("init", META_PIXEL_ID);
}

function loadGoogleTag() {
  if (window.gtag) {
    window.gtag("consent", "update", consentState("granted"));
    return;
  }
  window.dataLayer = window.dataLayer || [];
  // gtag.js kuyrukta dizi değil "arguments" nesnesi bekler.
  window.gtag = function () { window.dataLayer!.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", GOOGLE_TAG_ID);
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_TAG_ID}`;
  document.head.appendChild(s);
}

function consentState(v: "granted" | "denied") {
  return { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v };
}

/** Sayfa değişimi ve dönüşüm olaylarını Meta'ya bildirir, Google Ads etiketini yükler; çerez izni yoksa hiçbir şey yüklenmez. */
export function MetaOlcum() {
  const location = useLocation();
  const [consent, setConsent] = useState<"evet" | "hayir" | null | "yukleniyor">("yukleniyor");

  useEffect(() => {
    setConsent(readConsent());
    const open = () => setConsent(null);
    window.addEventListener("cerez-tercihleri", open);
    return () => window.removeEventListener("cerez-tercihleri", open);
  }, []);

  useEffect(() => {
    if (consent === "hayir") window.gtag?.("consent", "update", consentState("denied"));
    if (consent !== "evet") return;
    loadPixel();
    loadGoogleTag();
    const params = new URLSearchParams(location.search);
    const olay = params.get("olay");
    window.fbq!("track", "PageView");
    if (olay) {
      const donusum = params.get("yeni") === "1" ? GOOGLE_DONUSUM_TALEP : params.get("hosgeldin") ? GOOGLE_DONUSUM_KAYIT : null;
      if (donusum) window.gtag!("event", "conversion", { send_to: donusum, transaction_id: olay });
      if (params.get("yeni") === "1") window.fbq!("track", "Lead", {}, { eventID: olay });
      else if (params.get("hosgeldin") === "firma") window.fbq!("track", "CompleteRegistration", { content_name: "hizmet veren" }, { eventID: olay });
      else if (params.get("hosgeldin")) window.fbq!("track", "CompleteRegistration", { content_name: "hizmet alan" }, { eventID: olay });
    }
  }, [consent, location.pathname, location.search]);

  // Olay kimliği adres çubuğunda kalmasın (yenilemede tekrar sayılmasın).
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (!params.has("olay")) return;
    params.delete("olay");
    const q = params.toString();
    window.history.replaceState(window.history.state, "", location.pathname + (q ? `?${q}` : "") + location.hash);
  }, [location.pathname, location.search, location.hash]);

  if (consent !== null) return null;
  return (
    <div role="dialog" aria-label="Çerez tercihi" className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-center">
        <p className="flex-1 text-sm text-slate-700">
          Zorunlu çerezlerin yanında, reklamlarımızın işe yarayıp yaramadığını ölçmek için Meta (Facebook, Instagram) ve Google çerezlerini kullanmak istiyoruz. İzin vermezsen site aynı şekilde çalışır.{" "}
          <Link to="/kvkk#cerezler" className="font-semibold text-brand-700 underline">Ayrıntılar</Link>
        </p>
        <div className="flex gap-2 *:flex-1 *:py-2.5 sm:*:flex-none sm:*:py-2">
          <button type="button" onClick={() => { saveConsent("hayir"); setConsent("hayir"); }} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50">Reddet</button>
          <button type="button" onClick={() => { saveConsent("evet"); setConsent("evet"); }} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">Kabul et</button>
        </div>
      </div>
    </div>
  );
}
