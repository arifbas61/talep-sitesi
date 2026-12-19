// İstemcide de kullanılabilen sabitler (sunucu kodu içermez).
export const POPULAR_SERVICE_SLUGS = [
  "boya-badana",
  "evden-eve-nakliyat",
  "ev-temizligi",
  "komple-ev-tadilati",
  "klima-montaj-ve-bakim",
  "kombi-bakim-ve-tamiri",
  "web-sitesi-yapimi",
  "koltuk-yikama",
  "parca-esya-tasima",
  "su-tesisati",
  "ozel-ders",
  "dugun-organizasyonu",
];
export const POPULAR_CITY_SLUGS = ["istanbul", "ankara", "izmir", "bursa", "antalya", "kocaeli", "adana", "konya"];

// Türkçe bulunma eki: İstanbul'da, İzmir'de, Muş'ta.
export function locative(name: string) {
  const vowels = name.toLocaleLowerCase("tr-TR").match(/[aeıioöuü]/g) ?? [];
  const last = vowels.at(-1) ?? "a";
  const back = "aıou".includes(last);
  const lastChar = name.toLocaleLowerCase("tr-TR").at(-1) ?? "";
  const hard = "fstkçşhp".includes(lastChar);
  return `${name}'${hard ? "t" : "d"}${back ? "a" : "e"}`;
}


export function normalizeTr(s: string) {
  return s
    .toLocaleLowerCase("tr-TR")
    .replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u");
}

/** Onaylı hizmet verenin rozet yazısı: firma ya da bireysel usta. */
export function providerBadge(kind: string | null | undefined) {
  return kind === "individual" ? "Onaylı usta" : "Belgeli firma";
}
