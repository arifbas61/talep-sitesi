import type { Route } from "./+types/dosya";
import { eq } from "drizzle-orm";
import { companies, requests } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import { getUser } from "~/lib/auth.server";
import { getFile } from "~/lib/files.server";

/** R2'deki dosyaları sunar. "public/" herkese açık; "private/belge/<firma>/" firma sahibine, "private/talep/<talep>/" talep sahibine; yönetici hepsini görür. */
export async function loader({ request, params }: Route.LoaderArgs) {
  const key = params["*"] ?? "";
  if (!/^(public|private)\/[\w\-/.]+$/.test(key) || key.includes("..")) return new Response("Bulunamadı", { status: 404 });

  if (key.startsWith("private/")) {
    const user = await getUser(request);
    if (!user) return new Response("Yetkisiz", { status: 401 });
    if (user.role !== "admin") {
      const [, kind, ownerId] = key.split("/");
      let allowed = false;
      if (kind === "belge") {
        const own = await getDb().select({ id: companies.id }).from(companies).where(eq(companies.ownerUserId, user.id)).limit(1);
        allowed = own[0]?.id === ownerId;
      } else if (kind === "talep") {
        // Talep fotoğrafları: talep sahibi. (Teklif verecek firmalar 5. adımda eklenecek.)
        const r = await getDb().select({ userId: requests.userId }).from(requests).where(eq(requests.id, ownerId)).limit(1);
        allowed = r[0]?.userId === user.id;
      }
      if (!allowed) return new Response("Yetkisiz", { status: 403 });
    }
  }

  const obj = await getFile(key);
  if (!obj) return new Response("Bulunamadı", { status: 404 });
  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  headers.set("ETag", obj.httpEtag);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Cache-Control", key.startsWith("public/") ? "public, max-age=31536000, immutable" : "private, no-store");
  return new Response(obj.body, { headers });
}
