// Meta (Facebook/Instagram) reklam ölçümü. Piksel kimliği herkese açıktır.
// Google Ads etiketi de aynı izne bağlıdır.
export const GOOGLE_TAG_ID = "AW-18650264981";
// Google Ads dönüşüm etiketleri (Hedefler > Dönüşümler).
export const GOOGLE_DONUSUM_TALEP = `${GOOGLE_TAG_ID}/DDTxCJOasdIdEJXrkb1F`;
export const GOOGLE_DONUSUM_KAYIT = `${GOOGLE_TAG_ID}/d0XHCJaasdIdEJXrkb1F`;
// Ölçüm yalnızca ziyaretçi çerez bannerında "Kabul et" derse çalışır (KVKK açık rıza).
export const META_PIXEL_ID = "1042959425542767";
// Ölçüm sağlayıcısı değişince sondaki sayı artırılır; izin herkese yeniden sorulur.
export const CONSENT_COOKIE = "cerez_izni_2";
export const CONSENT_KEY = "cerez-izni-2";

/** Bir yönlendirme adresine ölçüm olayı kimliği ekler (tarayıcı ve sunucu aynı olayı tek sayar). */
export function withEvent(url: string, eventId: string) {
  return url + (url.includes("?") ? "&" : "?") + "olay=" + encodeURIComponent(eventId);
}
