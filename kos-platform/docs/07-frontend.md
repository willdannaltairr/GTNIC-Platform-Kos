# Frontend

Next.js 16.5.1 App Router (Turbopack), React 19.2.4, TypeScript 5,
Tailwind CSS v4. Kode ada di `frontend/`; dependency ter-hoist ke root
monorepo oleh npm workspaces.

## Struktur routing

| Grup | Layout | Rute utama |
| --- | --- | --- |
| `(landing)` | `app/(landing)/layout.tsx` — chrome landing sendiri | `/` |
| `(site)` | `app/(site)/layout.tsx` — chrome situs umum | `/kos`, `/kos/[slug]`, `/kos/[slug]/rooms/[roomId]`, `/alat`, `/simulasi-biaya`, `/bandingkan`, `/kosmatch`, `/kampus/[slug]`, `/kawasan`, `/saya`, `/beranda`*, `/admin/*`* |
| `(auth)` | `app/(auth)/layout.tsx` | `/masuk`, `/daftar`, `/lupa-sandi`, `/reset-sandi`, `/verifikasi-email` |
| `(panel)` | `app/(panel)/layout.tsx` — gerbang sesi + peran | `/dashboard` (+`/kalender`, `/kamar`), `/properti` (+`baru`, `[id]`, kamar), `/booking`, `/kontrak`, `/tagihan`, `/kunjungan`, `/perbaikan`, `/kondisi-kamar`, `/pesan`, `/notifikasi`, `/ulasan`, `/pencarian-tersimpan`, `/keuangan`, `/verifikasi`, `/profil` |
| akar | `app/layout.tsx` | `not-found` + `error` dengan header/footer situs |

\* Di dalam `(site)`, hanya subtree `/admin` (layout sendiri di
`app/(site)/admin/layout.tsx`) yang dijaga login. Halaman publik lain —
termasuk `/beranda` sejak [ADR-0006](adr/0006-beranda-terbuka-untuk-tamu.md) —
terbuka untuk tamu; lihat [ADR-0004](adr/0004-alur-tamu-terbuka.md).

## Alur tamu (guest flow)

- Pencarian, detail, alat, "Saya", dan beranda aplikasi bisa dibuka tanpa
  login.
- Login hanya menjaga subtree akun: layout panel dan layout admin.
- Aksi yang butuh akun (simpan kos, ajukan sewa, hubungi pemilik) meminta
  masuk **di titik aksi**, membawa parameter `lanjut` yang sudah
  disanitasi ke path internal saja (`components/auth/login-form.tsx`) —
  tidak pernah ke origin luar.
- Beranda aplikasi (`components/beranda/beranda-app.tsx`) mengambil data
  kampus dan wilayah di klien, tanpa bergantung pada sesi.
- Logo dan tombol tutup di halaman auth kembali ke halaman sebelumnya lewat
  riwayat peramban, dengan `/beranda` sebagai cadangan
  (`components/auth/tombol-kembali-auth.tsx`).

## Dwi-bahasa (i18n custom)

Tanpa library i18n — keputusan dan alasannya di
[ADR-0003](adr/0003-i18n-custom.md). Ringkasannya:

- Locale dari cookie `hunikos_locale`; sisi server membacanya lewat
  `lib/i18n-server.ts`, sisi klien lewat React Context
  (`components/language/language-provider.tsx` + `language-toggle.tsx`).
  Default (cookie tidak ada): **Indonesia**.
- Kamus bertipe per domain: `lib/i18n.ts` (inti: tipe `Locale`, `fill()`,
  label bersama), `lib/i18n-landing.ts`, `lib/i18n-auth.ts`,
  `lib/i18n-public.ts`, `lib/i18n-panel.ts`. Format angka/tanggal/rupiah
  sadar-locale lewat helper di `lib/format.ts` (Intl bawaan).
- String **baru** untuk halaman publik/peta masuk ke `i18n-public.ts`;
  string panel ke `i18n-panel.ts`. Jangan menaruh teks UI langsung di JSX.
- **Aturan kanonis:** teks yang disimpan server (checklist kunjungan,
  deskripsi tagihan, catatan admin) selalu nilai kamus Indonesia;
  lokalisasi hanya lapisan tampil. Melanggar ini mengotori data produksi
  dengan teks terjemahan.

## Klien API dan alamat

`lib/api.ts` adalah klien API bertipe (termasuk `PropertyListItem`).
Basisnya dari `lib/api-alamat.ts`: peramban memakai alamat relatif
(diteruskan rewrite `next.config.ts` ke Edge Function), server memakai
alamat fungsi langsung. Satu konstanta `ALAMAT_FUNGSI` untuk keduanya —
detail alur di [02-arsitektur.md](02-arsitektur.md).

## Pelajaran komponen yang dijaga

- **`KosFilters` tak terkendali.** Isian formulirnya memakai
  `defaultValue` yang hanya dibaca saat dipasang. Halaman `/kos` memasangnya
  dengan `key={JSON.stringify(initial)}` supaya navigasi Back/Forward ke URL
  filter lain selalu sinkron dengan alamat halaman. Jangan menghapus key itu.
- **Tanggal lokal.** Perhitungan hari memakai bagian tanggal lokal, bukan
  potongan UTC: `lib/tanggal.ts` (`besokLokal`, `awalHariLokalISO`,
  `jamLokalISO`). Di zona waktu positif UTC, cara lama meleset sehari.
- **Komponen berat dimuat malas.** Viewer 3D landing dimuat saat mendekati
  viewport dengan `next/dynamic` (`ssr: false`) lewat
  `components/landing/house-viewer/house-viewer-lazy.tsx` + IntersectionObserver.
  Peta Leaflet memakai pola `next/dynamic` (`ssr: false`) dengan skeleton:
  `components/kos/kos-map-lazy.tsx` untuk peta hasil `/kos` dan
  `components/kampus/peta-kampus-lazy.tsx` untuk peta kampus + rute. CSS
  Leaflet hanya ikut chunk peta.
- **Peta kampus dan rute.** `components/kampus/peta-kampus.tsx` menggambar titik
  kampus, lingkaran radius, marker kos (popup DOM `textContent`), dan rute dari
  kampus atau GPS ke kos terpilih. Rute diambil lewat `fetchRoute`
  (`lib/api.ts`) ke `/api/v1/places/route`; bila gagal, garis lurus
  putus-putus berlabel tampil sebagai fallback. Pilihan kos tidak membangun
  ulang marker agar popup tetap terbuka.
- **Gambar storage.** `next.config.ts` mengizinkan `images.remotePatterns`
  untuk `https://**.supabase.co/storage/**` agar foto unggahan pemilik
  tampil; pola ini bisa dipersempit ke hostname proyek (review yang ditunda).

## Verifikasi frontend

Repo belum punya test otomatis. Gerbang yang dipakai tiap perubahan:

```bash
cd frontend && npx tsc --noEmit   # harus bersih
npm run build                     # dari kos-platform/; harus sukses
```

Ditambah smoke test browser manual (termasuk konteks tamu terpisah untuk
alur login). Lihat [10-workflow-git.md](10-workflow-git.md).
