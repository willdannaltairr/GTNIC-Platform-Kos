# API

Seluruh endpoint dilayani **satu** Supabase Edge Function `api`
(lihat [ADR-0001](adr/0001-edge-function-tunggal.md)). Daftar alamat
resminya ada di `supabase/functions/api/routes.ts` — satu berkas untuk
seluruh modul, sehingga alamat bisa dibaca di satu tempat.

## Bentuk dasar

- Prefix: `/api/v1`. Peramban memanggilnya sesama asal lewat rewrite
  situs sendiri (`next.config.ts`); sisi server memanggil alamat fungsi
  langsung. Keduanya menunjuk fungsi dan proyek yang sama
  (`frontend/lib/api-alamat.ts`).
- Semua respons berbentuk `{ success, message, data?, meta?, errors? }`.
- Health check: `GET /health` dan `GET /api/v1/health` (publik) →
  `{"success":true,"message":"API kos-platform siap","time":…}`.
  Ini endpoint yang dipantau selama masa submission
  (lihat [04-deployment.md](04-deployment.md)).

## Endpoint utama

| Method | Endpoint | Akses | Keterangan |
| --- | --- | --- | --- |
| GET | `/api/v1/properties` | publik | Daftar properti `PUBLISHED` + `VERIFIED` |
| GET | `/api/v1/properties/:slug` | publik | Detail properti + ringkasan TrueCost; 404 bila tidak ada |
| GET | `/api/v1/properties/:slug/availability-confirmations` | publik (sesi opsional) | Ringkasan konfirmasi komunitas bulan berjalan + konfirmasi milik pengguna yang masuk |
| POST | `/api/v1/properties/:slug/availability-confirmations` | login | Konfirmasi `AVAILABLE`/`FULL`; satu baris per pengguna per properti per bulan (Jakarta) |
| GET | `/api/v1/admin/konfirmasi-ketersediaan` | ADMIN | Daftar konfirmasi untuk moderasi, saring `status=VISIBLE|HIDDEN` |
| POST | `/api/v1/admin/konfirmasi-ketersediaan/:id/moderasi` | ADMIN | Tampilkan lagi atau sembunyikan (`HIDDEN` wajib alasan minimal 10 karakter) |
| POST | `/api/v1/auth/register` | publik | Daftar sebagai `TENANT` atau `OWNER` |
| POST | `/api/v1/auth/login` | publik | Login; token hanya lewat cookie HttpOnly |
| POST | `/api/v1/auth/logout` | publik | Hapus cookie sesi |
| GET | `/api/v1/auth/me` | login | Profil pengguna aktif |
| PATCH | `/api/v1/users/me` | login | Perbarui nama, telepon, avatar sendiri |
| GET | `/api/v1/users` | ADMIN | Daftar pengguna |

Di luar tabel ini ada endpoint per modul dengan pola berkas yang sama
(`<modul>.service.ts` + `<modul>.validator.ts`): rooms, bookings,
contracts, invoices, payments (+ webhook), visits, maintenance,
room-condition, conversations, notifications, reviews, saved-searches,
expenses, owner-verification, admin, dashboard, match/KosMatch, dan
places (kampus/wilayah untuk pencarian sekitar). Alamat persisnya hanya
di `routes.ts` — jangan menebak alamat dari nama berkas.

## Konfirmasi ketersediaan komunitas

Fase 3: tabel `availability_confirmations` menyimpan konfirmasi `AVAILABLE` atau
`FULL` dari pengguna yang masuk, dengan kunci unik `(property_id, user_id, period_key)`.
`period_key` berformat `YYYY-MM` menurut waktu Jakarta; konfirmasi ulang di bulan yang
sama memperbarui baris yang sama dan menyegarkan `created_at`. Moderasi admin memakai
`moderation_status` (`VISIBLE`/`HIDDEN`) beserta catatan dan moderator; yang `HIDDEN`
tidak ikut dihitung di ringkasan publik. Label `isAvailabilityStale` milik pemilik
tetap ada dan tidak diubah. Endpoint baru ini baru hidup di produksi setelah migration
dijalankan dan Edge Function di-deploy ulang.

## Parameter pencarian properti

Semuanya benar-benar diterapkan di query database, bukan disaring di frontend:

| Parameter | Nilai |
| --- | --- |
| `q` | Kata kunci nama/alamat/wilayah |
| `city`, `district` | Nama kota/kecamatan (tidak peka huruf besar-kecil) |
| `type` | `KOS_PUTRA` · `KOS_PUTRI` · `KOS_CAMPUR` |
| `bathroomType` | `private` · `shared` |
| `minPrice`, `maxPrice` | Rentang harga bulanan (integer, rupiah) |
| `facilities` | Slug fasilitas dipisah koma; cocok bila ada di properti **atau** kamar |
| `sort` | `newest` (default) · `price_asc` · `price_desc` · `distance` (bila titik pengunjung dikirim) |
| `nearLat`, `nearLng`, `maxDistanceKm` | Pencarian sekitar titik (mesin `distanceFromPoint`); respons membawa `distanceKm` |
| `page`, `limit` | Halaman mulai 1; limit maks 24, default 9 |

Catatan respons daftar (diperbarui 18 Des 2026): item membawa
harga min/max, jumlah kamar tersedia/total, tipe kamar mandi, fasilitas,
`costConfidence`, tanda `isAvailabilityStale` + `availabilityConfirmedDaysAgo`,
serta `latitude`/`longitude` untuk peta. Kolom tetap ditulis eksplisit, tanpa
`SELECT *`. Koordinat baru sampai ke produksi setelah Edge Function di-deploy
ulang.

## Rute jalan (peta kampus)

`GET /api/v1/places/route?fromLat=…&fromLng=…&toLat=…&toLng=…` (publik)

- Keempat koordinat wajib; nilai di luar rentang lintang/bujur ditolak 400.
- Jarak lurus di atas 100 km ditolak 400 agar endpoint tidak dipakai untuk
  rute jarak jauh.
- Jawaban `data`: `{ distanceKm, durationMinutes, profile: "driving", points }`
  dengan `points` berupa pasangan `[lintang, bujur]` untuk Leaflet.
- Sumber: OSRM demo publik (`router.project-osrm.org`), profil mobil, hasil
  di-cache di memori fungsi (200 entri, 24 jam). Kegagalan layanan dijawab
  503; rute yang tidak ditemukan dijawab 404. Frontend menampilkan garis lurus
  putus-putus berlabel saat menerima galat apa pun. Alasan keputusan ada di
  [ADR-0005](adr/0005-rute-jalan-osrm.md).

## Bentuk error

| Status | Isi |
| --- | --- |
| 400 | Validasi Zod gagal, `errors[]` berisi `{ field, message }` |
| 401 / 403 | Belum login / peran tidak diizinkan |
| 404 | Data tidak ditemukan (juga dipakai menyembunyikan data milik orang lain) |
| 409 | Konflik, mis. email sudah terdaftar (dari indeks unik database) |
| 429 | Rate limit terlampaui |
| 500 | Pesan generik; detail dan stack trace hanya masuk log server |

## Aturan lintas endpoint

- Validasi Zod selalu di batas masuk (`*.validator.ts`); nilai pengguna
  tidak pernah dirangkai ke teks SQL — semua lewat parameter `$n`.
- Setiap rute memeriksa peran dan kepemilikan; yang tidak berhak dijawab
  404 bila 403 akan membocorkan keberadaan datanya.
- Status pembayaran hanya berubah lewat webhook yang tanda tangannya
  diperiksa; jalur simulasi pengembangan tidak didaftarkan di produksi.
- Teks yang disimpan server (checklist kunjungan standar, deskripsi baris
  tagihan, catatan moderasi admin) selalu kanonis berbahasa Indonesia;
  lokalisasi bahasa hanya untuk tampilan (lihat ADR-0003).
