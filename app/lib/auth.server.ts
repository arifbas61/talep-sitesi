import { and, eq, gt, sql } from "drizzle-orm";
import { redirect } from "react-router";
import { authAttempts, sessions, users, verificationTokens } from "~/db/schema";
import { getDb } from "./db.server";
import { pageUrl } from "./page-url";

/* ---------- Şifre ---------- */

const PBKDF2_ITERATIONS = 100_000; // Workers'ın izin verdiği en yüksek değer
const enc = new TextEncoder();

function toHex(buf: ArrayBuffer | Uint8Array) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function fromHex(hex: string): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

async function pbkdf2(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  return crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256);
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await pbkdf2(password, salt, PBKDF2_ITERATIONS);
  return `pbkdf2$${PBKDF2_ITERATIONS}$${toHex(salt)}$${toHex(hash)}`;
}

export async function verifyPassword(password: string, stored: string | null) {
  if (!stored) return false;
  const [algo, iter, saltHex, hashHex] = stored.split("$");
  if (algo !== "pbkdf2") return false;
  const hash = new Uint8Array(await pbkdf2(password, fromHex(saltHex), Number(iter)));
  const expected = fromHex(hashHex);
  if (hash.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < hash.length; i++) diff |= hash[i] ^ expected[i];
  return diff === 0;
}

/* ---------- Rastgele belirteç ---------- */

export function randomToken() {
  return toHex(crypto.getRandomValues(new Uint8Array(32)));
}
export async function sha256(value: string) {
  return toHex(await crypto.subtle.digest("SHA-256", enc.encode(value)));
}

/* ---------- Oturum ---------- */

const COOKIE = "bt_oturum";
const SESSION_DAYS = 30;

export function readCookie(request: Request, name: string) {
  const header = request.headers.get("Cookie") ?? "";
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

export function cookieAttrs(request: Request, maxAge: number) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

export async function createSession(request: Request, userId: string) {
  const token = randomToken();
  const db = getDb();
  await db.insert(sessions).values({
    id: await sha256(token),
    userId,
    expiresAt: new Date(Date.now() + SESSION_DAYS * 864e5),
    ip: request.headers.get("CF-Connecting-IP"),
    userAgent: request.headers.get("User-Agent")?.slice(0, 300) ?? null,
  });
  await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, userId));
  return `${COOKIE}=${token}; ${cookieAttrs(request, SESSION_DAYS * 86400)}`;
}

export async function destroySession(request: Request) {
  const token = readCookie(request, COOKIE);
  if (token) await getDb().delete(sessions).where(eq(sessions.id, await sha256(token)));
  return `${COOKIE}=; ${cookieAttrs(request, 0)}`;
}

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  accountType: "customer" | "company";
  role: "user" | "admin";
  emailVerified: boolean;
};

export async function getUser(request: Request): Promise<CurrentUser | null> {
  const token = readCookie(request, COOKIE);
  if (!token) return null;
  const rows = await getDb()
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      accountType: users.accountType,
      role: users.role,
      emailVerified: users.emailVerified,
      status: users.status,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, await sha256(token)), gt(sessions.expiresAt, new Date())))
    .limit(1);
  const u = rows[0];
  if (!u || u.status !== "active") return null;
  const { status: _s, ...user } = u;
  return user;
}

export async function requireUser(request: Request) {
  const user = await getUser(request);
  if (!user) {
    const url = pageUrl(request);
    throw redirect(`/giris?sonra=${encodeURIComponent(url.pathname + url.search)}`);
  }
  return user;
}

/** Yalnızca site içi yollara yönlendir (açık yönlendirme açığını önler). */
export function safeRedirect(to: FormDataEntryValue | string | null, fallback = "/hesabim") {
  if (typeof to !== "string" || !to.startsWith("/") || to.startsWith("//")) return fallback;
  return to;
}

/* ---------- Doğrulama ve sıfırlama belirteçleri ---------- */

export async function createVerificationToken(userId: string, purpose: "email_verify" | "password_reset") {
  const token = randomToken();
  const hours = purpose === "email_verify" ? 48 : 1;
  await getDb().insert(verificationTokens).values({
    id: crypto.randomUUID(),
    userId,
    purpose,
    tokenHash: await sha256(token),
    expiresAt: new Date(Date.now() + hours * 36e5),
  });
  return token;
}

/** Belirteci kullanır; geçerliyse kullanıcı kimliğini döner. */
export async function consumeVerificationToken(token: string, purpose: "email_verify" | "password_reset") {
  const db = getDb();
  const rows = await db
    .select()
    .from(verificationTokens)
    .where(and(eq(verificationTokens.tokenHash, await sha256(token)), eq(verificationTokens.purpose, purpose)))
    .limit(1);
  const row = rows[0];
  if (!row || row.usedAt || row.expiresAt < new Date()) return null;
  await db.update(verificationTokens).set({ usedAt: new Date() }).where(eq(verificationTokens.id, row.id));
  return row.userId;
}

/* ---------- Kaba kuvvet koruması ---------- */

/** Son `minutes` dakikada `key` için `limit` denemeyi geçtiyse true döner. */
export async function tooManyAttempts(key: string, limit: number, minutes: number) {
  const since = new Date(Date.now() - minutes * 60_000);
  const rows = await getDb()
    .select({ n: sql<number>`count(*)` })
    .from(authAttempts)
    .where(and(eq(authAttempts.key, key), gt(authAttempts.createdAt, since)));
  return (rows[0]?.n ?? 0) >= limit;
}
export async function recordAttempt(key: string) {
  await getDb().insert(authAttempts).values({ key });
}

/* ---------- Yardımcılar ---------- */

export function normalizeEmail(v: FormDataEntryValue | null) {
  return String(v ?? "").trim().toLocaleLowerCase("en-US");
}
export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}
export function passwordProblem(pw: string) {
  if (pw.length < 8) return "Şifre en az 8 karakter olmalı.";
  if (pw.length > 128) return "Şifre en fazla 128 karakter olabilir.";
  if (!/[a-zA-ZçğıöşüÇĞİÖŞÜ]/.test(pw) || !/\d/.test(pw)) return "Şifrede en az bir harf ve bir rakam olmalı.";
  return null;
}
