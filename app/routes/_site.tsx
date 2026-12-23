import { Outlet } from "react-router";
import type { Route } from "./+types/_site";
import { Header } from "~/components/Header";
import { Footer } from "~/components/Footer";
import { TanitimTuru } from "~/components/TanitimTuru";
import { BildirimCubugu, IndirSeridi, UygulamaHazirlik } from "~/components/Uygulama";
import { getDb } from "~/lib/db.server";
import { sectors } from "~/db/schema";
import { asc, eq } from "drizzle-orm";
import { getUser } from "~/lib/auth.server";
import { unreadCount } from "~/lib/notify.server";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUser(request);
  const nav = await getDb()
    .select({ name: sectors.name, slug: sectors.slug, icon: sectors.icon })
    .from(sectors)
    .where(eq(sectors.active, true))
    .orderBy(asc(sectors.sort));
  return { nav, user: user ? { name: user.name, accountType: user.accountType, unread: await unreadCount(user.id) } : null };
}

export default function SiteLayout({ loaderData }: Route.ComponentProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <IndirSeridi />
      <Header sectors={loaderData.nav} user={loaderData.user} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer user={loaderData.user} />
      <TanitimTuru user={loaderData.user} />
      <UygulamaHazirlik girisli={!!loaderData.user} />
      <BildirimCubugu girisli={!!loaderData.user} />
    </div>
  );
}
