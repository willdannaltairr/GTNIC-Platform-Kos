# ADR-0001: Satu Edge Function untuk seluruh API

## Status
Accepted

## Date
2026-12-10

## Context
Seluruh API (auth, properti, booking, pembayaran, panel, admin, places)
harus dilayani dari proyek Supabase yang sama dengan database-nya, tanpa
menjalankan server terpisah dari mesin pengembangan, dan tetap bisa
dipanggil peramban secara sesama asal supaya cookie sesi ikut terkirim
(lihat ADR-0002).

## Decision
Satu Supabase Edge Function bernama `api` melayani seluruh endpoint
`/api/v1`. Pendaftaran rute terpusat di `supabase/functions/api/routes.ts`;
logika per modul mengikuti pola `<modul>.service.ts` +
`<modul>.validator.ts` (Zod di batas masuk), dengan utilitas bersama di
`_shared/`. `index.ts` menormalkan tiga bentuk jalur yang masuk
(langsung, via rewrite produksi, dan tanpa awalan) menjadi satu bentuk
internal, dan menjawab `/health`.

## Alternatives Considered

### Satu fungsi per modul
- Ditolak: setiap fungsi memuat modul dan membuka kumpulan koneksi
  sendiri; daftar alamat tersebar ke banyak tempat; normalisasi jalur
  dan amplop respons harus dirawat berkali-kali.

### Server terpisah (mis. Express di VM/container)
- Ditolak: menambah permukaan operasi (hosting, Docker) untuk tim kecil;
  panggilan langsung lintas-origin dari peramban justru mematahkan cookie
  `SameSite=Lax` kecuali proxy ditambah — kerja yang sama dengan rewrite
  yang sudah ada, tanpa keuntungan.

## Consequences
- Satu tempat untuk membaca seluruh permukaan API (`routes.ts`).
- Satu kali pemuatan modul dan satu kumpulan koneksi per isolat.
- Harga yang dibayar: berkas `routes.ts` dan layanan besar menjadi titik
  koordinasi; menambah modul berarti menyentuh registry pusat.
- Deploy adalah satu perintah (`npm run functions:deploy`); perubahan
  kode yang belum di-deploy tidak hidup di produksi.
- `verify_jwt` platform harus mati untuk fungsi ini (fungsi memeriksa
  cookie HttpOnly sendiri; endpoint login harus terbuka).
