'use client'

import dynamic from 'next/dynamic'
import type { KosMapItem } from './kos-map'

/**
 * Peta dimuat terpisah dari halaman: Leaflet beserta gaya CSS-nya tidak
 * dibutuhkan pengunjung yang hanya membaca kartu hasil, dan peta tidak bisa
 * dirender di server karena bergantung pada DOM.
 */
const KosMap = dynamic(() => import('./kos-map').then((mod) => mod.KosMap), {
  ssr: false,
  loading: () => <div className="h-72 w-full animate-pulse rounded-2xl bg-muted sm:h-96" />,
})

export function KosMapLazy({ items }: { items: KosMapItem[] }) {
  return <KosMap items={items} />
}
