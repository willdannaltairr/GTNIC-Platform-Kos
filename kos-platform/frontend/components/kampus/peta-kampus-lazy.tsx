'use client'

import dynamic from 'next/dynamic'
import type { PetaKampusData, PetaKampusItem } from './peta-kampus'

/**
 * Peta kampus dimuat terpisah: Leaflet dan CSS-nya tidak dibutuhkan
 * pengunjung yang hanya membaca daftar kos, dan tidak bisa dirender di server.
 */
const PetaKampus = dynamic(() => import('./peta-kampus').then((mod) => mod.PetaKampus), {
  ssr: false,
  loading: () => (
    <div>
      <div className="h-4 w-28 animate-pulse rounded bg-muted" />
      <div className="mt-3 h-8 w-72 max-w-full animate-pulse rounded bg-muted" />
      <div className="mt-6 h-80 w-full animate-pulse rounded-2xl bg-muted sm:h-[26rem]" />
    </div>
  ),
})

export function PetaKampusLazy({
  campus,
  items,
  radiusKm,
}: {
  campus: PetaKampusData
  items: PetaKampusItem[]
  radiusKm: number
}) {
  return <PetaKampus campus={campus} items={items} radiusKm={radiusKm} />
}
