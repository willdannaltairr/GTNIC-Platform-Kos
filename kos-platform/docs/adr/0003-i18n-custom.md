# ADR-0003: Dwi-bahasa custom tanpa library i18n

## Status
Accepted

## Date
2026-12-10

## Context
Antarmuka harus tersedia dalam bahasa Indonesia (default) dan Inggris —
untuk persona pengguna internasional yang baru tiba di Indonesia, dan
sebagai pendukung sub-tema Language pada lomba. Pilihan wadahnya harus
bekerja dengan render server (Next.js App Router) sekaligus komponen
klien, dan tidak boleh mengubah data yang sudah tersimpan di server:
teks seperti checklist kunjungan, deskripsi baris tagihan, dan catatan
moderasi admin adalah *data*, bukan tampilan.

## Decision
Implementasi custom tanpa menambah package: kamus bertipe per domain
(`lib/i18n.ts` inti, lalu `i18n-landing`, `i18n-auth`, `i18n-public`,
`i18n-panel`), locale dibaca dari cookie `hunikos_locale` di server
(`lib/i18n-server.ts`) dan diteruskan lewat React Context di klien.
Format angka/tanggal/uang memakai `Intl` bawaan, sadar-locale lewat
`lib/format.ts`. Aturan kanonis: nilai yang disimpan
server selalu memakai teks kamus Indonesia; lokalisasi hanya lapisan tampil.

## Alternatives Considered

### Library i18n (next-intl / react-i18next)
- Ditolak untuk saat ini: menambah dependency dan lapisan konfigurasi
  (routing locale, middleware, file pesan) untuk dua bahasa dengan
  kamus yang masih terkelola manual. Pola kamus bertipe memberi manfaat
  yang sama (pemeriksaan ketiadaan kunci saat compile) tanpa runtime baru.

### Satu kamus raksasa untuk semua halaman
- Ditolak: berkas kamus panel saja sudah sangat besar; satu berkas gabungan
  membuat konflik edit antar-domain dan menyulitkan pencarian kunci.
  Pemecahan per domain mengikuti batas grup rute yang memang sudah ada.

## Consequences
- Menambah string UI berarti menyentuh kamus domain yang tepat (publik →
  `i18n-public`, panel → `i18n-panel`); kunci yang hilang tertangkap
  compiler karena kamus bertipe.
- Pilihan bahasa adalah cookie first-party biasa — tidak mengubah URL,
  sehingga URL hasil pencarian tetap bisa dibagikan persis sama.
- **Beban yang harus dijaga:** teks tersimpan tidak boleh pernah memakai
  nilai terloalisasi. Pelanggaran aturan ini mengotori data produksi
  (pernah diperbaiki pada checklist kunjungan, deskripsi tagihan, dan
  catatan suspend/restore admin).
- Migrasi ke library i18n tetap terbuka bila jumlah bahasa/domain tumbuh;
  struktur kamus per domain membuat pemindahan itu mekanis.
