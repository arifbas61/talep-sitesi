/** Web Push: VAPID imzası (RFC 8292) ve içerik şifreleme (RFC 8291, aes128gcm). Yalnızca WebCrypto kullanır. */
export type VapidKeys = { publicKey: string; privateJwk: JsonWebKey };
export type PushTarget = { endpoint: string; p256dh: string; auth: string };

const enc = new TextEncoder();
type Bytes = Uint8Array<ArrayBuffer>;

export function b64url(data: ArrayBuffer | Uint8Array) {
  let s = "";
  for (const b of new Uint8Array(data)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function fromB64url(s: string): Bytes {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function concat(...parts: Uint8Array[]): Bytes {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}
async function hkdf(salt: Bytes, ikm: Bytes, info: Bytes, length: number) {
  const key = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, key, length * 8));
}

export async function createVapidKeys(): Promise<VapidKeys> {
  const pair = (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const raw = (await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer;
  const jwk = (await crypto.subtle.exportKey("jwk", pair.privateKey)) as JsonWebKey;
  return { publicKey: b64url(raw), privateJwk: jwk };
}

export async function encryptPayload(target: PushTarget, payload: string): Promise<Bytes> {
  const uaPublic = fromB64url(target.p256dh);
  const uaKey = await crypto.subtle.importKey("raw", uaPublic, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const own = (await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"])) as CryptoKeyPair;
  const ownPublic = new Uint8Array((await crypto.subtle.exportKey("raw", own.publicKey)) as ArrayBuffer);
  // Workers ve tarayıcı tür tanımları "public" alanında ayrışıyor; standart ad budur.
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey } as unknown as Parameters<SubtleCrypto["deriveBits"]>[0], own.privateKey, 256));
  const ikm = await hkdf(fromB64url(target.auth), shared, concat(enc.encode("WebPush: info\0"), uaPublic, ownPublic), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, concat(enc.encode(payload), new Uint8Array([2]))));
  return concat(salt, new Uint8Array([0, 0, 16, 0, ownPublic.length]), ownPublic, cipher);
}

export async function vapidHeader(endpoint: string, keys: VapidKeys, subject: string) {
  const part = (o: object) => b64url(enc.encode(JSON.stringify(o)));
  const unsigned = `${part({ typ: "JWT", alg: "ES256" })}.${part({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: subject })}`;
  const key = await crypto.subtle.importKey("jwk", keys.privateJwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(unsigned));
  return `vapid t=${unsigned}.${b64url(sig)}, k=${keys.publicKey}`;
}

/** Yalnızca bilinen bildirim servislerine istek atılır (sunucuyu başka adrese yönlendirmeyi önler). */
export function allowedEndpoint(endpoint: string, dev: boolean) {
  let u: URL;
  try { u = new URL(endpoint); } catch { return false; }
  if (dev && u.hostname === "localhost") return true;
  if (u.protocol !== "https:" || u.port) return false;
  const h = u.hostname;
  // Yeni Chrome sürümleri fcm.googleapis.com yerine jmt17.google.com gibi adresler veriyor.
  return h === "fcm.googleapis.com" || /^jmt\d+\.google\.com$/.test(h) || h === "web.push.apple.com" || h.endsWith(".push.apple.com") || h.endsWith(".push.services.mozilla.com") || h.endsWith(".notify.windows.com");
}
