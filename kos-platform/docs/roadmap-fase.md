# Roadmap Fase — HuniKos

Dokumen kerja lomba "Young Innovators, Global Explorers" (sebelumnya
`CATATAN-FASE.md` di root, dipindah ke `docs/`). Satu tempat untuk merekat
urutan fase, kriteria selesai, hasil audit, dan keputusan yang masih
menunggu. Dokumentasi produknya ada di berkas lain dalam folder ini dan
di `README.md` root.

- Dibuat: 10 Desember 2026
- Acuan kode: branch `feature/alur-tamu` @ `7038df2` (sudah ter-push)
- Sub-tema: **Technology** utama; Language dan Leadership pendukung saja
- Inti produk: biaya total kos yang bisa diperiksa (TrueCost), bukan harga sewa

## Keputusan yang sudah diambil (jangan diubah diam-diam)

1. **Dwi-bahasa custom**, tanpa package baru: kamus bertipe per domain
   (`lib/i18n.ts`, `lib/i18n-landing.ts`, `lib/i18n-auth.ts`, `lib/i18n-public.ts`,
   `lib/i18n-panel.ts`), cookie `hunikos_locale`, format `Intl`. Default: Indonesia.
2. **Alur tamu terbuka**: `/kos`, detail, alat, "Saya", dan beranda aplikasi
   boleh dibuka tanpa login (beranda sejak ADR-0006). Login hanya menjaga
   subtree akun (panel, admin). Aksi yang butuh akun meminta masuk di titik
   aksi dengan parameter `lanjut` yang sudah disanitasi.
3. **Teks yang disimpan server selalu kanonis (Indonesia)**: checklist kunjungan,
   deskripsi baris tagihan, catatan suspend/restore admin. Lokalisasi hanya untuk tampil.
4. **Batch perbaikan audit terakhir** (`7038df2`): gambar storage, key filter URL,
   tanggal lokal, locale ringkas, replacer `fill()`, lazy viewer 3D, komentar umur token.
   Dua polish ditunda dengan sadar: fallback `loading` lazy viewer, mempersempit
   hostname gambar ke proyek ini saja.
5. **Exports yang tampaknya mati dibiarkan dulu** atas instruksi user:
   `LANDING_NAV`, `LANDING_FOOTER_COLUMNS`, `FOOTER_LINKS`, `HERO_STATS`,
   `SEARCH_FEATURES`, `PROPERTY_TYPE_LABEL`, `BATHROOM_LABEL`, `ROOM_STATUS_LABEL`,
   `COST_CONFIDENCE_LABEL`, dan field `label` pada `LANDING_CTA`.

## Peta fase

| Fase | Isi | Status |
| --- | --- | --- |
| 0 | Audit deployment | **Audit + upgrade selesai 10 Des 2026** — `npm audit` 0 kerentanan; sisa: deploy 16.5.1, smoke pasca-deploy, item env (ditunggu) |
| 1 | Peta kos interaktif (Technology utama) | **Selesai lokal 18 Des 2026** — peta `/kos` (commit `5f120c3`), peta kampus + rute jalan (commit menyusul); menunggu push & deploy Edge Function |
| 2 | Visual TrueCost di detail & simulator | **Selesai lokal 18 Des 2026** – komit `3bd9ce1`; menunggu push |
| 3 | Konfirmasi ketersediaan komunitas (Leadership pendukung) | **Selesai lokal 18 Des 2026** – menunggu push, migration, & deploy Edge Function |
| 4 | Hardening & QA | Belum mulai (jalan sebelum feature-freeze) |
| 5 | Proposal & presentasi | Paralel; butuh Bab 5 + rubrik penilaian |
| 6 | Submission & penjagaan online | Hari terakhir; submit lebih awal |

---

## Fase 0 — Audit deployment (selesai diaudit 10 Des 2026)

Tujuan: pastikan situs yang wajib online dari Final Submission sampai pengumuman
pemenang itu benar-benar sehat sebelum fitur baru ditambahkan.

### Hasil pemeriksaan

| # | Pemeriksaan | Hasil | Bukti |
| --- | --- | --- | --- |
| F0-1 | Edge Function hidup di publik | ✅ 200, jawaban sehat | `GET https://ftunxbdpiokslgrzcmvd.supabase.co/functions/v1/api/api/v1/health` → `{"success":true,"message":"API kos-platform siap",...}` |
| F0-2 | Daftar properti publik dari API langsung | ✅ 200; hanya kos `VERIFIED`+`PUBLISHED` (total 5 dari 6 data demo). Respons belum memuat `latitude`/`longitude` — ini gap yang dikerjakan Fase 1 | `GET /api/v1/properties?limit=2` |
| F0-3 | CORS deny-by-default | ✅ Origin terdaftar (`http://localhost:3000`) mendapat `Allow-Origin` + `Allow-Credentials`; origin asing **tidak** diberi header apa pun | Uji `OPTIONS` langsung ke fungsi, 10 Des 2026 |
| F0-4 | `FRONTEND_URL` (secret fungsi) | ⚠️ Tidak bisa dibaca dari repo; perilaku live konsisten dengan "belum diisi" (default hanya localhost) **atau** berisi localhost. Origin produksi belum terverifikasi masuk daftar — **terkonfirmasi 10 Des 2026:** `OPTIONS` dengan `Origin: https://huni-kos.vercel.app` ke fungsi langsung **dan** lewat domain produksi sama-sama tidak mendapat `Access-Control-Allow-Origin`, jadi origin produksi memang belum masuk daftar (alur browser utama tetap jalan karena same-origin) | `supabase/functions/api/_shared/http.ts:37-41` |
| F0-5 | Flag pengembangan default mati | ✅ di kode: keduanya hanya menyala bila secret persis `"true"`. ⚠️ **Live 10 Des 2026 berbeda:** `/payments/konfigurasi` (login owner demo) menjawab `simulasiTersedia=True` → `MODE_PENGEMBANGAN` produksi saat ini `"true"`, **harus dimatikan**; `TOKEN_PENGEMBANGAN` terkonfirmasi mati (respons lupa-sandi tanpa `devToken`) | `http.ts:78,89`, `routes.ts:1011`, `payments.service.ts:762` |
| F0-6 | Cookie sesi di https | ✅ `HttpOnly` + `SameSite=Lax` selalu; `Secure` menyala otomatis bila origin permintaan https | `_shared/cookies.ts:55-66` |
| F0-7 | Rewrite `/api/v1/*` same-origin | ✅ Ada dan memakai sumber alamat yang sama dengan panggilan server (`ALAMAT_FUNGSI`), satu sumber kebenaran | `frontend/next.config.ts:48-55`, `frontend/lib/api-alamat.ts:25-26` |
| F0-8 | Secret tidak ikut ter-commit | ✅ Hanya `.env.example` yang terlacak; `.env*` dan `.vercel/` di-gitignore | `git ls-files`, `.gitignore:11,25-26` |
| F0-9 | Hardening bawaan Next | ✅ `poweredByHeader: false`, `productionBrowserSourceMaps: false` | `frontend/next.config.ts:13-14` |
| F0-10 | Vercel config | ⚠️ `frontend/vercel.json` ada (`framework: nextjs`, build `npm run build`), tapi Root Directory di dashboard Vercel tidak terlihat dari repo (tidak ada folder `.vercel` lokal). Bila Root Directory bukan `frontend`, berkas ini diabaikan; bila `frontend`, `npm install` di folder itu berdiri sendiri di luar lockfile monorepo | `frontend/vercel.json` |
| F0-11 | `npm audit` | 🔴 **1 critical + 2 high, total 3 paket** (`next`, `postcss`, `sharp` — ketiganya lewat `next@16.2.3`). Audit menggabungkan ±30 advisory menjadi temuan per paket. Perbaikan tersedia: `next@16.5.1` (non-major, `isSemVerMajor: false`). **Sudah ditindaklanjuti 10 Des 2026:** `next@16.5.1` terpasang (pin persis), audit kembali **0 kerentanan**, `tsc` + build produksi + smoke lokal bersih; deploy produksi menunggu push | `npm audit --json`, 10 Des 2026 |
| F0-12 | Type-check | ✅ Bersih | `npx tsc --noEmit` di `frontend/` |
| F0-13 | Smoke test URL produksi (tamu + ponsel) | ✅ **Baseline tamu lulus 10 Des 2026** di `https://huni-kos.vercel.app/` (sebelum deploy 16.5.1): `/`, `/kos`, `/masuk`, `/api/v1/health` = 200; isi Bandung tampil; login demo + sesi (`/auth/me`) 200 lewat rewrite. ⏳ **Menunggu:** smoke ulang setelah deploy 16.5.1 + cek ponsel | Uji HTTP langsung 10 Des 2026 |

### Penilaian `npm audit` (F0-11) — mana yang relevan

- **Relevan langsung**: rangkaian advisory Image Optimization (termasuk RCE via
  SVG/AVIF) — aplikasi memakai `next/image` dengan `images.remotePatterns` untuk
  foto Supabase Storage, jadi permukaan ini benar-benar dipakai. DoS image
  optimization dan SSRF di optimizer juga menyentuh jalur yang sama.
- **Tidak relevan untuk app ini**: advisory `next/og`/`ImageResponse` (tidak ada
  pemakaian `next/og` sama sekali), middleware/proxy bypass (tidak ada berkas
  middleware), advisory khusus server Windows (target deploy adalah Vercel).
- **Kesimpulan**: tetap naikkan `next` ke 16.5.1 sebagai **satu perubahan
  terisolasi** (satu dependency per change), verifikasi dengan `tsc` + build
  produksi + smoke browser, commit terpisah. Jangan digabung dengan fitur peta.
  Ini **P0 penutup Fase 0 teknis** — rekomendasi kuat dikerjakan sebelum Fase 1.

### Item konfigurasi (bukan bug kode) — pemilik: yang memegang dashboard

| Item | Perilaku saat ini (terverifikasi di kode) | Yang perlu dilakukan manusia |
| --- | --- | --- |
| `FRONTEND_URL` | Kosong → hanya localhost yang lolos CORS lintas-origin. Panggilan browser utama tetap jalan karena same-origin lewat rewrite; yang kena dampak adalah tautan email (`mailer.ts:27` mengambil entri pertama) | Isi origin produksi (mis. `https://<domain-produksi>`) lewat `supabase secrets set` **sebelum** Resend diaktifkan |
| `MIDTRANS_SERVER_KEY` | Kosong → pembuatan tautan pembayaran gagal dengan pesan yang jelas, sisanya tetap berjalan. Presentasikan sebagai simulasi/demo, jangan diklaim pembayaran sungguhan | Isi kunci sandbox/produksi bila ingin pembayaran sungguhan; atur juga `MIDTRANS_IS_PRODUCTION` |
| `RESEND_API_KEY` | Kosong → tautan verifikasi/reset dicatat di log fungsi, tidak terkirim. Pengirim masih `noreply@HuniKos.test` (domain `.test` tidak akan pernah sampai ke internet) | Isi kunci Resend **dan** pakai domain pengirim terverifikasi bila email sungguhan diinginkan |
| `MODE_PENGEMBANGAN` / `TOKEN_PENGEMBANGAN` | Default mati; menyalakan yang kedua membocorkan token ambil-alih akun ke siapa pun yang menebak email | Pastikan keduanya **tidak** disetel `true` di secret produksi; verifikasi di dashboard Supabase |
| Vercel | Root Directory & env build (`API_FUNGSI_URL` bila proyek diganti) tidak terlihat dari repo | Catat URL produksi + pastikan Root Directory benar; bila env `API_FUNGSI_URL` kosong, nilai bawaan kode menunjuk proyek yang sama — itu justru yang diinginkan saat ini |

### Kriteria selesai Fase 0

- [x] Audit kode + konfigurasi + endpoint publik langsung (F0-1 s.d. F0-12)
- [x] Upgrade `next@16.5.1` terisolasi + build/smoke bersih (P0, selesai lokal 10 Des 2026 — deploy menunggu push)
- [ ] Smoke test URL produksi dari browser tamu dan ponsel (baseline tamu ✅ 10 Des 2026; sisa: pasca-deploy 16.5.1 + ponsel)
- [ ] Konfirmasi isi secret produksi oleh pemegang dashboard (F0-4, daftar konfigurasi)

---

## Fase 1 — Peta kos interaktif (Technology utama, 3–4 hari)

Branch usul: `feature/peta-kos` dari `feature/alur-tamu`.

**Langkah API (gap terkonfirmasi, kecil):**

- `supabase/functions/api/properties.service.ts`: tambah `p.latitude, p.longitude`
  secara eksplisit ke SELECT `fetchListRows` (baris ±413) — tetap tanpa `SELECT *`.
- Tambah `latitude`/`longitude` (`number | null`, selalu hadir) ke `ListRow` dan `toListItem`,
  mengikuti pola `distanceKm` yang sudah ada.
- `frontend/lib/api.ts`: tambah kedua field ke `PropertyListItem`.
- Tetap hanya `PUBLISHED` + `VERIFIED` (sudah dijaga query yang ada, F0-2 membuktikannya live).

**Frontend MVP:**

- Komponen peta klien di `/kos`, dimuat malas via `next/dynamic` (`ssr: false`) dan
  hanya saat mendekati viewport — mengikuti pola `house-viewer-lazy.tsx`.
- Library: **Leaflet langsung** (bukan `react-leaflet`) agar tidak menambah lapisan
  kompatibilitas React 19/Next 16. Tile OpenStreetMap + atribusi wajib.
- Marker hanya untuk kos di halaman hasil yang sedang tampil (konsisten dengan teks
  "Menampilkan X dari Y kos"). Klik marker → popup nama, harga, jarak, tautan detail.
- Kos tanpa koordinat: tidak diberi marker, tidak error.
- Bila pencarian membawa titik (kampus/lokasi pengunjung): peta berpusat di titik itu.
- Semua teks UI baru masuk `i18n-public` (ID/EN).
- API mati → seksi peta tampil keadaan kosong yang jujur; daftar kartu tetap jalan.

**Kriteria selesai:** tamu membuka `/kos?city=Bandung` → marker hanya kos terverifikasi
Bandung → klik membuka detail yang benar; sinkron dengan filter, Back/Forward, dan pergantian halaman.

**Lanjutan 18 Des 2026 — peta kampus + rute (selesai lokal):**

- Halaman `/kampus/[slug]` menampilkan peta Leaflet: titik kampus, lingkaran radius
  (2/5/10/20 km), marker kos terverifikasi, popup, dan pilihan kos tujuan.
- Titik asal rute bisa kampus atau GPS pengunjung. Rute jalan diambil lewat endpoint
  baru `GET /api/v1/places/route` (proxy OSRM profil mobil, validasi Zod, batas
  jarak lurus 100 km, timeout 8 detik, cache memori 200 entri/24 jam). Keputusan:
  [ADR-0005](adr/0005-rute-jalan-osrm.md).
- Kegagalan layanan rute tidak memutus halaman: peta menggambar garis lurus
  putus-putus berlabel jelas, panel menyebut bahwa itu bukan rute yang bisa diikuti.
- Teks ID/EN di `i18n-public.ts` (`kampus.peta`), komponen
  `components/kampus/peta-kampus.tsx` + lazy wrapper, `fetchRoute` di `lib/api.ts`.
- Verifikasi lokal 18 Des 2026: `deno check`, `tsc`, build 44 rute; smoke browser
  (mock API + OSRM asli) untuk rute kampus→kos, ganti kos, klik marker + popup,
  GPS berhasil/gagal, fallback rute mati, dwibahasa, ponsel tanpa overflow, kampus
  tanpa kos. **Belum diuji di produksi** karena Edge Function harus di-deploy ulang.

## Fase 2 — Visual TrueCost (2–3 hari)

- Breakdown visual di detail & simulator: sewa, deposit, biaya tetap, variabel,
  total minimum vs estimasi, proyeksi 3/6/12 bulan.
- `unknowns` ditampilkan menonjol sebagai "pertanyaan wajib saat survei".
- Harga selalu penuh dalam rupiah; rumus tetap dari server, ditampilkan apa adanya
  (`cost-summary.ts` tidak diubah perilakunya).

**Kriteria selesai:** pengguna awam bisa menjawab "total masuk berapa, bulanan berapa,
mana yang masih perkiraan" hanya dari halaman detail, dalam ID dan EN.

**Status 18 Des 2026:** selesai lokal (`3bd9ce1`). Komponen bersama
`components/kos/rincian-biaya.tsx` dipakai halaman detail dan simulator; `cost-summary.ts`
tidak diubah; `unknowns` tampil menonjol sebagai "Pertanyaan wajib saat survei" di ID/EN.
Verifikasi: `tsc`, build 45 halaman, smoke browser detail + simulator.

## Fase 3 – Konfirmasi ketersediaan komunitas (opsional, 2 hari)

MVP satu fitur Leadership: pengguna masuk mengonfirmasi "masih tersedia / sudah penuh"
per properti, satu per periode, bertanda waktu, bisa dimoderasi admin – melengkapi
label *stale* yang sudah ada (`isAvailabilityStale` pada respons daftar).

**Status 18 Des 2026:** selesai lokal. Tabel `availability_confirmations` (unik per
pengguna per properti per bulan Jakarta), endpoint publik baca/tulis + moderasi admin,
kartu konfirmasi di halaman detail, halaman `/admin/konfirmasi-ketersediaan`, kamus
ID/EN. Verifikasi: `deno check`, `tsc`, build, migration idempoten + uji service pada
PostgreSQL lokal, smoke browser tamu/pengguna/admin dengan mock API. Belum di produksi
sampai migration dijalankan dan Edge Function di-deploy ulang.

## Fase 4 — Hardening & QA (2 hari, sebelum feature-freeze)

- Matriks QA per persona (tamu, penyewa, pemilik, admin), Android/desktop, keyboard.
- Keadaan API mati, performa landing + peta, gambar storage di produksi (F0-11 sudah beres).
- Rekaman video demo cadangan (antisipasi jaringan venue).

**Kriteria selesai:** tidak ada layar putih di jalur mana pun; semua jalur utama lulus
di ponsel kelas menengah; video demo cadangan siap.

## Fase 5 — Proposal & presentasi (paralel, 2–3 hari)

Cerita tetap: Technology (peta + TrueCost + keamanan), Language pendukung
(dwi-bahasa + istilah kos), Leadership pendukung (komunitas menjaga kebenaran data).

**Menunggu dari user:** teks Bab 5 (ketentuan teknis) dan rubrik penilaian — belum pernah diberikan.

## Fase 6 — Submission & penjagaan online (hari terakhir, submit lebih awal)

- Feature-freeze, smoke test produksi dari jaringan luar (bukan jaringan dev).
- PIC bergiliran memeriksa situs + `/api/v1/health` sejak submission sampai pengumuman pemenang.
- Syarat lomba: situs ter-deploy dan bisa diakses publik selama rentang itu; karya asli,
  belum pernah diterbitkan/diikutsertakan ke lomba lain; satu tim satu karya.

---

## Keputusan yang menunggu jawaban user

1. ~~Upgrade `next@16.5.1` sebagai P0 penutup Fase 0~~ — **selesai 10 Des 2026** (tinggal push/deploy).
2. ~~Scope peta MVP: `/kos` saja, atau halaman kampus wajib ikut?~~ — **dijawab 18 Des 2026:** lanjut peta kampus + rute; peta `/kos` tetap seperti semula.
3. Fase 3 (konfirmasi komunitas): tetap, atau dipotong?
4. Tanggal deadline persis?
5. Bab 5 + rubrik penilaian?
6. URL produksi sekarang di mana, dan siapa yang memegang env/secrets (Vercel + Supabase)?

## Log progress

| Tanggal | Isi |
| --- | --- |
| 10 Des 2026 | Catatan fase dibuat. Audit Fase 0 selesai: endpoint publik sehat (health + daftar terverifikasi), CORS deny-by-default benar, flag dev default mati, cookie https benar, rewrite same-origin benar, tidak ada secret ter-commit, `tsc` bersih. Temuan utama: `npm audit` 1 critical + 2 high lewat `next@16.2.3` → rekomendasi upgrade terisolasi ke 16.5.1. Smoke URL produksi belum bisa (URL belum diberikan). |
| 10 Des 2026 | URL produksi diberikan user: `https://huni-kos.vercel.app/`. Baseline tamu lulus (200 untuk `/`, `/kos`, `/masuk`, health, login demo; CORS origin produksi terkonfirmasi belum masuk `FRONTEND_URL` — item env ditunggu sesuai instruksi user). Upgrade `next@16.5.1` terpasang terisolasi: audit 0 kerentanan, `tsc` bersih, build produksi sukses (44 rute), smoke lokal `next start` 200. Deploy menunggu push. |
| 10 Des 2026 | Probe konfigurasi live produksi: `backend/.env` lokal ada dan terisi (tooling DB; `FRONTEND_URL` lokal memuat localhost tanpa origin produksi — berkas lokal tidak memengaruhi fungsi ter-deploy, yang dibaca adalah secret Supabase). CORS origin produksi tetap ditolak; Midtrans `ready=False` mode sandbox; **`MODE_PENGEMBANGAN` aktif di produksi (`simulasiTersedia=True`) — harus dimatikan**; `TOKEN_PENGEMBANGAN` mati. |
| 18 Des 2026 | Peta interaktif `/kos` (commit `5f120c3`) dan peta kampus + rute jalan selesai lokal di `feature/peta-kos`: proxy OSRM `GET /places/route`, peta kampus dengan titik kampus/radius/marker, asal kampus atau GPS, fallback garis lurus berlabel. `deno check`, `tsc`, build 44 rute, smoke browser ID/EN desktop/ponsel lulus. **Sisa:** push branch, deploy ulang Edge Function (koordinat + endpoint rute), smoke produksi. |
