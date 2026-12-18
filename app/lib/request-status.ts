// Talep durumlarının Türkçe adları ve renkleri (istemci ve sunucuda kullanılır).
export const REQUEST_STATUS: Record<string, { label: string; cls: string; hint: string }> = {
  draft: { label: "Taslak", cls: "bg-slate-100 text-slate-600", hint: "Henüz gönderilmedi." },
  pending_review: { label: "E-posta doğrulaması bekliyor", cls: "bg-accent-500/20 text-ink", hint: "E-postanı doğruladığında talebin firmalara açılır." },
  open: { label: "Tekliflere açık", cls: "bg-emerald-100 text-emerald-800", hint: "Bölgendeki firmalar teklif verebilir." },
  accepted: { label: "Teklif kabul edildi", cls: "bg-brand-100 text-brand-800", hint: "Seçtiğin firmayla görüşebilirsin." },
  completed: { label: "Tamamlandı", cls: "bg-brand-100 text-brand-800", hint: "İş tamamlandı." },
  cancelled: { label: "İptal edildi", cls: "bg-slate-100 text-slate-600", hint: "Bu talebi kapattın." },
  expired: { label: "Süresi doldu", cls: "bg-slate-100 text-slate-600", hint: "Teklif süresi bitti." },
  rejected: { label: "Yayınlanmadı", cls: "bg-red-100 text-red-700", hint: "Talep kurallara uymadığı için yayınlanmadı." },
};
