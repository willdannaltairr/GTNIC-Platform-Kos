# ADR-0002: Sesi hanya lewat cookie HttpOnly

## Status
Accepted

## Date
2026-12-10

## Context
Sesi Supabase Auth (access + refresh token) harus dibawa peramban ke
Edge Function pada setiap panggilan API. Token yang bisa dibaca JavaScript
di halaman bisa dicuri satu baris skrip yang kebetulan ikut terpasang;
token yang sama sekali tidak terekspos ke JS jauh lebih aman.
Keterbatasannya: cookie `SameSite=Lax` hanya ikut pada permintaan
sesama asal, sehingga arsitektur panggilan ikut ditentukan keputusan ini.

## Decision
Token hanya dikirim lewat cookie `HttpOnly` (`access_token`,
`refresh_token`) — tidak pernah ke body JSON untuk disimpan klien, tidak
pernah ke localStorage. Panggilan browser memakai alamat relatif
`/api/v1/...` yang diteruskan `next.config.ts` ke Edge Function, sehingga
cookie first-party ikut terkirim. `Secure` menyala mengikuti origin https;
`verify_jwt` bawaan platform dimatikan untuk fungsi `api` dan fungsi
memeriksa cookie sendiri.

## Alternatives Considered

### Token di localStorage + header Authorization
- Ditolak: setiap XSS langsung membaca token. Kenyamanan (token mudah
  di-refresh dan dikirim lintas origin) tidak sepadan risikonya untuk
  aplikasi dengan panel pemilik dan admin.

### Token di body JSON + diteruskan manual oleh klien
- Ditolak: sama tereksposnya dengan localStorage begitu disimpan, dan
  tetap butuh penyimpanan sisi klien.

## Consequences
- Panggilan browser **wajib** lewat domain situs sendiri. Memanggil alamat
  fungsi langsung dari peramban membuat login tampak berhasil tetapi sesi
  tidak pernah terbaca — jebakan yang didokumentasikan di
  `frontend/lib/api-alamat.ts`.
- Sisi server (komponen server/prerender) tidak bisa memakai alamat
  relatif — ia memakai alamat fungsi langsung dari konstanta yang sama.
- CORS hanya relevan untuk panggilan lintas-origin yang disengaja;
  origin tidak dikenal tidak diberi header `Allow-Origin` sama sekali.
- Umur cookie mengikuti umur token (access 1 jam, refresh 30 hari);
  penghapusan sesi memakai `Max-Age=0`.
- Keamanan ekstra yang didapat: skrip halaman tidak pernah menyentuh
  credential sesi, termasuk saat ada skrip pihak ketiga di halaman.
