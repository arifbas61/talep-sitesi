import { Link, NavLink, useLocation } from "react-router";
import { useEffect, useRef, useState } from "react";
import { SITE } from "~/config";

export function LogoMark({ size = 36, dark = false }: { size?: number; dark?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect x="18" y="10" width="28" height="40" rx="8" transform="rotate(-17 32 60)" fill={dark ? "#6d6af5" : "#c7cbff"} />
      <rect x="18" y="10" width="28" height="40" rx="8" transform="rotate(17 32 60)" fill="#ffc21a" />
      <rect x="18" y="12" width="28" height="40" rx="8" fill={dark ? "#ffffff" : "#4338ca"} />
      <path d="M25 32l5 5 9-10" fill="none" stroke={dark ? "#4338ca" : "#ffffff"} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link to="/" aria-label={`${SITE.name} ana sayfa`} className="flex items-center gap-2">
      <LogoMark dark={dark} />
      <span className={`text-[1.4rem] font-extrabold leading-none tracking-[-0.045em] ${dark ? "text-white" : "text-ink"}`}>
        <span className={`font-semibold ${dark ? "text-accent-500" : "text-brand-600"}`}>bir</span>talep
      </span>
    </Link>
  );
}

const nav = [
  { to: "/hizmetler", label: "Tüm hizmetler" },
  { to: "/firmalar", label: "Firmalar ve ustalar" },
  { to: "/nasil-calisir", label: "Nasıl çalışır?" },
  { to: "/hizmet-ver", label: "Hizmet verenler için" },
];

type NavSector = { name: string; slug: string; icon: string };

export type HeaderUser = { name: string; accountType: "customer" | "company"; unread?: number } | null;

function BellLink({ user }: { user: NonNullable<HeaderUser> }) {
  return (
    <Link to="/bildirimler" aria-label={`Bildirimler${user.unread ? ` (${user.unread} okunmamış)` : ""}`} className="relative grid h-10 w-10 md:h-9 md:w-9 place-items-center rounded-full text-slate-600 ring-1 ring-slate-200 hover:bg-white">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
      {user.unread ? <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent-500 px-1 text-[11px] font-bold text-ink">{user.unread > 9 ? "9+" : user.unread}</span> : null}
    </Link>
  );
}

function UserChip({ user }: { user: NonNullable<HeaderUser> }) {
  return (
    <>
    <BellLink user={user} />
    <Link to="/hesabim" className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-white">
      <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-600 text-xs font-bold text-white">{user.name.charAt(0).toLocaleUpperCase("tr-TR")}</span>
      Hesabım
    </Link>
    </>
  );
}

export function Header({ sectors = [], user = null }: { sectors?: NavSector[]; user?: HeaderUser }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const location = useLocation();
  // Sayfa değişince mobil menüyü kapat.
  useEffect(() => setOpen(false), [location.pathname, location.search]);
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => (isActive ? "text-brand-700" : "hover:text-slate-900")}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {user ? <UserChip user={user} /> : <Link to="/giris" className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">Giriş yap</Link>}
          {user?.accountType === "company" ? (
            <Link to="/firma/talepler" className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700">İş fırsatları</Link>
          ) : (
            <Link to="/talep-olustur" className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700">Talep oluştur</Link>
          )}
        </div>
        <div className="flex items-center gap-1 md:hidden">
        {user && <BellLink user={user} />}
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Menüyü kapat" : "Menüyü aç"} className="-mr-2 grid h-11 w-11 place-items-center rounded-lg text-slate-700">
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d={open ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} /></svg>
        </button>
        </div>
      </div>
      {sectors.length > 0 && <SectorStrip sectors={sectors} />}
      {/* Menü ekrandan uzun olabilir: kendi içinde kayar, işlem düğmeleri en üstte durur. */}
      {open && (
        <div className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-slate-200 bg-white px-4 pb-8 pt-4 shadow-lg md:hidden">
          <div className="flex gap-3">
            <Link to={user ? "/hesabim" : "/giris"} onClick={close} className="min-w-0 flex-1 rounded-lg border border-slate-300 py-2.5 text-center font-semibold">{user ? "Hesabım" : "Giriş yap"}</Link>
            {user?.accountType === "company" ? (
              <Link to="/firma/talepler" onClick={close} className="min-w-0 flex-1 rounded-lg bg-brand-600 py-2.5 text-center font-semibold text-white">İş fırsatları</Link>
            ) : (
              <Link to="/talep-olustur" onClick={close} className="min-w-0 flex-1 rounded-lg bg-brand-600 py-2.5 text-center font-semibold text-white">Talep oluştur</Link>
            )}
          </div>
          <div className="mt-3">
            {[...(user ? [user.accountType === "company" ? { to: "/hesabim/firma", label: "Hizmet veren profilim" } : { to: "/taleplerim", label: "Taleplerim" }] : []), ...nav].map((n) => (
              <Link key={n.to} to={n.to} onClick={close} className="block py-2.5 font-medium text-slate-700">{n.label}</Link>
            ))}
          </div>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Sektörler</p>
          {sectors.map((s) => (
            <Link key={s.slug} to={`/sektor/${s.slug}`} onClick={close} className="block py-2.5 text-slate-700">{s.icon} {s.name}</Link>
          ))}
        </div>
      )}
    </header>
  );
}

/** Masaüstü sektör şeridi: sığmayan sektörler için sağ/sol oklar ve kenar gölgesi. */
function SectorStrip({ sectors }: { sectors: NavSector[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ left: false, right: false });
  const location = useLocation();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setEdge({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
    const active = el.querySelector<HTMLElement>("a[aria-current=page]");
    if (active) active.scrollIntoView({ block: "nearest", inline: "center" });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [location.pathname]);

  const move = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * Math.max(240, (ref.current?.clientWidth ?? 600) * 0.6), behavior: "smooth" });
  const arrow = (dir: 1 | -1) => (
    <button
      type="button"
      onClick={() => move(dir)}
      aria-label={dir === 1 ? "Diğer sektörleri göster" : "Önceki sektörleri göster"}
      className={`absolute top-0 bottom-0 z-10 flex w-20 items-center ${dir === 1 ? "right-0 justify-end bg-linear-to-l pr-2" : "left-0 justify-start bg-linear-to-r pl-2"} from-cream via-cream/90 to-transparent`}
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm hover:text-brand-700" aria-hidden>
        {dir === 1 ? "›" : "‹"}
      </span>
    </button>
  );

  return (
    <nav aria-label="Sektörler" className="hidden border-t border-slate-100 md:block">
      <div className="relative mx-auto max-w-6xl">
        {edge.left && arrow(-1)}
        <ul ref={ref} className="no-scrollbar flex gap-1 overflow-x-auto scroll-smooth px-4 text-sm">
          {sectors.map((s) => (
            <li key={s.slug} className="shrink-0">
              <NavLink
                to={`/sektor/${s.slug}`}
                className={({ isActive }) =>
                  `block border-b-2 px-3 py-2.5 font-medium ${isActive ? "border-brand-600 text-brand-700" : "border-transparent text-slate-600 hover:text-slate-900"}`
                }
              >
                {s.name}
              </NavLink>
            </li>
          ))}
        </ul>
        {edge.right && arrow(1)}
      </div>
    </nav>
  );
}
