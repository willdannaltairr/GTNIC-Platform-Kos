# Deployment

Situs lomba wajib ter-deploy dan bisa diakses publik dari Final Submission
sampai pengumuman pemenang. Dokumen ini mencatat cara deploy yang berlaku
dan hasil audit Fase 0 (10 Desember 2026) — rincian per item audit ada di
[roadmap-fase.md](roadmap-fase.md).

## Frontend di Vercel

- URL produksi saat ini: `https://huni-kos.vercel.app/`
- `frontend/vercel.json` menetapkan `"framework": "nextjs"`,
  `installCommand: "npm install"`, `buildCommand: "npm run build"`.
- **Wajib diverifikasi di dashboard Vercel:** Root Directory proyek.
  Berkas `vercel.json` hanya dibaca bila Root Directory menunjuk folder
  `frontend`. Bila Root Directory folder monorepo, berkas itu diabaikan —
  dan `npm install` di dalam `frontend` berdiri sendiri di luar lockfile
  workspace di root `kos-platform`, sehingga versi bisa meleset dari yang
  teruji lokal. Pastikan keduanya diselaraskan sebelum submission.
- Build membaca `API_FUNGSI_URL` (opsional). Bila kosong, kode memakai
  nilai bawaan `frontend/lib/api-alamat.ts` — proyek Supabase yang sama
  dengan yang selama ini dipakai. Isi env ini hanya bila sengaja berpindah
  proyek; `next.config.ts` membaca konstanta yang sama untuk rewrite,
  jadi keduanya tidak bisa menunjuk proyek berbeda.

## Rewrite `/api/v1` (syarat sesi first-party)

`frontend/next.config.ts` meneruskan `/api/v1/:jalur*` ke
`${ALAMAT_FUNGSI}/api/v1/:jalur*` dengan awalan dipertahankan persis.
Ini yang membuat cookie `SameSite=Lax` ikut terkirim dari peramban.
Jangan mengganti panggilan browser menjadi alamat fungsi langsung —
login akan tampak berhasil tetapi sesi tidak pernah terbaca
(lihat [02-arsitektur.md](02-arsitektur.md)).

## Edge Function di Supabase

```bash
npm run functions:deploy   # deploy fungsi `api` ke proyek yang ter-link
npm run check:api          # type-check dulu sebelum deploy
```

`supabase/config.toml` menetapkan `verify_jwt = false` untuk fungsi ini:
fungsi memeriksa sesinya sendiri lewat cookie HttpOnly, dan endpoint login
harus terbuka. Menyalakan JWT bawaan platform akan menolak semua panggilan
web dengan 401 sebelum sampai ke pengecekan cookie.

## Environment production

Dua tempat yang berbeda — jangan tertukar (referensi lengkap:
`.env.example` di root):

| Variable | Tempat | Perilaku bila kosong |
| --- | --- | --- |
| `DATABASE_URL`, `DB_SSL` | `backend/.env` lokal | Hanya untuk perkakas database lokal |
| `API_FUNGSI_URL` | env build Vercel | Bawaan kode dipakai (proyek yang sama) |
| `FRONTEND_URL` | secret fungsi | Hanya localhost yang lolos CORS; tautan email mengarah ke localhost |
| `MIDTRANS_SERVER_KEY` | secret fungsi | Tautan pembayaran tidak dibuat; pesan errornya jelas |
| `MIDTRANS_IS_PRODUCTION` | secret fungsi | Selain `"true"` berarti sandbox |
| `RESEND_API_KEY` | secret fungsi | Tautan verifikasi/reset dicatat di log, tidak terkirim |
| `STORAGE_BUCKET` | secret fungsi | Default `room-photos` |
| `MODE_PENGEMBANGAN` | secret fungsi | Mati (buka route simulasi pembayaran bila `"true"`) |
| `TOKEN_PENGEMBANGAN` | secret fungsi | **Mati — jangan pernah dinyalakan di produksi** (membocorkan token ambil-alih akun) |

Variabel berawalan `SUPABASE_` disuntikkan platform sendiri dan tidak perlu diisi.

### Checklist konfigurasi manusia (pemegang dashboard)

- [ ] `FRONTEND_URL` berisi origin produksi situs (sebelum Resend aktif —
  tautan email dibangun dari entri pertamanya). Terkonfirmasi 10 Des 2026:
origin produksi belum masuk daftar (uji `OPTIONS` tanpa header
`Allow-Origin`); item ini **ditunggu** sesuai instruksi tim.
- [ ] `MODE_PENGEMBANGAN` dan `TOKEN_PENGEMBANGAN` **tidak** disetel `"true"` — live 10 Des 2026: `MODE_PENGEMBANGAN` **masih `"true"` di produksi** (`simulasiTersedia=True` dari `/payments/konfigurasi`), `TOKEN_PENGEMBANGAN` terkonfirmasi mati. Matikan MODE terlebih dahulu.
- [ ] Keputusan sadar soal `MIDTRANS_SERVER_KEY`/`RESEND_API_KEY` kosong:
  fitur terkait tetap berlabel simulasi/demo di presentasi.
- [ ] Root Directory Vercel terkonfirmasi.

## Hasil audit Fase 0 (10 Des 2026) — ringkas

| Pemeriksaan | Hasil |
| --- | --- |
| `GET /api/v1/health` publik | ✅ 200 `API kos-platform siap` |
| Daftar properti publik | ✅ 200, hanya `VERIFIED`+`PUBLISHED` |
| CORS | ✅ Origin terdaftar dapat kredensial; origin asing tanpa header |
| Flag pengembangan | ✅ Default mati, hanya persis `"true"` yang menyalakan |
| Cookie sesi | ✅ `HttpOnly`; `Secure` otomatis pada origin https |
| Secret ter-commit | ✅ Tidak ada (hanya `.env.example` terlacak) |
| `tsc --noEmit` | ✅ Bersih |
| `npm audit` | ✅ **0 kerentanan** setelah upgrade ke `next@16.5.1` (10 Des 2026); sebelumnya 1 critical + 2 high lewat `next@16.2.3` — lihat di bawah |
| Smoke URL produksi (tamu/ponsel) | ✅ Baseline tamu lulus 10 Des 2026 di `https://huni-kos.vercel.app/` (`/`, `/kos`, `/masuk`, health, login demo = 200; sebelum deploy 16.5.1); ⏳ smoke ulang pasca-deploy + ponsel menunggu |

### Tindak lanjut audit: naikkan Next

`npm audit` melaporkan ±30 advisory yang teragregasi menjadi 3 paket
(`next`, `postcss`, `sharp` — semuanya lewat `next`), dengan perbaikan
tersedia `next@16.5.1` (non-major). Penilaian relevansi:

- **Relevan:** advisory Image Optimization (termasuk RCE pada SVG/AVIF) —
  aplikasi memakai `next/image` dengan `images.remotePatterns` untuk foto
  Supabase Storage; DoS dan SSRF pada optimizer menyentuh jalur yang sama.
- **Tidak relevan di sini:** advisory `next/og`/`ImageResponse` (tidak ada
  pemakaian `next/og`), bypass middleware/proxy (tidak ada berkas
  middleware), RCE khusus server Windows (target deploy Vercel).

Keputusan yang dicatat di roadmap: naikkan `next` sebagai **satu perubahan
terisolasi** (satu dependency per change), verifikasi `tsc` + build produksi
+ smoke browser, commit terpisah — sebelum fitur baru. Status: **selesai 10 Des 2026** —
`next@16.5.1` terpasang (pin persis seperti sebelumnya), `npm audit` =
**0 kerentanan**, `tsc` bersih, build produksi sukses (44 rute), smoke
lokal `next start` (health via rewrite, `/kos`, `/masuk`) 200. Deploy
produksi menunggu push; setelah ter-deploy, ulangi smoke di
`https://huni-kos.vercel.app` untuk menutup item ini (detail di
[roadmap-fase.md](roadmap-fase.md)).

## Pemeriksaan kesiapan submission

- [ ] URL produksi menjawab `/`, `/kos`, detail kos, dan `/masuk` dari
  browser tamu tanpa login (termasuk ponsel).
- [ ] `GET <produksi>/api/v1/health` menjawab 200 lewat rewrite situs sendiri.
- [ ] Login akun demo berhasil dan sesi bertahan setelah refresh.
- [ ] Foto dari Supabase Storage tampil (bukti `remotePatterns` aktif).
- [ ] Situs dipantau berkala dari submission sampai pengumuman pemenang
  (jadwal PIC di [roadmap-fase.md](roadmap-fase.md) Fase 6).
