# ADR-0005: Rute jalan lewat proxy OSRM dengan fallback garis lurus

## Status
Accepted

## Date
2026-12-18

## Context
Peta kampus perlu menunjukkan perkiraan rute jalan dari kampus atau lokasi
pengunjung ke kos yang dipilih, bukan hanya jarak garis lurus. Layanan rute
berbayar (Mapbox, GraphHopper, OpenRouteService) membutuhkan kunci yang belum
tersedia. Server demo publik OSRM (`router.project-osrm.org`) bisa dipanggil
tanpa kunci, tetapi tidak punya jaminan ketersediaan dan bukan untuk beban
besar. Memanggilnya langsung dari browser juga membuat frontend bergantung
pada CORS dan kebijakan pihak ketiga tanpa tempat menaruh cache.

## Decision
- Tambah endpoint publik `GET /api/v1/places/route` di Edge Function `api`.
  Validasi empat koordinat dengan Zod, tolak rute dengan jarak lurus di atas
  100 km, lalu panggil OSRM profil `driving` dengan timeout 8 detik.
- Jawaban dinormalkan menjadi `distanceKm`, `durationMinutes`, `profile`, dan
  `points` berurutan `[lintang, bujur]`. Hasil disimpan di cache memori fungsi
  (200 entri, 24 jam) supaya pilihan yang sama tidak memanggil OSRM berulang.
- Frontend memakai `fetchRoute` di `lib/api.ts`. Bila layanan rute gagal atau
  Edge Function belum diperbarui, peta menggambar **garis lurus putus-putus**
  dengan keterangan bahwa itu bukan rute yang bisa diikuti — tidak ada rute
  karangan.
- Teks UI menyebut perkiraan profil mobil, bukan waktu tempuh pasti, dan
  menyatakan bahwa angkutan umum serta jalan kaki tidak dihitung.

## Alternatives Considered

### Panggil OSRM langsung dari browser
- Ditolak: tidak ada tempat untuk cache bersama, dan frontend terikat pada
  CORS serta kebijakan pemakaian layanan luar. Proxy juga memudahkan ganti
  penyedia di satu fungsi.

### Layanan rute berbayar
- Ditunda: kualitas dan SLA lebih baik, tetapi membutuhkan kunci dan akun
  yang belum ada. Bentuk jawaban endpoint sudah stabil sehingga penggantian
  penyedia tidak mengubah frontend.

### Tanpa rute jalan
- Ditolak: rute tempuh adalah bagian dari fitur yang diminta. Namun rute
  hanya pelengkap: jarak kartu dan urutan kos tetap memakai jarak lurus dari
  kampus yang sudah ada.

## Consequences
- Rute di produksi baru aktif setelah Edge Function di-deploy ulang. Sebelum
  itu halaman kampus tetap menampilkan peta, marker, dan fallback garis lurus.
- Server demo OSRM bisa lambat atau mati kapan saja. Karena itu kegagalannya
  tidak boleh memutus halaman; pengunjung tetap mendapat jarak lurus dan tautan
  detail.
- Waktu tempuh hanya perkiraan profil mobil. Motor biasanya lebih cepat, dan
  angkutan umum tidak dimodelkan.
- Pindah ke penyedia lain cukup mengubah `placesService.route`; kontrak
  endpoint dan komponen peta tidak perlu diubah.
