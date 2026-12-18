// Teklif ve para biçimleri (istemci ve sunucuda kullanılır).
export const tl = (kurus: number) => (kurus / 100).toLocaleString("tr-TR", { maximumFractionDigits: 2 }) + " TL";
export const dateTr = (iso: string) => new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
export const ago = (iso: string) => {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "az önce";
  if (m < 60) return `${m} dk önce`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} saat önce`;
  return `${Math.round(h / 24)} gün önce`;
};
/** İletişim bilgisi (telefon, e-posta) içeriyor mu? Teklif kabulünden önce paylaşılmaz. */
export const hasContactInfo = (t: string) => /(\+?90|0)?\s*5\d{2}[\s.-]*\d{3}[\s.-]*\d{2}[\s.-]*\d{2}/.test(t) || /[\w.+-]+@[\w-]+\.\w{2,}/.test(t);
