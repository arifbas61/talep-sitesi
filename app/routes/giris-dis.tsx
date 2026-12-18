import { redirect } from "react-router";
import type { Route } from "./+types/giris-dis";
import { startLogin } from "~/lib/oauth.server";

/** /giris/google → sağlayıcının giriş ekranına yönlendirir. */
export async function loader({ request, params }: Route.LoaderArgs) {
  const r = await startLogin(request, params.saglayici);
  if (!r) throw redirect("/giris");
  return redirect(r.location, { headers: { "Set-Cookie": r.cookie } });
}
