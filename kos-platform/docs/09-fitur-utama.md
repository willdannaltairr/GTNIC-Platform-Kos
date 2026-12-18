# Fitur Utama

Panduan perilaku fitur dari sisi produk. Kontrak endpoint-nya di
[06-api.md](06-api.md); struktur halamannya di [07-frontend.md](07-frontend.md).

## Mencari dan menyaring kos — `/kos`

Kata kunci nama/wilayah, lalu saring menurut kota, kecamatan, tipe kos
(putra/putri/campur), kamar mandi dalam/luar, rentang harga bulanan, dan
fasilitas (Wi-Fi, AC, kasur, lemari, parkir, dapur bersama, laundry, CCTV,
penjaga kos). Urutan: terbaru, harga, atau jarak bila titik pengunjung
dikirim. Seluruh filter tertulis di URL sehingga hasil bisa disalin dan
dibagikan persis seperti yang dilihat. Isian formulir disinkronkan dengan
URL lewat `key` pada `KosFilters` (jangan dihapus — lihat
[07-frontend.md](07-frontend.md)).

Hanya kos `PUBLISHED` + `VERIFIED` yang muncul. Tamu bisa mencari tanpa
login ([ADR-0004](adr/0004-alur-tamu-terbuka.md)); menyimpan kos/pencarian
meminta masuk di titik aksi.

Peta Leaflet di atas kartu menampilkan marker hanya untuk kos di halaman hasil
yang sedang tampil (tanpa koordinat = dilewati). Marker bisa diklik untuk
membuka popup nama, wilayah, harga, jarak dari kampus, dan tautan detail;
isinya sinkron dengan filter, halaman, serta Back/Forward.

## Peta kampus dan rute — `/kampus/[slug]`

- Titik kampus (tanda gelap), lingkaran putus-putus sebesar radius yang dipilih
  (2/5/10/20 km), dan marker kos terverifikasi di halaman itu.
- Titik asal rute bisa kampus atau lokasi GPS pengunjung. Kos tujuan dipilih
  lewat marker atau daftar pilihan; marker aktif disorot.
- Rute jalan dihitung lewat `GET /api/v1/places/route` (OSRM, profil mobil).
  Panel status menyebut jarak lewat jalan, perkiraan menit, catatan bahwa itu
  profil mobil dan bukan angkutan umum, jarak lurus dari kampus, serta tautan
  detail.
- Bila layanan rute gagal atau Edge Function belum diperbarui, peta menggambar
  garis lurus putus-putus dan menyatakan terus terang bahwa itu bukan rute yang
  bisa diikuti. GPS yang ditolak/tidak tersedia juga dijelaskan, dan rute tetap
  bisa dihitung dari kampus.
- Peta tetap tampil walau daftar kos kosong; tanpa kos berkoordinat, pilihan
  tujuan dinonaktifkan dan hanya kampus + lingkaran radius yang tampil.

## Detail kos dan TrueCost — `/kos/[slug]`

Menampilkan kamar yang tersedia, fasilitas, aturan kos, dan rincian biaya:
sewa bulanan, deposit, listrik, air, internet, kebersihan.

Aturan TrueCost (`supabase/functions/api/cost-summary.ts`), dijaga ketat:

- **Deposit bukan biaya bulanan** dan tidak dihitung sebagai pengeluaran hilang.
- Biaya variabel selalu berlabel estimasi, tidak pernah diklaim pasti.
- Komponen yang belum terkonfirmasi masuk daftar `unknowns` — ditampilkan
  sebagai pertanyaan wajib saat survei, bukan dikosongkan.
- Rumus yang dipakai ikut dikirim ke klien supaya bisa diperiksa sendiri.
- Estimasi ditampilkan untuk biaya masuk, bulanan, 3, 6, dan 12 bulan.
- Halaman detail dan simulator menampilkan komposisi biaya sebagai batang
  bertumpuk (sewa, biaya tetap, biaya variabel) dan proyeksi 3/6/12 bulan
  sebagai bar, selalu disertai nominal rupiah penuh.
- `unknowns` ditampilkan menonjol sebagai "Pertanyaan wajib saat survei" di
  kedua halaman.
- Kartu ketersediaan memuat konfirmasi komunitas dari pengguna yang masuk
  (masih tersedia / sudah penuh, satu per akun per bulan, bisa dimoderasi admin)
  sebagai pelengkap label stale pemilik.

Label kepercayaan biaya:

| Label | Artinya |
| --- | --- |
| Biaya lengkap | Komponen utama sudah dikonfirmasi pemilik |
| Biaya sebagian | Sebagian angka masih berupa perkiraan |
| Perlu konfirmasi biaya | Ada komponen penting belum diketahui, tanyakan saat survei |

Kamar punya halaman sendiri (`/kos/[slug]/rooms/[roomId]`) dengan aksi
bookingnya. Tanggal booking memakai helper tanggal lokal
(`lib/tanggal.ts`) agar tidak meleset sehari di zona waktu positif.

## Alat — `/alat`

Semua alat ini sudah berjalan:

- **Simulasi biaya total** (`/simulasi-biaya`) — menghitung sewa, deposit,
  listrik, air, internet, dan biaya lain; memisahkan yang terkonfirmasi
  pemilik dari yang masih perkiraan.
- **Bandingkan kos** (`/bandingkan`) — dua sampai empat kos berdampingan
  dalam satu tabel.
- **Rute dan sekitar** — kos dalam radius masuk akal dari titik asal/tujuan,
  memakai mesin jarak dan endpoint places yang sudah ada. Halaman kampus
  (`/kampus/[slug]`) dan kawasan (`/kawasan`) memakai data yang sama.
- **Catatan kondisi kamar** — mendokumentasikan keadaan kamar saat masuk
  dan keluar (panel, dengan riwayat per kamar).
- **KosMatch** (`/kosmatch`) — skor kecocokan tersedia dan endpointnya
  jalan, tetapi tidak didaftarkan sebagai alat di `/alat`: penyaring di
  halaman cari kos sudah mengerjakan pekerjaan yang sama.

## Akun dan alur sewa

- **Akun** (`/masuk`, `/daftar`): pencari kos atau pemilik kos. Sesi lewat
  cookie HttpOnly ([ADR-0002](adr/0002-cookie-sesi-httponly.md)).
- **Beranda aplikasi** (`/beranda`): terbuka untuk tamu sejak
  [ADR-0006](adr/0006-beranda-terbuka-untuk-tamu.md); data kampus dan wilayah
  dimuat klien.
- **Pencarian tersimpan**: hasil saringan disimpan, pengguna diberi tahu
  saat ada kos baru yang cocok.
- **Pengajuan sewa**: booking → keputusan pemilik → kontrak → tagihan →
  pembayaran (webhook Midtrans; simulasi bila kunci kosong — lihat
  [08-keamanan.md](08-keamanan.md)).
- **Kunjungan/survei**: checklist standar (teks kanonis, tampil terloalisasi),
  tanggal memakai waktu lokal.
- **Ulasan**: hanya dari penyewa bertransaksi sah — "kami tidak menebak,
  kami mencatat".

## Panel pemilik (grup `(panel)`)

Pengelolaan properti dan foto (termasuk unggahan ke Supabase Storage —
tampil lewat `images.remotePatterns`), kamar, pengajuan booking, kontrak,
tagihan dan pembayaran, kunjungan, permintaan perbaikan, dokumentasi
kondisi kamar, pesan dengan pemilik/penyewa, notifikasi, ulasan, keuangan
(pengeluaran), verifikasi pemilik, dan profil. Semua di balik gerbang sesi
+ peran di layout panel.

## Admin (`/admin` di grup site, layout sendiri)

Moderasi properti (termasuk suspend/restore – catatan tersimpan kanonis
berbahasa Indonesia, tampil terloalisasi), daftar pengguna, verifikasi
pemilik, moderasi ulasan, dan moderasi konfirmasi ketersediaan komunitas.
Hanya peran ADMIN; dijaga layout admin.

## Landasan beranda publik

Beranda (`/`) menjelaskan cara kerja platform: foto bangunan kos pagi/malam,
kawasan yang bisa langsung dibuka pencariannya, alat-alat, langkah mencari
kos dari menyaring sampai menempati kamar, manfaat kedua sisi, tanya jawab,
contoh kos terbaru dari API, dan kartu 3D bangunan kos (dimuat malas —
lihat [07-frontend.md](07-frontend.md)).

Hero search landing langsung menuju `/kos` dengan parameter terisi
(kota "Yogyakarta" di hero memetakan ke kota data `Sleman` lewat
`HERO_CITIES` di `lib/landing.ts`, mengikuti data demo yang ada).

## Belum ada / terhalang konfigurasi

- **Titik kampus di peta `/kos`** — peta `/kos` saat ini hanya memuat marker
  kos; titik kampus dan rute jalan baru ada di halaman kampus
  (`/kampus/[slug]`). Peta dan rute produksi juga menunggu deploy ulang Edge
  Function.
- **Email sungguhan** — butuh `RESEND_API_KEY` + domain pengirim terverifikasi.
- **Pembayaran sungguhan** — butuh `MIDTRANS_SERVER_KEY`; sisanya (tagihan,
  webhook, simulasi) sudah jalan.
