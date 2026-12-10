# Database

PostgreSQL di Supabase, dipegang **SQL langsung tanpa ORM**. Seluruh
definisi ada di `supabase/`:

| Berkas | Isi |
| --- | --- |
| `supabase/migrations/20261107120000_init.sql` | 46 tabel, 23 tipe enum, 78 foreign key, trigger `updated_at` |
| `supabase/migrations/20261107130000_kunci_akses_public.sql` | RLS menyala di semua tabel + cabut hak `anon`/`authenticated` |
| `supabase/migrations/20261107150000_naikkan_database_lama.sql` | Default UUID/waktu + trigger untuk database lama, tanpa menghapus data |
| `supabase/seed.sql` | 8 akun demo, 14 fasilitas, 6 properti contoh lengkap |

Jalankan dengan `npm run db:migrate` / `db:seed` / `db:setup` (membaca
`DATABASE_URL`) atau `npm run db:push` ke Supabase yang ter-link.
Perintah dan dua pilihan database (Supabase vs cluster lokal) ada di
[03-panduan-lokal.md](03-panduan-lokal.md).

## Aturan yang dijaga database sendiri

Tiga hal yang dulu dikerjakan aplikasi, sekarang diurus database:

- **`id`** punya `DEFAULT gen_random_uuid()` — dibuat database, bukan kode.
- **`created_at` / `updated_at`** punya default `now()` dan trigger
  `set_updated_at()`, tidak bisa terlupa di `UPDATE`.
- **Keunikan email** dijaga indeks unik, bukan pemeriksaan terpisah —
  dua pendaftaran bersamaan tidak bisa sama-sama lolos; fungsi
  menerjemahkan pelanggaran `23505` menjadi 409 "Email sudah terdaftar".

Kelompok tabel: pengguna dan profil (`users`, `owner_profiles`,
`tenant_profiles`, `password_reset_tokens`, `refresh_sessions`,
`user_preferences`, `favorites`); properti (`properties`, `rooms`,
`property_images`, `room_images`, `facilities`, `property_facilities`,
`room_facilities`, `property_rules`, `cost_components`); transaksi
(`bookings`, `contracts`, `invoices`, `payments`, tabel riwayat status);
operasional (`maintenance_requests`, `room_condition_reports`, `visits`,
`expenses`); admin (`reports`, `audit_logs`, `notifications`,
`content_articles`).

Sebagian besar tabel sudah dipakai endpoint. Yang belum tersambung masih
tabel pendukung internal, misalnya `content_articles`, `reports`, dan
`audit_logs`.

## Cara API menyambung ke database

`supabase/functions/api/_shared/db.ts` menyambung ke `SUPABASE_DB_URL`
yang disuntikkan platform:

- **Parameter query, bukan rangkaian teks.** Semua nilai filter dikirim
  sebagai `$1, $2, …` — aman dari injeksi termasuk filter yang jumlahnya
  berubah-ubah.
- **`prepare: false` wajib.** Pooler Supabase mode transaction tidak
  mendukung prepared statement; tanpa itu query bisa menggantung.
- **Kolom selalu eksplisit.** Tidak ada `SELECT *`, sehingga kolom sensitif
  tidak ikut terkirim hanya karena kolom baru ditambahkan. (Untuk peta:
  koordinat daftar properti ditambah sebagai kolom eksplisit dengan cara
  yang sama — lihat Fase 1 di [roadmap-fase.md](roadmap-fase.md).)

## Skema `public` tertutup (RLS)

RLS menyala di seluruh tabel dan hak akses `anon`/`authenticated` dicabut.
Alasannya: Supabase mengekspos skema `public` sebagai REST API yang bisa
dipanggil siapa pun pemegang kunci publik, dan pada tabel buatan SQL
migration RLS **tidak** menyala otomatis — tanpa langkah ini `password_hash`
bisa terbaca dari browser. API tidak terpengaruh karena menyambung sebagai
pemilik tabel (pemilik melewati RLS).

## Akun demo (seed)

Password semua akun: `KosDemo123!` (data fiktif, hanya untuk demo).

| Email | Peran |
| --- | --- |
| `admin@kosplatform.test` | ADMIN |
| `owner1@kosplatform.test` · `owner2@kosplatform.test` | OWNER |
| `tenant1@kosplatform.test` … `tenant5@kosplatform.test` | TENANT |

Alamat emailnya sengaja tidak ikut berganti saat merek berubah: akun itu
sudah ada di database; mengganti tulisan di dokumentasi saja membuat
pembaca mencoba alamat yang tidak pernah ada.

Seed juga mengisi 6 properti contoh (Kos Melati Putri, Kos Anggrek Campur,
Kos Cendana Putra, Kos Bougenville Putri, Kos Flamboyan Campur, Kos Kenanga
Putri) di Bandung, Depok, Jakarta Selatan, Malang, Sleman, Surabaya —
lengkap dengan kamar, foto, fasilitas, aturan, dan komponen biaya. Yang
terverifikasi-tayang di pencarian publik saat ini 5 properti.
