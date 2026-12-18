# Keamanan

Ringkasan jaminan keamanan yang sudah ada di kode, dan batasan yang harus
disampaikan jujur (terutama soal pembayaran/email). Keputusan sesi dicatat
sebagai [ADR-0002](adr/0002-cookie-sesi-httponly.md).

## Sesi dan autentikasi

- Password ditangani Supabase Auth; hash lama dipindahkan apa adanya
  sehingga tidak ada yang perlu menyetel ulang sandi.
- **Sesi hanya lewat cookie HttpOnly** (`access_token`, `refresh_token`),
  tidak pernah ke localStorage — nilainya tidak bisa dibaca skrip halaman.
- Cookie `SameSite=Lax`; `Secure` menyala otomatis bila origin permintaan
  https (`_shared/cookies.ts`). Umur mengikuti token: access 1 jam,
  refresh 30 hari.
- Panggilan browser wajib sesama asal via rewrite `/api/v1` supaya cookie
  ikut terkirim. `verify_jwt` bawaan platform dimatikan untuk fungsi ini
  (`supabase/config.toml`) karena fungsi memeriksa cookie sendiri dan
  endpoint login harus terbuka.
- Penghapusan sesi mengirim `Max-Age=0`, bukan sekadar mengosongkan nilai.

## Otorisasi

- Setiap rute memeriksa peran (TENANT/OWNER/ADMIN) dan kepemilikan data.
- Yang tidak berhak dijawab **404** bila 403 akan membocorkan keberadaan
  datanya.
- Subtree akun dijaga di layout: panel dan admin. Halaman publik (termasuk
  beranda aplikasi sejak
  [ADR-0006](adr/0006-beranda-terbuka-untuk-tamu.md)) terbuka untuk tamu,
  tetapi aksi akun meminta login di titik aksi dengan `lanjut` yang
  disanitasi ke path internal ([ADR-0004](adr/0004-alur-tamu-terbuka.md)).

## Data dan query

- **Query berparameter**, bukan rangkaian teks — tidak ada nilai pengguna
  yang disisipkan ke SQL, termasuk filter yang jumlahnya berubah-ubah.
- **Kolom eksplisit**, tidak ada `SELECT *` — kolom sensitif seperti hash
  kata sandi tidak ikut terkirim karena kolom baru.
- **REST API Supabase ditutup**: RLS menyala di semua tabel, hak
  `anon`/`authenticated` dicabut, sehingga isi database tidak bisa dibaca
  lewat kunci publik (lihat [05-database.md](05-database.md)).
- **Keunikan dijaga database** (indeks unik email), bukan pemeriksaan
  aplikasi yang bisa dilewati dua permintaan bersamaan.
- Berkas sensitif (dokumen identitas, foto laporan perbaikan) di bucket
  privat dan hanya dibuka lewat URL bertanda tangan (5 menit).
- Galat 500 selalu generik ke klien; detail hanya masuk log server.
- `poweredByHeader: false` dan source map browser produksi dimatikan
  (`frontend/next.config.ts`).

## Flag pengembangan — jangan dinyalakan di produksi

| Flag (secret fungsi) | Risiko bila `"true"` di produksi |
| --- | --- |
| `MODE_PENGEMBANGAN` | Membuka jalur simulasi yang bisa menandai uang masuk tanpa bukti penyedia. Rutenya tidak didaftarkan sama sekali bila mati. |
| `TOKEN_PENGEMBANGAN` | Menyertakan token mentah (reset sandi/verifikasi) di jawaban — siapa pun yang menebak email bisa mengambil alih akun. |

Keduanya terpisah dengan sengaja: menguji pembayaran tidak boleh ikut
membagikan kunci atur ulang sandi. Default keduanya mati dan hanya
persis `"true"` yang menyalakan (`_shared/http.ts`).

## CORS

Origin yang lolos ditentukan `FRONTEND_URL` (secret, dipisah koma).
Origin tidak dikenal tidak diberi header `Access-Control-Allow-Origin`
sama sekali — peramban yang menolak — bukan dibuka ke `*`. Kredensial
hanya dihormati bila origin disebut persis. Terverifikasi live:
`localhost:3000` lolos, origin asing ditolak (audit Fase 0,
[04-deployment.md](04-deployment.md)).

## Pembayaran dan email — jujur soal batasnya

- **Status pembayaran hanya dari webhook** yang tanda tangannya diperiksa
  lebih dulu, bukan dari halaman kembalian browser.
- Tanpa `MIDTRANS_SERVER_KEY`, pembuatan transaksi gagal dengan pesan
  yang jelas; tanpa `RESEND_API_KEY`, tautan auth dicatat di log fungsi.
  Artinya di environment sekarang pembayaran/email adalah **simulasi** —
  jangan diklaim sungguhan di proposal/presentasi sampai kunci terisi dan
  domain pengirim terverifikasi (pengirim saat ini masih domain `.test`
  yang tidak akan pernah sampai ke internet).
- Log fungsi yang memuat tautan reset sandi (mode tanpa Resend) adalah
  permukaan sensitif: hanya boleh hidup di pengembangan.

## Dependency

Audit Fase 0 menemukan 1 critical + 2 high lewat `next@16.2.3` — advisory
Image Optimization relevan karena aplikasi memakai `remotePatterns`;
advisory `next/og`/middleware tidak relevan (tidak dipakai). **Sudah
ditindaklanjuti 10 Des 2026:** upgrade terisolasi ke `next@16.5.1`,
`npm audit` kembali **0 kerentanan**, build produksi bersih. Deploy
produksi menunggu push — rincian di
[04-deployment.md](04-deployment.md) dan [roadmap-fase.md](roadmap-fase.md).

## Rahasia

- Jangan pernah commit berkas `.env` asli; `.env*` di-gitignore kecuali
  `.env.example`, dan itu terverifikasi (hanya contoh yang terlacak).
- Secret fungsi disetel lewat `supabase secrets set`, bukan dari berkas
  yang ter-commit. Variabel `SUPABASE_*` disuntikkan platform.
