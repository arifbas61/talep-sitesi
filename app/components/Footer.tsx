import { Logo, type HeaderUser } from "./Header";
import { Link } from "react-router";
import { SITE } from "~/config";
import { TUR_OLAYI } from "./TanitimTuru";

export function Footer({ user = null }: { user?: HeaderUser }) {
  return (
    <footer className="mt-24 bg-ink text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 text-sm md:grid-cols-4">
        <div>
          <Logo dark />
          <p className="mt-2 text-white/60">{SITE.slogan}</p>
        </div>
        <div>
          <p className="font-semibold text-white">Hizmet alanları</p>
          <ul className="mt-3 space-y-1 text-white/60 md:space-y-2 [&_a]:inline-block [&_a]:py-1.5 md:[&_a]:py-0 [&_button]:py-1.5 md:[&_button]:py-0">
            <li><Link to="/hizmetler">Tüm hizmetler</Link></li>
            <li><Link to="/firmalar">Firmalar ve ustalar</Link></li>
            <li><Link to="/nasil-calisir">Nasıl çalışır?</Link></li>
            <li><button type="button" onClick={() => window.dispatchEvent(new Event(TUR_OLAYI))}>Tanıtım turu</button></li>
            <li><Link to="/uygulama">Uygulamayı indir</Link></li>
            <li><Link to="/iller">İllere göre hizmetler</Link></li>
            <li><Link to="/il/istanbul/evden-eve-nakliyat">İstanbul Evden Eve Nakliyat</Link></li>
            <li><Link to="/il/istanbul/boya-badana">İstanbul Boya Badana</Link></li>
            <li><Link to="/il/ankara/ev-temizligi">Ankara Ev Temizliği</Link></li>
            <li><Link to="/il/izmir/evden-eve-nakliyat">İzmir Evden Eve Nakliyat</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-white">Hizmet verenler için</p>
          <ul className="mt-3 space-y-1 text-white/60 md:space-y-2 [&_a]:inline-block [&_a]:py-1.5 md:[&_a]:py-0 [&_button]:py-1.5 md:[&_button]:py-0">
            {user?.accountType === "company" ? (
              <>
                <li><Link to="/firma/talepler">İş fırsatları</Link></li>
                <li><Link to="/hesabim/firma">Hizmet veren profilim</Link></li>
              </>
            ) : user ? (
              <li><Link to="/hesabim/firma">Hizmet veren olarak katıl</Link></li>
            ) : (
              <>
                <li><Link to="/hizmet-ver">Hizmet veren olarak katıl</Link></li>
                <li><Link to="/giris">Giriş yap</Link></li>
              </>
            )}
          </ul>
        </div>
        <div>
          <p className="font-semibold text-white">Kurumsal</p>
          <ul className="mt-3 space-y-1 text-white/60 md:space-y-2 [&_a]:inline-block [&_a]:py-1.5 md:[&_a]:py-0 [&_button]:py-1.5 md:[&_button]:py-0">
            <li><Link to="/kvkk" className="hover:text-white">KVKK aydınlatma metni</Link></li>
            <li><Link to="/kullanim-kosullari" className="hover:text-white">Kullanım koşulları</Link></li>
            <li><Link to="/kvkk#cerezler" className="hover:text-white">Çerez politikası</Link></li>
            <li><button type="button" onClick={() => window.dispatchEvent(new Event("cerez-tercihleri"))} className="hover:text-white">Çerez tercihleri</button></li>
            <li><a href={`mailto:${"info@birtalep.com"}`} className="hover:text-white">İletişim: info@birtalep.com</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/40">
        © {new Date().getFullYear()} {SITE.name}. Tüm hakları saklıdır.
      </div>
    </footer>
  );
}
