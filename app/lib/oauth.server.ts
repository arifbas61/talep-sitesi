import { env } from "cloudflare:workers";
import { and, eq } from "drizzle-orm";
import { oauthAccounts, users } from "~/db/schema";
import { getDb } from "./db.server";
import { cookieAttrs, randomToken, readCookie, safeRedirect } from "./auth.server";

/**
 * Dış hesaplarla giriş (OAuth 2 + PKCE). Şimdilik Google; başka sağlayıcı eklemek için PROVIDERS'a satır eklemek yeterli.
 * Anahtarlar Cloudflare'de gizli değişken olarak tutulur: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET.
 */
type Provider = {
  name: string;
  authUrl: string;
  tokenUrl: string;
  userUrl: string;
  scope: string;
  clientId: () => string | undefined;
  clientSecret: () => string | undefined;
  parse: (u: Record<string, unknown>) => { id: string; email: string; emailVerified: boolean; name: string };
};

const vars = env as unknown as Record<string, string | undefined>;

export const PROVIDERS: Record<string, Provider> = {
  google: {
    name: "Google",
    authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    userUrl: "https://openidconnect.googleapis.com/v1/userinfo",
    scope: "openid email profile",
    clientId: () => vars.GOOGLE_CLIENT_ID,
    clientSecret: () => vars.GOOGLE_CLIENT_SECRET,
    parse: (u) => ({ id: String(u.sub), email: String(u.email ?? "").toLowerCase(), emailVerified: u.email_verified === true, name: String(u.name ?? u.given_name ?? "") }),
  },
};

/** Ayarları yapılmış (anahtarı girilmiş) sağlayıcılar; giriş sayfasında yalnızca bunların düğmesi görünür. */
export function enabledProviders() {
  return Object.entries(PROVIDERS)
    .filter(([, p]) => p.clientId() && p.clientSecret())
    .map(([key, p]) => ({ key, name: p.name }));
}

const COOKIE = "bt_oauth";
const b64url = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

function callbackUrl(request: Request, key: string) {
  return `${new URL(request.url).origin}/giris/${key}/donus`;
}

export async function startLogin(request: Request, key: string) {
  const p = PROVIDERS[key];
  if (!p?.clientId()) return null;
  const url = new URL(request.url);
  const state = randomToken();
  const verifier = randomToken() + randomToken();
  const challenge = b64url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
  const payload = JSON.stringify({ state, verifier, sonra: safeRedirect(url.searchParams.get("sonra"), ""), tur: url.searchParams.get("tur") === "firma" ? "company" : "customer" });
  const auth = new URL(p.authUrl);
  auth.search = new URLSearchParams({
    client_id: p.clientId()!,
    redirect_uri: callbackUrl(request, key),
    response_type: "code",
    scope: p.scope,
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  return { location: auth.toString(), cookie: `${COOKIE}=${encodeURIComponent(payload)}; ${cookieAttrs(request, 600)}` };
}

export const clearOauthCookie = (request: Request) => `${COOKIE}=; ${cookieAttrs(request, 0)}`;

type Result = { ok: true; userId: string; sonra: string; created: boolean; accountType: "customer" | "company" } | { ok: false; error: string };

export async function finishLogin(request: Request, key: string): Promise<Result> {
  const p = PROVIDERS[key];
  const url = new URL(request.url);
  if (!p?.clientId()) return { ok: false, error: "Bu giriş yöntemi şu an kullanılamıyor." };
  if (url.searchParams.get("error")) return { ok: false, error: "Giriş iptal edildi." };
  let saved: { state: string; verifier: string; sonra: string; tur: "customer" | "company" };
  try {
    saved = JSON.parse(readCookie(request, COOKIE) ?? "");
  } catch {
    return { ok: false, error: "Oturum süresi doldu, lütfen tekrar dene." };
  }
  if (!saved.state || saved.state !== url.searchParams.get("state")) return { ok: false, error: "Güvenlik kontrolü başarısız, lütfen tekrar dene." };

  const tokenRes = await fetch(p.tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code: url.searchParams.get("code") ?? "",
      redirect_uri: callbackUrl(request, key),
      client_id: p.clientId()!,
      client_secret: p.clientSecret()!,
      code_verifier: saved.verifier,
    }),
  });
  if (!tokenRes.ok) {
    console.error("oauth token hatası", key, tokenRes.status, await tokenRes.text());
    return { ok: false, error: `${p.name} ile giriş tamamlanamadı, lütfen tekrar dene.` };
  }
  const { access_token } = (await tokenRes.json()) as { access_token?: string };
  const userRes = await fetch(p.userUrl, { headers: { Authorization: `Bearer ${access_token}` } });
  if (!userRes.ok) return { ok: false, error: `${p.name} hesap bilgileri alınamadı.` };
  const info = p.parse((await userRes.json()) as Record<string, unknown>);
  if (!info.email || !info.emailVerified) return { ok: false, error: `${p.name} hesabının e-postası doğrulanmamış. E-postanla üye olabilirsin.` };

  const db = getDb();
  const linked = await db.select({ userId: oauthAccounts.userId }).from(oauthAccounts).where(and(eq(oauthAccounts.provider, key), eq(oauthAccounts.providerUserId, info.id))).get();
  if (linked) return { ok: true, userId: linked.userId, sonra: saved.sonra, created: false, accountType: saved.tur };

  const existing = await db.select({ id: users.id, status: users.status }).from(users).where(eq(users.email, info.email)).get();
  if (existing) {
    if (existing.status !== "active") return { ok: false, error: "Bu hesap kullanıma kapalı." };
    await db.insert(oauthAccounts).values({ provider: key, providerUserId: info.id, userId: existing.id });
    await db.update(users).set({ emailVerified: true }).where(eq(users.id, existing.id));
    return { ok: true, userId: existing.id, sonra: saved.sonra, created: false, accountType: saved.tur };
  }

  const id = crypto.randomUUID();
  await db.insert(users).values({
    id,
    email: info.email,
    name: (info.name || info.email.split("@")[0]).slice(0, 80),
    passwordHash: null,
    accountType: saved.tur,
    emailVerified: true,
    kvkkAcceptedAt: new Date(), // Düğmenin altında koşulların kabul edildiği yazıyor.
  });
  await db.insert(oauthAccounts).values({ provider: key, providerUserId: info.id, userId: id });
  return { ok: true, userId: id, sonra: saved.sonra, created: true, accountType: saved.tur };
}
