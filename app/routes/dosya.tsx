import type { Route } from "./+types/dosya";
import { eq } from "drizzle-orm";
import { companies, offers, requests } from "~/db/schema";
import { and } from "drizzle-orm";
import { companyMatches } from "~/lib/notify.server";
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
      } else if (kind === "talep" || kind === "teklif") {
        // Talep fotoğrafları ve teklif dosyaları: talep sahibi, ilgili firma.
        const db = getDb();
        const r = await db.select({ userId: requests.userId, serviceId: requests.serviceId, cityId: requests.cityId, status: requests.status }).from(requests).where(eq(requests.id, ownerId)).get();
        if (r?.userId === user.id) allowed = true;
        else if (r) {
          const own = await db.select({ id: companies.id, status: companies.status }).from(companies).where(eq(companies.ownerUserId, user.id)).get();
          if (own) {
            if (kind === "teklif") allowed = key.split("/")[3] === own.id;
            else {
              const hasOffer = await db.select({ id: offers.id }).from(offers).where(and(eq(offers.requestId, ownerId), eq(offers.companyId, own.id))).get();
              allowed = Boolean(hasOffer) || (own.status === "approved" && r.status === "open" && (await companyMatches(own.id, r.serviceId, r.cityId)));
            }
          }
        }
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
