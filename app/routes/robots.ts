import { ORIGIN } from "~/lib/seo";

/** Arama motorlarına hangi sayfaları tarayıp hangilerini atlayacaklarını söyler. */
export function loader() {
  const body = [
    "User-agent: *",
    "Allow: /",
    // Kişisel ve işlem sayfaları: dizine girmez, tarama bütçesi harcanmaz.
    ...["/hesabim", "/taleplerim", "/mesaj/", "/bildirimler", "/yonetim/", "/firma/talepler", "/dosya/", "/giris/", "/cikis", "/dogrula", "/sifre-yenile", "/sifremi-unuttum", "/talep-olustur?"].map((p) => `Disallow: ${p}`),
    "",
    `Sitemap: ${ORIGIN}/sitemap.xml`,
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
