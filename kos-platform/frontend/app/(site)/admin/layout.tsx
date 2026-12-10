import { PenjagaSesi } from '@/components/session/penjaga-sesi'

/**
 * Gerbang halaman admin.
 *
 * Panel admin khusus akun, dan khusus peran ADMIN. PenjagaSesi hanya
 * memeriksa sudah masuk atau belum; pemeriksaan peran tetap di API, yang
 * menolak peran lain dengan 403 pada setiap endpoint admin. Gerbang ini
 * dipasang di layout admin karena halaman publik di grup (site) sekarang
 * terbuka untuk tamu, sedangkan subpohon ini tidak.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <PenjagaSesi>{children}</PenjagaSesi>
}
