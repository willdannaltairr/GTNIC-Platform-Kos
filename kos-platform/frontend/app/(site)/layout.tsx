import { SiteShell } from '@/components/site-shell'

/**
 * Kerangka halaman situs: navbar navigasi, isi halaman, lalu footer.
 *
 * Halaman di grup ini terbuka untuk tamu: pencarian kos, detailnya, alat,
 * beranda aplikasi, dan halaman "Saya" memang dirancang bisa dibuka sebelum
 * masuk, dan aksi yang butuh akun di dalamnya (menyimpan pencarian,
 * mengajukan sewa, bertanya ke pemilik) sudah meminta masuk sendiri di titik
 * aksinya. Gerbang hanya dipasang pada subpohon yang isinya memang khusus
 * akun: panel punya layout sendiri, admin punya layout sendiri di
 * `app/(site)/admin/layout.tsx`.
 *
 * Sebelumnya seluruh grup dibungkus PenjagaSesi, yang membuat pengunjung
 * harus membuat akun hanya untuk melihat daftar kos — bertentangan dengan
 * janji landing page bahwa pencarian bisa dilakukan tanpa akun.
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>
}
