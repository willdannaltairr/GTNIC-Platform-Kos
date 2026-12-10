'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'

/**
 * Pemuat malas model 3D rumah kos.
 *
 * Three.js adalah chunk terbesar di landing page (ratusan KB). Memuatnya
 * bersama halaman berarti pengunjung membayarnya sebelum sempat melihat
 * apa pun — padahal panel model ini berada di bagian paling bawah dan
 * banyak pengunjung tidak pernah menggulir sampai ke sana.
 *
 * Viewer baru diimpor ketika panelnya mendekati viewport (margin 400px,
 * cukup untuk mulai memuat sebelum panel benar-benar terlihat). Tempatnya
 * selama menunggu adalah kotak berasio sama dengan panel viewer, supaya
 * tidak ada konten bergeser saat modelnya datang.
 */
const HouseViewer = dynamic(() => import('@/components/landing/house-viewer/house-viewer'), {
  ssr: false,
})

export function HouseViewerLazy() {
  const ref = useRef<HTMLDivElement>(null)
  const [tampil, setTampil] = useState(false)

  useEffect(() => {
    const elemen = ref.current
    if (!elemen) return

    const pengamat = new IntersectionObserver(
      (entri) => {
        if (entri.some((item) => item.isIntersecting)) {
          setTampil(true)
          pengamat.disconnect()
        }
      },
      { rootMargin: '400px' },
    )
    pengamat.observe(elemen)

    return () => pengamat.disconnect()
  }, [])

  if (tampil) return <HouseViewer />

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="aspect-[4/3] w-full animate-pulse rounded-[2rem] bg-accent/50 sm:aspect-[16/9]"
    />
  )
}
