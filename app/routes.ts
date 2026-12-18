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
    route("*", "routes/not-found.tsx"),
  ]),
] satisfies RouteConfig;
