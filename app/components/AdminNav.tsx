import { NavLink } from "react-router";

const LINKS = [
  { to: "/yonetim", t: "Özet", end: true },
  { to: "/yonetim/firmalar", t: "Firmalar" },
  { to: "/yonetim/talepler", t: "Talepler" },
  { to: "/yonetim/takip", t: "Teklif bekleyenler" },
  { to: "/yonetim/kullanicilar", t: "Kullanıcılar" },
  { to: "/yonetim/yorumlar", t: "Değerlendirmeler" },
  { to: "/yonetim/davetler", t: "Firma davetleri" },
  { to: "/yonetim/geri-bildirim", t: "Test geri bildirimleri" },
];

export function AdminNav({ title }: { title: string }) {
  return (
    <header>
      <p className="text-sm font-semibold text-brand-600">Yönetim paneli</p>
      <h1 className="text-3xl font-extrabold tracking-tight text-ink">{title}</h1>
      <nav className="mt-5 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
        {LINKS.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `rounded-full px-4 py-2 text-sm font-semibold ${isActive ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-white"}`}>
            {l.t}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
