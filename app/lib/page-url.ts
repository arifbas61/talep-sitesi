/**
 * Ziyaretçinin gördüğü sayfa adresi. Site içi geçişlerde React Router isteği "/sayfa.data" adresine
 * ve "_routes" / "index" parametreleriyle gönderir; yönlendirme ve bağlantılarda bunlar kullanılmamalı.
 */
export function pageUrl(request: Request) {
  const url = new URL(request.url);
  url.pathname = url.pathname.replace(/\/_\.data$/, "/").replace(/\.data$/, "");
  if (url.pathname === "/_root") url.pathname = "/";
  url.searchParams.delete("_routes");
  for (const v of url.searchParams.getAll("index")) if (v === "") { url.searchParams.delete("index"); break; }
  return url;
}
