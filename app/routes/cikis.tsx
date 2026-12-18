import { redirect } from "react-router";
import type { Route } from "./+types/cikis";
import { destroySession } from "~/lib/auth.server";

export async function action({ request }: Route.ActionArgs) {
  return redirect("/", { headers: { "Set-Cookie": await destroySession(request) } });
}

export function loader() {
  return redirect("/");
}
