import type { Route } from "./+types/uygulama";
import { UygulamaKarti } from "~/components/Uygulama";
import { getUser } from "~/lib/auth.server";
import { seo } from "~/lib/seo";

export function meta() {
  return seo({ title: "birtalep uygulaması: telefonuna ekle | birtalep", description: "birtalep'i telefonunun ana ekranına ekle, yeni talep ve teklifleri anlık bildirimle öğren.", path: "/uygulama" });
}

export async function loader({ request }: Route.LoaderArgs) {
  return { girisli: !!(await getUser(request)) };
}

export default function Uygulama({ loaderData }: Route.ComponentProps) {
  return (
    <div className="mx-auto max-w-xl px-4 py-10 md:py-14">
      <h1 className="text-3xl font-extrabold tracking-tight text-ink">birtalep’i telefonuna ekle</h1>
      <p className="mt-2 text-slate-600">Mağazadan indirmeye gerek yok, ücretsizdir ve yer kaplamaz.</p>
      <UygulamaKarti girisli={loaderData.girisli} className="mt-6" />
    </div>
  );
}
