# birtalep.com

Talep ve teklif platformu. Kullanıcı sektör ve hizmet seçip talep açar, firmalar teklif verir.

## Yayın

- `main` dalına yapılan her kayıt Cloudflare Workers Builds ile otomatik yayına alınır.
- Derleme: `npx cf build`
- Yayın: `npm run db:migrate:remote && npx cf deploy --prebuilt` (önce veritabanı değişiklikleri uygulanır)
- Alan adları: birtalep.com, www.birtalep.com (`cloudflare.config.ts` içindeki `domains`)

## Geliştirme

```sh
npm install
npm run db:migrate:local
npm run dev
```

Veritabanı şeması `app/db/schema.ts`; değişiklikten sonra `npm run db:generate`.
