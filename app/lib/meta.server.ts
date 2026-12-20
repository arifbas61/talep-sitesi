import { env } from "cloudflare:workers";
import { readCookie } from "~/lib/auth.server";
import { CONSENT_COOKIE, META_PIXEL_ID } from "~/lib/meta";

async function sha256(v: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v.trim().toLowerCase()));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Meta Dönüşümler API'sine sunucudan olay gönderir.
 * Yalnızca ziyaretçi çerez iznini verdiyse ve panelde META_CAPI_TOKEN gizli değişkeni tanımlıysa çalışır.
 * Hata siteyi asla bozmaz.
 */
export async function sendMetaEvent(
  request: Request,
  ev: { name: "Lead" | "CompleteRegistration"; eventId: string; email?: string | null; sourceUrl: string; customData?: Record<string, string> },
) {
  const token = (env as unknown as { META_CAPI_TOKEN?: string }).META_CAPI_TOKEN;
  if (!token || readCookie(request, CONSENT_COOKIE) !== "evet") return;
  try {
    const userData: Record<string, unknown> = {
      client_ip_address: request.headers.get("CF-Connecting-IP") ?? undefined,
      client_user_agent: request.headers.get("User-Agent") ?? undefined,
      fbp: readCookie(request, "_fbp") || undefined,
      fbc: readCookie(request, "_fbc") || undefined,
    };
    if (ev.email) userData.em = [await sha256(ev.email)];
    const body = {
      data: [
        {
          event_name: ev.name,
          event_time: Math.floor(Date.now() / 1000),
          event_id: ev.eventId,
          action_source: "website",
          event_source_url: ev.sourceUrl,
          user_data: userData,
          custom_data: ev.customData,
        },
      ],
    };
    const res = await fetch(`https://graph.facebook.com/v26.0/${META_PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) console.warn("meta capi", res.status, (await res.text()).slice(0, 200));
  } catch (e) {
    console.warn("meta capi hata", e);
  }
}
