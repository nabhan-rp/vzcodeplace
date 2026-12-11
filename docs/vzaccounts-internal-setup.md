# Internal Akun VZ Setup & Internal RPC (`codeplace.vz.gay`)

Panduan internal ini mendokumentasikan konfigurasi OIDC PKCE (`S256`) menuju **Akun VZ (`https://accounts.vz.gay`)**, verifikasi JWKS/Service Binding di Worker, serta endpoint internal read-only untuk **`myaccount.vz.gay` (`vzdashboard`)**.

## 1. Konfigurasi OIDC PKCE (Frontend SPA)

- **Issuer / Authority**: `https://accounts.vz.gay`
- **Client ID Default**: `codeplace` (dapat disesuaikan via `VITE_VZ_CLIENT_ID`)
- **Flow**: OIDC Authorization Code + PKCE (`code_challenge_method=S256`)
- **Scope**: `openid profile email`
- **Penyimpanan Token**: Hanya di memori React (`useRef` / `useState`), tidak disimpan di `localStorage`.

Pastikan pada konfigurasi client OIDC di `vzaccounts` mengizinkan:
- **Redirect URIs**: `https://codeplace.vz.gay`, `http://localhost:3000`
- **Post-Logout Redirect URIs**: `https://codeplace.vz.gay`, `http://localhost:3000`

## 2. Verifikasi Token di Cloudflare Worker (`vz-codeplace`)

Worker memverifikasi `Authorization: Bearer <token>` pada:
- `POST /api/submissions` (opsional, untuk mengisi `owner_sub`)
- `GET /api/my-submissions` (wajib login, mengembalikan daftar pengajuan milik pengguna)

Verifikasi dijalankan melalui `functions/lib/vzAuth.ts`:
1. Menggunakan Service Binding `env.VZACCOUNTS` jika tersedia, atau fetch langsung ke `https://accounts.vz.gay/.well-known/jwks.json`.
2. Memvalidasi signature `RS256`/`ES256`, `iss === "https://accounts.vz.gay"`, serta masa berlaku (`exp`, `nbf`).
3. Mencocokkan kepemilikan entri lama `codeplace_submissions` via `lower(contact_email) IN (primaryEmail, vzMail)` maupun `owner_sub IN (sub, legacySub)`.

## 3. Endpoint Internal Read-Only untuk `vzdashboard` (`myaccount.vz.gay`)

- **Route**: `GET /internal/v1/user-summary?serviceId=codeplace&domain=codeplace.vz.gay`
- **Otorisasi**: Header `X-VZ-Internal-Secret` dibandingkan secara *constant-time* terhadap `env.INTERNAL_RPC_SECRET`.
- **Header Identitas**: `X-VZ-User-Sub`, `X-VZ-Legacy-Sub`, `X-VZ-User-Email`, `X-VZ-Mail`.
- **Query D1**: Strictly read-only `SELECT` berparameter terhadap `codeplace_submissions` (`vz_codeplace_db`).
