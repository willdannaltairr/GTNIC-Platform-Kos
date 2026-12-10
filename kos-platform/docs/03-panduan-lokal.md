# Panduan Lokal

Semua perintah dijalankan dari folder `kos-platform/` kecuali disebut lain.

## Prasyarat

- Node.js **20.9+** (syarat Next.js 16; diuji pada Node 22.17)
- npm 10+
- PostgreSQL, salah satu: Supabase (cukup connection string dari dashboard)
  atau PostgreSQL terpasang di mesin untuk cluster lokal
- Supabase CLI **hanya bila** memakai Supabase — dijalankan lewat
  `npx supabase`, tidak perlu dipasang global

## Menjalankan web (Windows, sudah diuji)

```bash
npm install                  # dependency seluruh workspace (hoisted ke kos-platform/node_modules)
npm run dev                  # web di http://localhost:3000
```

Server API tidak dijalankan dari mesin ini: seluruh endpoint dilayani Edge
Function yang sudah ter-deploy di proyek Supabase. Peramban memanggilnya
lewat jalur `/api/v1` milik situs sendiri (diteruskan `next.config.ts`),
sehingga cookie sesinya first-party. Alur lengkapnya di
[02-arsitektur.md](02-arsitektur.md).

## Database: dua pilihan

### Pilihan A — Supabase

Ambil connection string dari dashboard (**Connect → Session pooler**), lalu
tempel ke `DATABASE_URL` di `backend/.env`.

> **Pakai Session pooler, bukan koneksi langsung.** Host langsung
> (`db.<ref>.supabase.co`) hanya punya alamat IPv6; dari jaringan yang cuma
> punya IPv4, host itu tidak bisa dihubungi sama sekali (`ENOTFOUND`).
> Session pooler selalu IPv4. Menempelkan `?sslmode=require` juga tidak
> membantu — driver `pg` mengabaikan TLS dari aplikasi begitu parameter itu
> ada; enkripsi diurus otomatis oleh `backend/scripts/db-sql.mjs`.

```bash
npx supabase login                              # sekali saja
npx supabase link --project-ref <ref-proyek>
npm run db:migrate                              # buat seluruh tabel + kunci akses REST
npm run db:seed                                 # isi akun demo + properti contoh
npx supabase functions deploy api --use-api --no-verify-jwt
```

Bila `supabase db push` gagal karena IPv6, berikan connection string pooler
secara eksplisit lewat `--db-url`.

### Pilihan B — PostgreSQL lokal

```bash
npm run db:local -- init     # buat cluster di 127.0.0.1:5433 (sekali saja)
npm run db:setup             # migrate lalu seed sekaligus
npm run db:local -- start    # hidupkan ulang tiap boot mesin
```

Cluster lokal hanya untuk perkakas database (migration, seed, periksa isi
tabel). Server API tetap Edge Function di Supabase — fungsi itu hanya bisa
berjalan di server Supabase (butuh Docker untuk lokal).

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` · `dev:web` | Dev server frontend (Turbopack) |
| `npm run build` · `build:web` | Build produksi frontend (`next build`) |
| `npm run start` | Jalankan hasil build frontend |
| `npm run check:api` | Type-check Edge Function (`deno check` lewat npx) |
| `npm run functions:deploy` | Deploy Edge Function `api` ke proyek Supabase yang ter-link |
| `npm run db:migrate` | Jalankan migration SQL ke `DATABASE_URL` |
| `npm run db:seed` | Isi akun demo dan properti contoh |
| `npm run db:setup` | `db:migrate` lalu `db:seed` |
| `npm run db:push` | Deployment migration ke Supabase yang ter-link |
| `npm run db:local -- init\|start\|stop\|status` | Kelola cluster PostgreSQL dev lokal |

## Catatan menjalankan

- **Port web bisa berpindah.** Bila 3000 terpakai proses lain, Next memakai
  port berikutnya dan menuliskannya di terminal.
- **Cookie sesi ikut karena satu asal.** Halaman memanggil `/api/v1` di
  domainnya sendiri. Memanggil alamat fungsi langsung membuat login tampak
  berhasil tetapi sesinya tidak terbaca (`SameSite=Lax` tidak dikirim
  lintas situs).
- **Origin yang boleh memanggil API lintas-origin diatur `FRONTEND_URL`**
  di secret fungsi, dipisah koma. Bila kosong, hanya
  `http://localhost:3000` dan `http://127.0.0.1:3000`.
- **Tanpa API.** Halaman tetap tampil; bagian daftar kos menampilkan
  keterangan bahwa daftar belum dapat dimuat, bukan data contoh.
- **Cluster DB lokal perlu dihidupkan ulang tiap boot.**
  `npm run db:local -- start`.

## Verifikasi sebelum menganggap selesai

Repo ini **belum punya test otomatis**. Gerbang verifikasi yang dipakai:

```bash
# dari kos-platform/
cd frontend && npx tsc --noEmit   # type-check harus bersih
npm run build                     # build produksi harus sukses
```

Lalu smoke test manual di browser untuk jalur yang diubah (termasuk konteks
tamu terpisah bila menyentuh alur login). Workflow lengkapnya di
[10-workflow-git.md](10-workflow-git.md).
