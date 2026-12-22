import { createRequestHandler } from "react-router";

const requestHandler = createRequestHandler(
  () => import("virtual:react-router/server-build"),
  import.meta.env.MODE,
);

/** Kişisel ve işlem sayfaları: arama motorları dizine eklemesin. */
const PRIVATE = /^\/(hesabim|taleplerim|mesaj|bildirimler|yonetim|firma\/talepler|dosya|giris|kayit|cikis|dogrula|sifre-yenile|sifremi-unuttum|talep-olustur|geri-bildirim)(\/|$)/;

/** Tarayıcıya gönderilen güvenlik başlıkları (tıklama tuzağı, içerik enjeksiyonu, bilgi sızıntısı önlemleri). */
function securityHeaders(h: Headers, dev: boolean) {
  const csp = [
    "default-src 'self'",
    // React Router sayfaya küçük satır içi betikler gömer; dış betik kaynağına izin yok.
    "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://static.cloudflareinsights.com https://connect.facebook.net https://www.googletagmanager.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://www.google.com",
    "frame-src https://challenges.cloudflare.com https://www.googletagmanager.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob: https://www.facebook.com https://www.googletagmanager.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://pagead2.googlesyndication.com https://www.google.com https://www.google.com.tr",
    `connect-src 'self' https://challenges.cloudflare.com https://cloudflareinsights.com https://www.facebook.com https://connect.facebook.net https://www.googletagmanager.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://pagead2.googlesyndication.com https://www.google.com https://www.google.com.tr https://ad.doubleclick.net${dev ? " ws: http://localhost:* http://127.0.0.1:*" : ""}`,
    "form-action 'self' https://accounts.google.com",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "object-src 'none'",
    ...(dev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
  if (!h.has("Content-Security-Policy")) h.set("Content-Security-Policy", csp);
  h.set("X-Frame-Options", "DENY");
  h.set("X-Content-Type-Options", "nosniff");
  h.set("Referrer-Policy", "strict-origin-when-cross-origin");
  h.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  h.set("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  if (!dev) h.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    // Tek asıl adres: www.birtalep.com → birtalep.com (kalıcı yönlendirme, SEO değeri bölünmez).
    if (url.hostname.startsWith("www.")) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.toString(), 301);
    }
    // Sondaki eğik çizgiyi kaldır: /hizmetler/ → /hizmetler (aynı sayfanın iki adresi olmasın).
    if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
      url.pathname = url.pathname.replace(/\/+$/, "");
      return Response.redirect(url.toString(), 301);
    }
    const res = await requestHandler(request);
    const r = new Response(res.body, res);
    securityHeaders(r.headers, url.protocol === "http:");
    if (PRIVATE.test(url.pathname)) r.headers.set("X-Robots-Tag", "noindex, nofollow");
    return r;
  },
  async scheduled(_event, env, ctx) {
    const { runFollowupCheck, expireRequests } = await import("../app/lib/followup.server");
    const origin = env.SITE_URL ?? "https://birtalep.com";
    ctx.waitUntil(
      expireRequests(origin)
        .then((n) => console.log("süresi dolan:", n))
        .then(() => runFollowupCheck(origin))
        .then((n) => console.log("takip kontrolü:", n, "talep")),
    );
  },
} satisfies ExportedHandler<Env>;
