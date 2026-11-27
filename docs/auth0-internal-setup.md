# Internal Auth0 Setup (`VZ Apps` — `codeplace.vz.gay`)

Panduan internal ini mencocokkan konfigurasi **Auth0 Dashboard** aplikasi **VZ Apps** (`Single Page Application`) dengan implementasi `@auth0/auth0-react` pada `codeplace.vz.gay`.

## 1. Identitas Aplikasi Auth0

- **Application Name**: `VZ Apps`
- **Application Type**: `Single Page Application`
- **Token Endpoint Auth Method**: `None`
- **Client ID**: `PqjsixbM2v5m1x9BWakveyXx8GuXj0Im`
- **Tenant Domain**: `galbay.eu.auth0.com`
- **Custom Domain (Default Frontend)**: `accounts.vz.gay`

> Variabel klien di build frontend:
> `VITE_AUTH0_DOMAIN="accounts.vz.gay"` (atau `"galbay.eu.auth0.com"` bila custom domain belum aktif pada environment tertentu) dan `VITE_AUTH0_CODEPLACE_CLIENT_ID="PqjsixbM2v5m1x9BWakveyXx8GuXj0Im"`.

## 2. Daftar URL Wajib di Auth0 Dashboard (`Settings` -> `Application URIs`)

Isi kolom berikut di dashboard Auth0 untuk aplikasi **VZ Apps** (pisahkan dengan koma tanpa spasi berlebih):

- **Allowed Callback URLs**:
  ```text
  https://codeplace.vz.gay, https://codeplace.vz.gay/, http://localhost:3000, http://localhost:3000/
  ```
- **Allowed Logout URLs**:
  ```text
  https://codeplace.vz.gay, http://localhost:3000
  ```
- **Allowed Web Origins**:
  ```text
  https://codeplace.vz.gay, http://localhost:3000
  ```
- **Allowed Origins (CORS)**:
  ```text
  https://codeplace.vz.gay, http://localhost:3000
  ```
- **Application Login URI**:
  ```text
  https://codeplace.vz.gay/
  ```

*(Jika sedang menguji lewat URL preview staging, tambahkan sementara origin HTTPS preview tersebut ke Callback URLs, Logout URLs, dan Web Origins, lalu hapus kembali setelah selesai).*

## 3. Refresh Token Rotation & Penyimpanan Sesi SPA

Konfigurasi di `VZ Apps` mengaktifkan:
- **Allow Refresh Token Rotation**: `Enabled` (`Overlap Period: 0s`)
- **Idle Refresh Token Lifetime**: `1296000` detik (15 hari)
- **Maximum Refresh Token Lifetime**: `2592000` detik (30 hari)

Pada `src/App.tsx`, `Auth0Provider` disetel selaras:
- `useRefreshTokens={true}`
- `cacheLocation="memory"` (mencegah token disimpan di `localStorage`)
- `authorizationParams={{ redirect_uri: auth0Config.redirectUri, scope: 'openid profile email' }}`

## 4. Penguncian Port Dev Lokal

Perintah `npm run dev` menjalankan Vite dengan parameter `--port=3000 --strictPort` agar port tidak berpindah otomatis (yang akan menyebabkan `Callback URL mismatch` saat login lokal).
