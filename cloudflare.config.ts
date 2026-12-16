import { bindings, defineConfig } from "cf/config";

// D1 veritabanı kimliği: Cloudflare'de veritabanı oluşturulunca (onayla) gerçek değer yazılacak.
// Yerel geliştirmede bu sahte kimlik kullanılır ve veriler .cloudflare/state altında tutulur.
export const D1_DATABASE_ID = "14d18ccd-39d6-4755-857c-d1045d7818a0";

export default defineConfig({
  worker: {
    name: "talep-sitesi",
    compatibilityDate: "2026-12-01",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./workers/app.ts",
    observability: { enabled: true },
    env: {
      SITE_NAME: bindings.text("TeklifYolu"),
      SITE_URL: bindings.text("http://localhost:5173"),
      // Migration dosyaları ./drizzle altında (drizzle-kit generate ile üretilir).
      DB: bindings.d1({ name: "talep-db", id: D1_DATABASE_ID }),
    },
  },
});
