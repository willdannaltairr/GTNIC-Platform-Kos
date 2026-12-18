# Dokumentasi HuniKos

Indeks dokumentasi proyek. `README.md` di root repo tetap jadi pintu masuk
singkat (masalah yang dijawab, status fitur, perintah utama); folder ini
memisahkan detail per bidang supaya mudah dicari dan mudah diperbarui.

## Isi

| Berkas | Isi |
| --- | --- |
| [01-overview.md](01-overview.md) | Produk, pengguna, prinsip, status fitur |
| [02-arsitektur.md](02-arsitektur.md) | Monorepo, frontend, Edge Function, database, alur request |
| [03-panduan-lokal.md](03-panduan-lokal.md) | Prasyarat dan menjalankan proyek di mesin lokal |
| [04-deployment.md](04-deployment.md) | Vercel, rewrite `/api/v1`, env produksi, hasil audit Fase 0 |
| [05-database.md](05-database.md) | Skema SQL, migration, seed, RLS, akun demo |
| [06-api.md](06-api.md) | Endpoint, parameter pencarian, bentuk error |
| [07-frontend.md](07-frontend.md) | Struktur routing, alur tamu, dwi-bahasa, komponen kunci |
| [08-keamanan.md](08-keamanan.md) | Sesi cookie, CORS, flag pengembangan, pembayaran & email |
| [09-fitur-utama.md](09-fitur-utama.md) | Pencarian, detail & TrueCost, alat, panel pemilik, admin |
| [10-workflow-git.md](10-workflow-git.md) | Branch, commit, verifikasi sebelum push/deploy |
| [roadmap-fase.md](roadmap-fase.md) | Rencana fase lomba, kriteria selesai, keputusan yang menunggu |

## Catatan keputusan (ADR)

Keputusan arsitektur yang mahal untuk dibatalkan dicatat terpisah di
[`adr/`](adr/) — bukan diselipkan di tengah teks teknis. ADR lama tidak
dihapus; bila keputusan berubah, ADR baru menandai yang lama sebagai superseded.

- [ADR-0001](adr/0001-edge-function-tunggal.md) — Satu Edge Function untuk seluruh API
- [ADR-0002](adr/0002-cookie-sesi-httponly.md) — Sesi hanya lewat cookie HttpOnly
- [ADR-0003](adr/0003-i18n-custom.md) — Dwi-bahasa custom tanpa library i18n
- [ADR-0004](adr/0004-alur-tamu-terbuka.md) — Pencarian terbuka untuk tamu, login di titik aksi
- [ADR-0005](adr/0005-rute-jalan-osrm.md) — Rute jalan lewat proxy OSRM dengan fallback garis lurus

## Cara membaca

- Baru bergabung: baca [01-overview.md](01-overview.md) lalu [03-panduan-lokal.md](03-panduan-lokal.md).
- Mau menjalankan/mengubah kode: [02-arsitektur.md](02-arsitektur.md), [07-frontend.md](07-frontend.md), [06-api.md](06-api.md).
- Mau deploy atau memeriksa produksi: [04-deployment.md](04-deployment.md) dan [08-keamanan.md](08-keamanan.md).
- Status lomba dan sisa pekerjaan: [roadmap-fase.md](roadmap-fase.md).
