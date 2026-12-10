# Gambaran Produk

**Cari kos dengan informasi yang bisa diperiksa, bukan sekadar harga sewa yang terpampang.**

HuniKos adalah marketplace pencarian dan pengelolaan kos. Web ini menyusun
ulang informasi sewa supaya bisa dipercaya sebelum keputusan diambil: berapa
total biayanya, seberapa jauh jaraknya, dan kapan kamarnya benar-benar tersedia.

## Masalah yang dijawab

Mencari kos jarang soal kurang pilihan, sering soal kurang kejelasan:

- **Harga sewa hampir selalu bukan biaya sesungguhnya.** Ada deposit, listrik,
  air, internet, kebersihan, dan biaya lain yang baru muncul belakangan.
- **Ketersediaan kamar sering baru diketahui saat sampai di lokasi.**
- **Jarak ke kampus atau kantor jadi pertimbangan terakhir**, padahal dampaknya
  terasa tiap hari.

Web ini memindahkan informasi itu ke depan, dan menyebutkan terus terang mana
angka yang sudah dikonfirmasi pemilik dan mana yang masih perkiraan.

## Untuk siapa

- **Pencari kos** — mahasiswa, pekerja, atau siapa pun yang pindah ke kota baru.
  Mencari dan membandingkan kos bisa dilakukan tanpa akun. Dengan akun,
  pencarian bisa disimpan, sewa bisa diajukan, dan statusnya bisa dipantau.
  Persona lomba mencakup juga pengguna internasional yang baru tiba di Indonesia;
  karena itu antarmuka tersedia dalam bahasa Indonesia dan Inggris (lihat
  [07-frontend.md](07-frontend.md)).
- **Pemilik kos** — yang ingin propertinya dilihat calon penghuni dengan
  informasi yang jujur, sehingga percakapan saat survei tidak dimulai dari
  selisih angka. Halaman pengelolaan properti, kamar, foto, kunjungan,
  tagihan, dan pengeluaran sudah bisa dipakai.

## Prinsip yang dipegang

- **Verifikasi dulu, baru tayang.** Kos hanya muncul di pencarian setelah
  diperiksa admin (`PUBLISHED` + `VERIFIED`).
- **Setiap angka membawa sumbernya.** Nilai terkonfirmasi pemilik dipisahkan
  dari perkiraan; tidak ada angka yang tampak pasti padahal belum dicek.
- **Batasannya disebutkan.** Komponen biaya yang belum diketahui ditulis
  sebagai daftar pertanyaan untuk survei (`unknowns`), bukan dikosongkan.
- **Deposit bukan biaya bulanan** dan tidak dihitung sebagai pengeluaran hilang.
- **Ketersediaan yang lama tidak diperbarui ditandai** (`isAvailabilityStale`),
  bukan ditampilkan seolah pasti.
- **Kami tidak menebak, kami mencatat.** Ulasan hanya dari penyewa yang punya
  transaksi sah.

## Status fitur

Sudah bisa dicoba: jelajah beranda, pencarian beserta seluruh filternya,
halaman detail dengan rincian biaya (TrueCost), pendaftaran dan masuk akun,
pencarian tersimpan, pengelolaan properti dan kamar bagi pemilik, pengajuan
sewa sampai kontrak dan tagihan, dokumentasi kondisi kamar, serta ulasan
penghuni. Peta kos interaktif di halaman pencarian sedang direncanakan
(Fase 1 pada [roadmap-fase.md](roadmap-fase.md)).

Belum sungguhan (terhalang konfigurasi, bukan kode): pengiriman email dan
pembayaran daring. Tanpa kunci Resend, tautan verifikasi dicatat di log
fungsi; tanpa kunci Midtrans, tautan pembayaran tidak dibuat. Keduanya
disajikan sebagai simulasi/demo — lihat [08-keamanan.md](08-keamanan.md)
dan [04-deployment.md](04-deployment.md).

> **Datanya masih contoh.** Yang tampil sekarang adalah 6 kos demo fiktif di
> Bandung, Depok, Jakarta Selatan, Malang, Sleman, dan Surabaya (5 di
> antaranya terverifikasi-tayang). Dipakai supaya alur pencarian sampai
> rincian biaya bisa dicoba apa adanya, bukan gambaran harga pasar.
