import { bindings, defineConfig } from "cf/config";

// Cloudflare'deki gerçek D1 veritabanı (talep-db). Yerel geliştirmede veriler .cloudflare/state altında tutulur.
export const D1_DATABASE_ID = "5eb33d5f-22f3-4b2e-924d-957a396e97d2";

export default defineConfig({
  worker: {
    name: "talep-sitesi",
    compatibilityDate: "2026-12-01",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./workers/app.ts",
    observability: { enabled: true },
    domains: ["birtalep.com", "www.birtalep.com"],
    // Saatte bir: 24 saattir teklif almamış talepleri yöneticiye bildir.
    triggers: [{ type: "scheduled", schedule: "17 * * * *" }],
    env: {
      SITE_NAME: bindings.text("birtalep"),
      SITE_URL: bindings.text("https://birtalep.com"),
      // Google ile giriş: istemci kimliği herkese açıktır; gizli anahtar (GOOGLE_CLIENT_SECRET) Cloudflare panelinde gizli değişken olarak durur.
      GOOGLE_CLIENT_ID: bindings.text("795899652613-um72fgiekeqptokq5scvg9pqbn0063er.apps.googleusercontent.com"),
      // Turnstile (bot kontrolü) site anahtarı herkese açıktır; gizli anahtar TURNSTILE_SECRET panelde durur.
      TURNSTILE_SITE_KEY: bindings.text("0x4AAAAAAG31iywaxu0Fiv6y"),
      // Migration dosyaları ./drizzle altında (drizzle-kit generate ile üretilir).
      DB: bindings.d1({ name: "talep-db", id: D1_DATABASE_ID }),
      // E-posta gönderimi (Cloudflare Email Service). Gönderen adresi birtalep.com alan adından.
      // Firma belgeleri, logolar ve fotoğraflar (R2).
      FILES: bindings.r2({ name: "talep-dosyalar" }),
      EMAIL: bindings.sendEmail({ allowedSenderAddresses: ["bildirim@birtalep.com"] }),
    },
  },
});
