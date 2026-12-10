import { SiteShell } from '@/components/site-shell'

/**
 * Kerangka halaman situs: navbar navigasi, isi halaman, lalu footer.
 *
 * Halaman di grup ini terbuka untuk tamu: pencarian kos, detailnya, alat,
 * dan halaman "Saya" memang dirancang bisa dibuka sebelum masuk, dan
 * aksi yang butuh akun di dalamnya (menyimpan pencarian, mengajukan sewa,
 * bertanya ke pemilik) sudah meminta masuk sendiri di titik aksinya.
 * Gerbang hanya dipasang pada subpohon yang isinya memang khusus akun:
 * beranda aplikasi membungkus dirinya sendiri, admin punya layout sendiri,
 * dan seluruh grup (panel) dijaga layoutnya sendiri.
 *
 * Sebelumnya seluruh grup dibungkus PenjagaSesi, yang membuat pengunjung
 * harus membuat akun hanya untuk melihat daftar kos — bertentangan dengan
 * janji landing page bahwa pencarian bisa dilakukan tanpa akun.
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>
}
