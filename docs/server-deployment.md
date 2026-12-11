# Internal Server Deployment & Backend Operations (`codeplace.vz.gay`)

Panduan ini ditujukan khusus bagi pengelola infrastruktur internal `vz.gay` dan **tidak dipublikasikan** pada antarmuka web publik.

## 1. Routing Cloudflare Workers (Tanpa Custom Domain)

Zona `vz.gay` menggunakan wildcard DNS `*.vz.gay AAAA 100::` (Proxied) untuk menghemat kuota 200 record DNS pada paket Free Cloudflare.

`wrangler.toml` sudah mengaktifkan routing langsung melalui Workers Route:

```toml
routes = [
  { pattern = "codeplace.vz.gay/*", zone_name = "vz.gay" }
]
```

Jangan aktifkan `custom_domain = true` agar tidak membuat record DNS tambahan.

## 2. Resource Terpisah Cloudflare (D1, KV, R2)

Resource Codeplace dipisahkan dari portal utama `vz.gay`:

| Layanan | Nama Resource | Binding di Worker |
| :--- | :--- | :--- |
| Cloudflare D1 | `vz_codeplace_db` | `DB` |
| Cloudflare KV | `CODEPLACE_KV` | `CODEPLACE_KV` |
| Cloudflare R2 | `vz-codeplace-assets` | `CODEPLACE_ASSETS` |

Inisialisasi skema D1 (lokal maupun produksi):

```bash
# Jalankan migrasi tabel ke D1 produksi
npx wrangler d1 execute vz_codeplace_db --remote --file=./cloudflare/schema.sql

# Untuk database lama yang sudah berjalan, tambahkan kolom owner_sub & status:
npx wrangler d1 execute vz_codeplace_db --remote --file=./cloudflare/migration_vzaccounts.sql

# Verifikasi tabel tersedia
npx wrangler d1 execute vz_codeplace_db --remote --command="SELECT name FROM sqlite_master WHERE type='table';"
```

## 3. Edge Secrets (Brevo, Webhook, Admin & Internal RPC)

Pasang secret hanya di sisi server Worker (jangan pernah menaruh secret di `.env` dengan awalan `VITE_`):

```bash
npx wrangler secret put BREVO_API_KEY
npx wrangler secret put BREVO_FROM_EMAIL
npx wrangler secret put SUBMISSION_NOTIFY_EMAIL
npx wrangler secret put ADMIN_SUBMISSIONS_TOKEN
npx wrangler secret put INTERNAL_RPC_SECRET

# Opsional notifikasi webhook:
npx wrangler secret put DISCORD_WEBHOOK_URL
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_CHAT_ID
```

## 4. Build & Deploy ke Cloudflare Workers

```bash
npm install
npm run lint
npm run build
npx wrangler deploy
```

## 5. Mengambil Antrean Pengajuan Secara Privat (Admin CLI)

Endpoint `GET /api/submissions` membutuhkan `ADMIN_SUBMISSIONS_TOKEN` via header `Authorization: Bearer <token>` dan sengaja tidak ditampilkan di UI publik:

```bash
curl -sS https://codeplace.vz.gay/api/submissions \
  -H "Authorization: Bearer YOUR_ADMIN_SUBMISSIONS_TOKEN" | jq .
```

Atau langsung query dari D1 menggunakan Wrangler:

```bash
npx wrangler d1 execute vz_codeplace_db --remote \
  --command="SELECT id, submission_type, project_title, contact_email, primary_stack, created_at FROM codeplace_submissions ORDER BY created_at DESC LIMIT 50;"
```
