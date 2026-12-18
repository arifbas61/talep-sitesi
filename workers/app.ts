import { createRequestHandler } from "react-router";

const requestHandler = createRequestHandler(
  () => import("virtual:react-router/server-build"),
  import.meta.env.MODE,
);

/** Kişisel ve işlem sayfaları: arama motorları dizine eklemesin. */
const PRIVATE = /^\/(hesabim|taleplerim|mesaj|bildirimler|yonetim|firma\/talepler|dosya|giris|kayit|cikis|dogrula|sifre-yenile|sifremi-unuttum|talep-olustur)(\/|$)/;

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
    if (PRIVATE.test(url.pathname)) {
      const r = new Response(res.body, res);
      r.headers.set("X-Robots-Tag", "noindex, nofollow");
      return r;
    }
    return res;
  },
} satisfies ExportedHandler<Env>;
