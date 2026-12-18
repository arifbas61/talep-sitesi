import { ORIGIN } from "~/lib/seo";

export const SITEMAP_PARTS = ["genel", "hizmetler", "iller", "il-hizmet", "firmalar"] as const;

/** Site haritası dizini: Google bu tek adresten tüm parçalara ulaşır. */
export function loader() {
  const now = new Date().toISOString().slice(0, 10);
  const items = SITEMAP_PARTS.map((p) => `  <sitemap><loc>${ORIGIN}/sitemaps/${p}.xml</loc><lastmod>${now}</lastmod></sitemap>`).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
