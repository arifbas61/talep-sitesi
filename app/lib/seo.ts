import { SITE } from "~/config";

/** Sitenin tek, asıl adresi. Arama motorları her sayfayı bu adresle tanır (www yok). */
export const ORIGIN = `https://${SITE.domain}`;
export const OG_IMAGE = `${ORIGIN}/og.png`;

export const abs = (path: string) => (path.startsWith("http") ? path : `${ORIGIN}${path}`);

type SeoOpts = {
  title: string;
  description?: string;
  /** Sayfanın asıl yolu, örn. "/hizmet/boya-badana". Verilmezse canonical eklenmez. */
  path?: string;
  image?: string;
  noindex?: boolean;
  type?: "website" | "article" | "profile";
  jsonLd?: object | object[];
};

/** Başlık, açıklama, canonical, sosyal paylaşım kartları ve yapısal veriyi tek yerden üretir. */
export function seo(o: SeoOpts) {
  const desc = o.description ? o.description.replace(/\s+/g, " ").trim().slice(0, 160) : undefined;
  const url = o.path ? abs(o.path) : undefined;
  const img = o.image ?? OG_IMAGE;
  const tags: Record<string, unknown>[] = [{ title: o.title }];
  if (desc) tags.push({ name: "description", content: desc });
  if (o.noindex) tags.push({ name: "robots", content: "noindex, nofollow" });
  if (url) tags.push({ tagName: "link", rel: "canonical", href: url });
  tags.push(
    { property: "og:site_name", content: SITE.name },
    { property: "og:locale", content: "tr_TR" },
    { property: "og:type", content: o.type ?? "website" },
    { property: "og:title", content: o.title },
    { property: "og:image", content: img },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: o.title },
    { name: "twitter:image", content: img },
  );
  if (desc) tags.push({ property: "og:description", content: desc }, { name: "twitter:description", content: desc });
  if (url) tags.push({ property: "og:url", content: url });
  const ld = o.jsonLd ? (Array.isArray(o.jsonLd) ? o.jsonLd : [o.jsonLd]) : [];
  for (const j of ld) tags.push({ "script:ld+json": j });
  return tags;
}

/** Kişisel sayfalar için: arama motorları dizine eklemesin. */
export const privateMeta = (title: string) => seo({ title: `${title} | ${SITE.name}`, noindex: true });

export const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${ORIGIN}/#organization`,
  name: SITE.name,
  url: ORIGIN,
  logo: `${ORIGIN}/logo.png`,
  slogan: SITE.slogan,
  email: SITE.supportEmail,
};

export const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${ORIGIN}/#website`,
  name: SITE.name,
  url: ORIGIN,
  inLanguage: "tr-TR",
  publisher: { "@id": `${ORIGIN}/#organization` },
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${ORIGIN}/hizmetler?q={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
};

export function breadcrumbLd(items: { label: string; to?: string }[]) {
  const all = [{ label: "Ana sayfa", to: "/" }, ...items];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.label,
      ...(it.to ? { item: abs(it.to) } : {}),
    })),
  };
}

/** Hizmet sayfaları için: birtalep aracılığıyla teklif alınabilen hizmet. */
export function serviceLd(o: { name: string; description: string; path: string; sector: string; area?: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: o.name,
    serviceType: o.name,
    category: o.sector,
    description: o.description,
    url: abs(o.path),
    provider: { "@id": `${ORIGIN}/#organization` },
    areaServed: o.area ? { "@type": "City", name: o.area, containedInPlace: { "@type": "Country", name: "Türkiye" } } : { "@type": "Country", name: "Türkiye" },
    offers: { "@type": "Offer", price: "0", priceCurrency: "TRY", description: "Talep oluşturmak ve teklif almak ücretsizdir." },
  };
}

export function faqLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export const xmlEscape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
