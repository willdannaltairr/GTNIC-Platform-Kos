# Workflow Git

## Letak repo

Root git adalah folder `GTNIC-Platform-Kos`; aplikasi hidup di subfolder
`kos-platform/`. Jalankan perintah git dari root repo (atau dengan path
eksplisit) — jangan buat repo baru di dalam `kos-platform`.

## Branch

- `main` — garis utama; `develop` juga ada di remote.
- Fitur dikerjakan di branch bertipe `feature/<nama>` dari branch induknya
  (contoh riwayat: `feature/dwi-bahasa`, `feature/alur-tamu`), diperbaiki
  dengan `fix(...)`. Selama masa lomba, branch dikirim (push) oleh
  pengguna; agen berhenti di commit lokal dan memberi tahu status
  ahead/behind.
- Satu branch untuk satu rangkaian perubahan yang kohesif. Fitur peta
  direncanakan di branch baru `feature/peta-kos` dari `feature/alur-tamu`.

## Commit

- Satu perubahan logis per commit; perubahan kecil (±100 baris) ideal,
  ±300 baris masih masuk akal, di atas itu pertimbangkan pecah.
- Refaktor dipisah dari fitur — jangan dicampur dalam satu commit.
- Pesan dalam bahasa Indonesia, imperatif, format konvensional yang sudah
  dipakai repo. Baris pertama menjelaskan *apa* yang berubah; badan pesan
  menjelaskan *kenapa* dan keputusan di baliknya. Contoh dari riwayat:

```text
fix(web): perbaiki gambar storage, sinkron filter URL, dan tanggal lokal

Tambahkan images.remotePatterns untuk foto Supabase Storage ...
Beri key pada KosFilters dari nilai awalnya ...
Baru: helper tanggal lokal (besokLokal, ...) menggantikan perhitungan UTC ...
```

```text
feat(web): pencarian kos terbuka untuk tamu
fix(web): tuntaskan temuan review alur tamu
feat(web): halaman publik dan alat dwi-bahasa
```

- Jangan commit: `.env` asli (sudah di-gitignore), `node_modules`,
  hasil build, atau rahasia apa pun. Lockfile selalu ikut commit bila
  dependency berubah — jangan diedit manual.
- Dependency baru adalah keputusan: pertimbangkan ukuran, pemeliharaan,
  kerentanan (`npm audit`), dan lisensi. Upgrade dependency dilakukan
  satu per satu (atau grup terkait kecil), bukan sapuan massal.

## Gerbang verifikasi sebelum commit/push

Repo **belum punya test otomatis**, jadi gerbangnya adalah:

```bash
cd kos-platform/frontend && npx tsc --noEmit   # bersih
npm run build                                    # dari kos-platform/; sukses
```

Ditambah smoke test manual di browser untuk jalur yang diubah —
termasuk konteks tamu terpisah bila menyentuh login/alur tamu, dan
cek Back/Forward bila menyentuh filter/URL. Untuk perubahan Edge
Function: `npm run check:api` sebelum `npm run functions:deploy`.

## Deploy

- Frontend: Vercel dari branch yang ditentukan dashboard; pastikan Root
  Directory benar (lihat [04-deployment.md](04-deployment.md)).
- API: `npm run functions:deploy` ke proyek Supabase yang ter-link.
  Perubahan kode fungsi yang belum ter-deploy berarti produksi masih
  menjalankan versi lama — deploy adalah langkah eksplisit, jangan
  dianggap otomatis dari push.
- Setelah deploy: smoke test `/api/v1/health` lewat domain situs
  sendiri, bukan hanya alamat fungsi langsung.

## Dokumentasi ikut berubah

Perubahan perilaku pengguna, API publik, atau keputusan arsitektur wajib
memperbarui `docs/` pada commit yang sama (atau commit pendamping yang
eksplisit):

- Perilaku fitur → [09-fitur-utama.md](09-fitur-utama.md) /
  [07-frontend.md](07-frontend.md)
- Endpoint/kontrak → [06-api.md](06-api.md)
- Keputusan mahal dibatalkan → ADR baru di [adr/](adr/), yang lama
  ditandai superseded (jangan dihapus/diubah isinya semaunya)
- Status/rencana lomba → [roadmap-fase.md](roadmap-fase.md)
