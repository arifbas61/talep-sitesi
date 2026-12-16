import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  layout("routes/_site.tsx", [
    index("routes/home.tsx"),
    route("hizmetler", "routes/hizmetler.tsx"),
    route("sektor/:slug", "routes/sektor.tsx"),
    route("hizmet/:slug", "routes/hizmet.tsx"),
    route("*", "routes/not-found.tsx"),
  ]),
] satisfies RouteConfig;
