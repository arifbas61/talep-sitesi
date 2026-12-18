import { Link, redirect } from "react-router";
import type { Route } from "./+types/giris-donus";
import { SITE } from "~/config";
import { createSession } from "~/lib/auth.server";
import { clearOauthCookie, finishLogin } from "~/lib/oauth.server";
import { AuthCard } from "~/components/Form";

export function meta() {
  return [{ title: `Giriş | ${SITE.name}` }, { name: "robots", content: "noindex" }];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const r = await finishLogin(request, params.saglayici);
  if (!r.ok) return new Response(null, { status: 302, headers: { Location: `/giris?hata=${encodeURIComponent(r.error)}`, "Set-Cookie": clearOauthCookie(request) } });
  const headers = new Headers();
  headers.append("Set-Cookie", clearOauthCookie(request));
  headers.append("Set-Cookie", await createSession(request, r.userId));
  const next = r.sonra || (r.created ? (r.accountType === "company" ? "/hesabim?hosgeldin=firma" : "/hesabim?hosgeldin=1") : "/hesabim");
  throw redirect(next, { headers });
}

export default function GirisDonus() {
  return <AuthCard title="Giriş yapılıyor…"><Link to="/giris" className="text-brand-700">Giriş sayfasına dön</Link></AuthCard>;
}
