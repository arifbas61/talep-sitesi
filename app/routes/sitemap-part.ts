import { and, eq } from "drizzle-orm";
import type { Route } from "./+types/sitemap-part";
import { listCities, listSectorsWithServices } from "~/lib/catalog.server";
import { getDb } from "~/lib/db.server";
import { abs, xmlEscape } from "~/lib/seo";
import { companies } from "~/db/schema";

type Entry = { path: string; priority: string; changefreq?: string };

async function entries(part: string): Promise<Entry[] | null> {
  switch (part) {
    case "genel":
      return [
        { path: "/", priority: "1.0", changefreq: "daily" },
        { path: "/hizmetler", priority: "0.9", changefreq: "weekly" },
        { path: "/iller", priority: "0.8", changefreq: "weekly" },
        { path: "/son-talepler", priority: "0.7", changefreq: "daily" },
        { path: "/firmalar", priority: "0.7", changefreq: "daily" },
        { path: "/nasil-calisir", priority: "0.5" },
        { path: "/hizmet-ver", priority: "0.7" },
        { path: "/kvkk", priority: "0.2" },
        { path: "/kullanim-kosullari", priority: "0.2" },
      ];
    case "hizmetler": {
      const secs = await listSectorsWithServices();
      return secs.flatMap((s) => [
        { path: `/sektor/${s.slug}`, priority: "0.8", changefreq: "weekly" },
        ...s.services.map((v) => ({ path: `/hizmet/${v.slug}`, priority: "0.8", changefreq: "weekly" })),
      ]);
    }
    case "iller":
      return (await listCities()).map((c) => ({ path: `/il/${c.slug}`, priority: "0.6", changefreq: "weekly" }));
    case "il-hizmet": {
      const [cities, secs] = await Promise.all([listCities(), listSectorsWithServices()]);
      const svcs = secs.flatMap((s) => s.services);
      return cities.flatMap((c) => svcs.map((v) => ({ path: `/il/${c.slug}/${v.slug}`, priority: "0.6", changefreq: "weekly" })));
    }
    case "firmalar": {
      const rows = await getDb().select({ slug: companies.slug }).from(companies).where(and(eq(companies.status, "approved")));
      return rows.map((r) => ({ path: `/firma/${r.slug}`, priority: "0.5", changefreq: "weekly" }));
    }
    default:
      return null;
  }
}

export async function loader({ params }: Route.LoaderArgs) {
  const part = (params.parca ?? "").replace(/\.xml$/, "");
  const list = await entries(part);
  if (!list) return new Response("Bulunamadı", { status: 404 });
  const body = list
    .map((e) => `  <url><loc>${xmlEscape(abs(e.path))}</loc>${e.changefreq ? `<changefreq>${e.changefreq}</changefreq>` : ""}<priority>${e.priority}</priority></url>`)
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
