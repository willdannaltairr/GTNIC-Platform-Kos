# ADR-0004: Pencarian terbuka untuk tamu, login di titik aksi

## Status
Accepted (sebagian diubah oleh [ADR-0006](0006-beranda-terbuka-untuk-tamu.md):
`/beranda` kini terbuka untuk tamu)

## Date
2026-12-10

## Context
Dulu seluruh grup halaman situs dijaga satu gerbang sesi: membuka
pencarian kos saja sudah diarahkan ke halaman masuk. Padahal pencarian,
detail, dan alat tidak membutuhkan identitas — dan untuk pengguna yang
baru pindah kota (termasuk yang baru tiba di Indonesia), memaksa daftar
akun sebelum melihat satu kos pun adalah gesekan terbesar. Di sisi lain,
aksi seperti menyimpan kos, mengajukan sewa, dan menghubungi pemilik
tetap harus berakun.

## Decision
Halaman publik (`/kos`, detail, alat, "Saya"/akun publik) terbuka tanpa
login. Gerbang sesi hanya tinggal pada subtree akun: layout panel,
layout admin, dan halaman beranda aplikasi. Aksi yang butuh akun meminta
login **di titik aksi**, membawa parameter `lanjut` yang disanitasi ke
path internal saja untuk kembali setelah masuk. Beranda aplikasi
mengambil data di klien hanya setelah gerbang sesi lolos agar tamu tidak
melihat kerangka kosong.

## Alternatives Considered

### Gerbang grup menyeluruh (status sebelumnya)
- Ditolak: pencarian — nilai utama produk — tidak bisa dicoba tanpa akun;
  tautan hasil pencarian yang dibagikan selalu mendarat di halaman masuk.

### Benar-benar tanpa login di mana pun
- Ditolak: panel pemilik, admin, dan beranda personal memang menyimpan
  data per pengguna; membukanya berarti menampilkan kerangka kosong atau
  data orang lain.

## Consequences
- Tautan dari landing dan hero search menuju halaman publik langsung
  (`/kos` dengan parameter), bukan ke halaman masuk.
- Permukaan yang harus dijaga tetap sama: query publik tetap hanya
  `PUBLISHED` + `VERIFIED`; `lanjut` tidak pernah boleh menunjuk origin
  luar (open-redirect).
- Komponen aksi bersama harus tahu membedakan "tamu melihat" vs "tamu
  bertindak" — properti kartu tidak lagi memerlukan prop gerbang khusus.
- Biaya: lebih banyak jalur yang harus diuji sebagai tamu (termasuk
  konteks browser terpisah), dan dokumentasi alur tamu harus dirawat
  di [07-frontend.md](../07-frontend.md).
