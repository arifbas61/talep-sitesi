import { Link } from "react-router";
import { SITE } from "~/config";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-slate-200 bg-slate-50">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 text-sm md:grid-cols-4">
        <div>
          <p className="text-lg font-extrabold text-slate-900">{SITE.name}</p>
          <p className="mt-2 text-slate-600">{SITE.tagline}.</p>
        </div>
        <div>
          <p className="font-semibold text-slate-900">Hizmet alanları</p>
          <ul className="mt-3 space-y-2 text-slate-600">
            <li><Link to="/hizmetler">Tüm hizmetler</Link></li>
            <li><Link to="/nasil-calisir">Nasıl çalışır?</Link></li>
            <li><Link to="/iller">İllere göre hizmetler</Link></li>
            <li><Link to="/il/istanbul/evden-eve-nakliyat">İstanbul Evden Eve Nakliyat</Link></li>
            <li><Link to="/il/istanbul/boya-badana">İstanbul Boya Badana</Link></li>
            <li><Link to="/il/ankara/ev-temizligi">Ankara Ev Temizliği</Link></li>
            <li><Link to="/il/izmir/evden-eve-nakliyat">İzmir Evden Eve Nakliyat</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-slate-900">Firmalar</p>
          <ul className="mt-3 space-y-2 text-slate-600">
            <li><Link to="/hizmet-ver">Hizmet veren olarak katıl</Link></li>
            <li><Link to="/giris">Firma girişi</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-slate-900">Kurumsal</p>
          <ul className="mt-3 space-y-2 text-slate-600">
            <li>KVKK aydınlatma metni</li>
            <li>Kullanım koşulları</li>
            <li>Çerez politikası</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-200 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {SITE.name}. Tüm hakları saklıdır.
      </div>
    </footer>
  );
}
