// Meta (Facebook/Instagram) reklam ölçümü. Piksel kimliği herkese açıktır.
// Ölçüm yalnızca ziyaretçi çerez bannerında "Kabul et" derse çalışır (KVKK açık rıza).
export const META_PIXEL_ID = "1960207352088864";
export const CONSENT_COOKIE = "cerez_izni";
export const CONSENT_KEY = "cerez-izni";

/** Bir yönlendirme adresine ölçüm olayı kimliği ekler (tarayıcı ve sunucu aynı olayı tek sayar). */
export function withEvent(url: string, eventId: string) {
  return url + (url.includes("?") ? "&" : "?") + "olay=" + encodeURIComponent(eventId);
}
