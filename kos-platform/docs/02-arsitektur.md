# Arsitektur

## Bentuk monorepo

Aplikasi hidup di subfolder `kos-platform/` dari repo git
`GTNIC-Platform-Kos`; perintah git dijalankan dari root repo.

```text
kos-platform/
├── frontend/                 # Next.js App Router — web publik + panel
│   ├── app/                  # grup rute: (landing)/ (site)/ (auth)/ (panel)/
│   ├── components/           # landing/, kos/, panel/, bahasa/, sesi/, ...
│   ├── lib/                  # api.ts (klien API), i18n*.ts, format.ts, tanggal.ts
│   ├── public/images/        # foto demo + CREDITS.md
│   └── vercel.json           # konfigurasi deploy Vercel
├── backend/                  # perkakas database lokal saja, BUKAN server
│   └── scripts/              # db-local.mjs (kelola cluster) dan db-sql.mjs (jalan SQL)
├── supabase/                 # skema, data demo, dan server API
│   ├── functions/api/        # Edge Function: seluruh endpoint /api/v1
│   ├── migrations/           # DDL SQL langsung (tanpa ORM)
│   ├── seed.sql              # akun demo + properti contoh
│   └── config.toml           # konfigurasi Supabase CLI (verify_jwt fungsi = false)
├── docs/                     # dokumentasi ini
├── .env.example              # referensi seluruh environment variable
└── package.json              # npm workspaces (frontend + backend)
```

Dependency dinaikkan (hoisted) ke `kos-platform/node_modules` oleh npm
workspaces. Karena itu `next.config.ts` mengunci `turbopack.root` ke folder
`kos-platform`, satu tingkat di atas `frontend` — tanpa itu Turbopack
menyisir pohon folder di luar proyek.

## Frontend

Next.js 16.5.1 (App Router, Turbopack), React 19.2.4, TypeScript 5,
Tailwind CSS v4. Grup rute di `frontend/app/`:

| Grup | Layout | Isi ringkas |
| --- | --- | --- |
| `(landing)` | chrome landing sendiri (tipografi DM Sans + Space Grotesk + JetBrains Mono) | `/` beranda penjelasan platform |
| `(site)` | chrome situs umum, **tanpa** gerbang sesi grup | `/kos`, detail, alat, kampus, kawasan, beranda aplikasi, admin* |
| `(auth)` | dua kolom | `/masuk`, `/daftar`, `/lupa-sandi`, `/reset-sandi`, `/verifikasi-email` |
| `(panel)` | gerbang sesi + peran | dashboard, properti, booking, tagihan, kontrak, kunjungan, perbaikan, kondisi kamar, pesan, notifikasi, ulasan, keuangan, profil |

\* Di dalam `(site)`, hanya subtree `/admin` yang dijaga login lewat layout
sendiri; beranda aplikasi terbuka untuk tamu sejak
[ADR-0006](adr/0006-beranda-terbuka-untuk-tamu.md)
(layout sendiri). Detail rute ada di [07-frontend.md](07-frontend.md).

## Server API — satu Edge Function

Seluruh API adalah **satu** Supabase Edge Function `api` (Deno), bukan satu
fungsi per modul. Alasannya didokumentasikan sebagai
[ADR-0001](adr/0001-edge-function-tunggal.md). Struktur di
`supabase/functions/api/` mengikuti pola yang sama per modul:

- `index.ts` — entry point; menormalkan jalur (tiga bentuk di
  `jalurApi`) dan menjawab `/health`.
- `routes.ts` — satu-satunya pendaftaran rute; membaca berkas ini cukup
  untuk tahu seluruh alamat API.
- `<modul>.service.ts` — logika + query SQL.
- `<modul>.validator.ts` — skema Zod di batas masuk.
- `_shared/` — `http` (amplop JSON + CORS), `cookies`, `auth`, `db`,
  `mailer`, `storage`, `geo`, `router`, `supabase`, `validasi`.
- `cost-summary.ts` — rumus TrueCost yang dikirim ke klien apa adanya.
- `payments.provider.ts` — satu-satunya tempat lalu lintas ke Midtrans.

Fungsi **tidak dijalankan lokal** (butuh Docker); yang ter-deploy di proyek
Supabase yang melayani pengembangan maupun produksi. Deploy lewat
`npm run functions:deploy`.

## Database

PostgreSQL di Supabase **tanpa ORM**: skema, migration, dan seluruh query
ditulis SQL langsung dengan parameter `$1, $2, …` dan daftar kolom eksplisit
(tidak ada `SELECT *`). Detail di [05-database.md](05-database.md).

## Alur request browser → API (penting)

Cookie sesi adalah `SameSite=Lax` sehingga hanya ikut pada permintaan
**sesama asal**. Karena itu alurnya wajib:

```text
Peramban ──fetch relatif "/api/v1/…"──▶ situs sendiri (Next)
                                          │ rewrite (next.config.ts)
                                          ▼
                              Edge Function Supabase ──SQL──▶ PostgreSQL
```

- Di peramban, basis API adalah `''` (relatif ke situs sendiri);
  `next.config.ts` meneruskan `/api/v1/*` ke `ALAMAT_FUNGSI` dengan awalan
  dipertahankan persis.
- Di server (komponen server/prerender), `fetch` Node menolak alamat
  relatif, jadi dipakai alamat fungsi langsung.
- Kedua tempat membaca **satu** konstanta yang sama di
  `frontend/lib/api-alamat.ts` (`ALAMAT_FUNGSI`, default proyek yang sama,
  bisa ditimpa `API_FUNGSI_URL` saat build) — penerusan dan panggilan
  langsung tidak pernah bisa menunjuk proyek berbeda.

Memanggil alamat fungsi langsung dari peramban membuat login tampak berhasil
tetapi sesi tidak pernah terbaca. Lihat [07-frontend.md](07-frontend.md).

## Teknologi ringkas

| Bagian | Dipakai |
| --- | --- |
| Frontend | Next.js 16.5.1, React 19.2.4, TypeScript 5, Tailwind CSS v4, motion, lenis, lucide-react, three + @react-three/fiber (kartu 3D landing) |
| Backend | Supabase Edge Function: Deno, TypeScript, Zod 3, postgres.js. Deploy tanpa Docker |
| Database | PostgreSQL Supabase, SQL langsung, tanpa ORM |
| Auth | Supabase Auth; sesi lewat cookie HttpOnly ([ADR-0002](adr/0002-cookie-sesi-httponly.md)) |
| Bahasa | Indonesia/Inggris custom berbasis kamus + cookie ([ADR-0003](adr/0003-i18n-custom.md)) |
