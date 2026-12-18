import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  layout("routes/_site.tsx", [
    index("routes/home.tsx"),
    route("hizmetler", "routes/hizmetler.tsx"),
    route("sektor/:slug", "routes/sektor.tsx"),
    route("hizmet/:slug", "routes/hizmet.tsx"),
    route("iller", "routes/iller.tsx"),
    route("il/:il", "routes/il.tsx"),
    route("il/:il/:hizmet", "routes/il-hizmet.tsx"),
    route("hizmet-ver", "routes/hizmet-ver.tsx"),
    route("nasil-calisir", "routes/nasil-calisir.tsx"),
    route("kayit", "routes/kayit.tsx"),
    route("giris", "routes/giris.tsx"),
    route("cikis", "routes/cikis.tsx"),
    route("dogrula", "routes/dogrula.tsx"),
    route("sifremi-unuttum", "routes/sifremi-unuttum.tsx"),
    route("sifre-yenile", "routes/sifre-yenile.tsx"),
    route("hesabim", "routes/hesabim.tsx"),
    route("hesabim/firma", "routes/firma-profil.tsx"),
    route("firma/:slug", "routes/firma-detay.tsx"),
    route("yonetim/firmalar", "routes/yonetim-firmalar.tsx"),
    route("dosya/*", "routes/dosya.tsx"),
    route("kvkk", "routes/yasal.tsx", { id: "yasal-kvkk" }),
    route("kullanim-kosullari", "routes/yasal.tsx", { id: "yasal-kosullar" }),
    route("*", "routes/not-found.tsx"),
  ]),
] satisfies RouteConfig;
