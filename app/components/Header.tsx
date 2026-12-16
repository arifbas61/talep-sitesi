import { Link, NavLink } from "react-router";
import { useState } from "react";
import { SITE } from "~/config";

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 font-extrabold tracking-tight text-slate-900">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-lg text-white">T</span>
      <span className="text-xl">{SITE.name}</span>
    </Link>
  );
}

const nav = [
  { to: "/hizmetler", label: "Hizmetler" },
  { to: "/#nasil-calisir", label: "Nasıl çalışır?" },
  { to: "/#firmalar-icin", label: "Firmalar için" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => (isActive && !n.to.includes("#") ? "text-brand-700" : "hover:text-slate-900")}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <Link to="/giris" className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">Giriş yap</Link>
          <Link to="/hizmetler" className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700">Talep oluştur</Link>
        </div>
        <button onClick={() => setOpen(!open)} className="rounded-lg p-2 text-slate-700 md:hidden" aria-label="Menüyü aç">
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d={open ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} /></svg>
        </button>
      </div>
      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="block py-2 font-medium text-slate-700">{n.label}</Link>
          ))}
          <div className="mt-3 flex gap-3">
            <Link to="/giris" className="flex-1 rounded-lg border border-slate-300 py-2 text-center font-semibold">Giriş yap</Link>
            <Link to="/hizmetler" className="flex-1 rounded-lg bg-brand-600 py-2 text-center font-semibold text-white">Talep oluştur</Link>
          </div>
        </div>
      )}
    </header>
  );
}
