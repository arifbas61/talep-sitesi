import { redirect } from "react-router";
import { auditLogs } from "~/db/schema";
import { requireUser } from "./auth.server";
import { getDb } from "./db.server";

export async function requireAdmin(request: Request) {
  const user = await requireUser(request);
  if (user.role !== "admin") throw redirect("/hesabim");
  return user;
}

/** Yöneticinin yaptığı her işlemi kayıt altına alır (kim, ne, neye). */
export async function audit(actorUserId: string, action: string, targetType: string, targetId: string, detail?: Record<string, unknown>) {
  await getDb().insert(auditLogs).values({ id: crypto.randomUUID(), actorUserId, action, targetType, targetId, detailJson: detail ? JSON.stringify(detail) : null });
}
