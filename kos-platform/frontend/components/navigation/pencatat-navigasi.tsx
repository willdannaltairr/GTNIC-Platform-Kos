'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

/**
 * Apakah di dokumen ini pengunjung pernah berpindah halaman lewat navigasi
 * klien. Disimpan di tingkat modul, jadi hilang saat halaman dimuat penuh —
 * persis yang dibutuhkan tombol kembali auth: hanya kembali lewat riwayat
 * bila halaman sebelumnya memang dibuka dari dalam situs.
 */
let adaRiwayatInternal = false

export const punyaRiwayatInternal = (): boolean => adaRiwayatInternal

/**
 * Mencatat perpindahan halaman di dalam aplikasi.
 *
 * Dipasang di layout akar supaya tetap hidup saat rute berganti. Perubahan
 * path setelah pemasangan pertama menandai bahwa riwayat peramban punya
 * halaman internal sebelumnya.
 */
export function PencatatNavigasi() {
  const pathname = usePathname()
  const pathAwal = useRef(pathname)

  useEffect(() => {
    if (pathname !== pathAwal.current) adaRiwayatInternal = true
  }, [pathname])

  return null
}
