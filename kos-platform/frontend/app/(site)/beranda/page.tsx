import type { Metadata } from 'next'
import { BerandaApp } from '@/components/beranda/beranda-app'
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
 * Beranda aplikasi terbuka untuk tamu, sama seperti halaman pencarian dan
 * peta: isinya data publik (kampus, wilayah, kos terdekat), dan justru di
 * sinilah pengunjung baru bisa mencari kos di sekitar lokasinya tanpa harus
 * membuat akun lebih dulu. Aksi yang menyimpan data tetap meminta masuk di
 * titik aksinya sendiri, sedangkan panel dan admin tetap dijaga gerbang sesi.
 * Datanya tetap diambil di klien oleh `BerandaApp`, jadi halaman ini tidak
 * bergantung pada sesi saat dirender di server.
 */
export default function BerandaPage() {
  return <BerandaApp />
}
