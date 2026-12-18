# ADR-0006: Beranda aplikasi terbuka untuk tamu

## Status
Accepted

## Date
2026-12-18

## Context
ADR-0004 membuka pencarian, detail, alat, dan "Saya" untuk tamu, tetapi
beranda aplikasi (`/beranda`) masih dijaga gerbang sesi. Padahal isi beranda
adalah rekomendasi kos terdekat berdasarkan lokasi, daftar kampus/wilayah,
dan pencarian — semuanya data publik. Tamu yang ingin melihat kos di sekitar
tempat tinggalnya justru dipantulkan ke halaman masuk saat membuka Beranda.

## Decision
Hapus `PenjagaSesi` dari `/beranda` sehingga beranda aplikasi terbuka untuk
tamu. Panel (`(panel)`), subtree admin, dan aksi yang menyimpan data tetap
meminta login.

Logo dan tombol tutup di halaman autentikasi tidak lagi selalu menuju landing
page; keduanya kembali ke halaman terakhir yang dibuka lewat riwayat peramban,
dengan `/beranda` sebagai cadangan bila halaman auth dibuka langsung tanpa
riwayat.

## Consequences
- Tamu bisa membuka `/beranda` dan memakai pencarian lokasi tanpa akun.
- Gerbang sesi yang tersisa hanya di `(panel)` dan `(site)/admin`.
- Komentar dan dokumentasi alur tamu (ADR-0004, `02-arsitektur.md`,
  `07-frontend.md`, `08-keamanan.md`, `09-fitur-utama.md`) diperbarui.
