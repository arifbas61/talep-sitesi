import { env } from "cloudflare:workers";

/**
 * Cloudflare Turnstile: formlarda görünmez "robot değilim" kontrolü.
 * Site anahtarı herkese açıktır (TURNSTILE_SITE_KEY, cloudflare.config.ts).
 * Gizli anahtar (TURNSTILE_SECRET) Cloudflare panelinde gizli değişken olarak durur.
 * Gizli anahtar girilmemişse kontrol devre dışıdır, formlar eskisi gibi çalışır.
 */
const vars = env as unknown as Record<string, string | undefined>;

export function turnstileSiteKey(): string | null {
  return vars.TURNSTILE_SECRET && vars.TURNSTILE_SITE_KEY ? vars.TURNSTILE_SITE_KEY : null;
}

export async function turnstileOk(form: FormData, ip: string): Promise<boolean> {
  const secret = vars.TURNSTILE_SECRET;
  if (!secret) return true;
  const token = String(form.get("cf-turnstile-response") ?? "");
  if (!token || token.length > 2048) return false;
  const body = new FormData();
  body.append("secret", secret);
  body.append("response", token);
  if (ip && ip !== "yerel") body.append("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    const out = (await res.json()) as { success?: boolean };
    return out.success === true;
  } catch {
    return false;
  }
}

export const TURNSTILE_ERROR = "Güvenlik kontrolü tamamlanamadı. Sayfayı yenileyip tekrar dene.";
