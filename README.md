# birtalep.com: talep ve teklif sitesi

Kullanıcıların sektör ve hizmet alanı seçerek talep oluşturduğu, firmaların bu taleplere teklif verdiği platform.
Cloudflare Workers üzerinde çalışır: React Router (SSR), D1 veritabanı, Drizzle ORM, Tailwind CSS.

## Geliştirme

```bash
npm install
npm run db:migrate:local   # şema + sektör/hizmet/il verisi (yerel D1)
npm run dev                # http://localhost:5173
```

## Klasörler

- `app/routes` sayfalar, `app/components` ortak bileşenler
- `app/db/schema.ts` veritabanı şeması
- `drizzle/` migration dosyaları (`npm run db:generate` ile üretilir)
- `scripts/seed-data.mjs` sektör, hizmet ve il listesi
- `cloudflare.config.ts` Worker ve bağlantı ayarları
- `app/config.ts` site adı ve marka metinleri
