import { Outlet } from "react-router";
import type { Route } from "./+types/_site";
import { Header } from "~/components/Header";
import { Footer } from "~/components/Footer";
import { getDb } from "~/lib/db.server";
import { sectors } from "~/db/schema";
import { asc, eq } from "drizzle-orm";

export async function loader() {
  const nav = await getDb()
    .select({ name: sectors.name, slug: sectors.slug, icon: sectors.icon })
    .from(sectors)
    .where(eq(sectors.active, true))
    .orderBy(asc(sectors.sort));
  return { nav };
}

export default function SiteLayout({ loaderData }: Route.ComponentProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header sectors={loaderData.nav} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
