import type { Metadata } from 'next'
import { BerandaApp } from '@/components/beranda/beranda-app'
import { PenjagaSesi } from '@/components/session/penjaga-sesi'
import { getLocale } from '@/lib/i18n-server'
import { publicDict } from '@/lib/i18n-public'

export async function generateMetadata(): Promise<Metadata> {
  const t = publicDict[await getLocale()].beranda

  return {
    title: t.metaTitle,
    description: t.metaDescription,
  }
}

/**
 * Beranda aplikasi, halaman pertama setelah pengunjung masuk ke platform.
 *
 * Berbeda dari landing page: di sini navigasinya navbar aplikasi, isinya
 * langsung rekomendasi yang bergantung pada lokasi alih-alih cerita tentang
 * produk, dan tiap bagiannya berdiri sebagai pita sendiri yang dipisahkan
 * garis tipis. Karena itu "Beranda" di navbar menunjuk ke sini, bukan ke
 * landing page: pengunjung yang sudah berada di dalam platform tidak
 * dilempar balik ke halaman pemasaran setiap kali menekan menu pertama.
 *
 * Halaman ini khusus akun, berbeda dari halaman publik lain di grup (site)
 * yang terbuka untuk tamu — gerbangnya dipasang di sini. Isinya
 * (`BerandaApp`) mengambil datanya sendiri di klien setelah terpasang, jadi
 * tamu yang dialihkan gerbang ke halaman masuk tidak pernah memicu
 * pengambilan data beranda di server.
 */
export default function BerandaPage() {
  return (
    <PenjagaSesi>
      <BerandaApp />
    </PenjagaSesi>
  )
}
