'use client'

import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useEffect, useRef } from 'react'
import { useLanguage } from '@/components/language/language-provider'
import type { PropertyListItem } from '@/lib/api'
import { formatRupiah } from '@/lib/format'
import { fill, type Dictionary, type Locale } from '@/lib/i18n'

export type KosMapItem = Pick<
  PropertyListItem,
  'id' | 'name' | 'slug' | 'district' | 'city' | 'latitude' | 'longitude' | 'minMonthlyPrice'
>

/** Titik tengah Indonesia saat belum ada kos yang bisa dijadikan acuan. */
const TENGAH_AWAL: L.LatLngTuple = [-2.5, 118]
const ZOOM_AWAL = 5

interface TitikPeta {
  item: KosMapItem
  posisi: L.LatLngTuple
}

/**
 * Kolom koordinat bisa benar-benar tak ada, bukan hanya bernilai null: fungsi
 * API lama belum mengirimnya. Keduanya sama-sama berarti "titiknya belum ada",
 * dan Leaflet menolak keduanya bila diteruskan sebagai LatLng.
 */
function koordinat(item: KosMapItem): TitikPeta | null {
  const { latitude, longitude } = item
  if (typeof latitude !== 'number' || typeof longitude !== 'number') return null
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null
  return { item, posisi: [latitude, longitude] }
}

function buatPopup(
  item: KosMapItem,
  teks: Dictionary['kosSearch']['map'],
  locale: Locale,
): HTMLElement {
  const isi = document.createElement('div')
  isi.className = 'min-w-44 space-y-1 p-1'

  const nama = document.createElement('p')
  nama.className = 'm-0 text-sm font-semibold text-foreground'
  nama.textContent = item.name
  isi.appendChild(nama)

  const wilayah = document.createElement('p')
  wilayah.className = 'm-0 text-xs text-muted-foreground'
  wilayah.textContent = `${item.district}, ${item.city}`
  isi.appendChild(wilayah)

  const harga = document.createElement('p')
  harga.className = 'm-0 text-sm font-medium text-foreground'
  harga.textContent = formatRupiah(item.minMonthlyPrice, locale)
  isi.appendChild(harga)

  // Isi popup dibangun dari simpul DOM, bukan string HTML: nama kos berasal
  // dari database dan tidak boleh diamankan dengan menganggapnya teks aman.
  const taut = document.createElement('a')
  taut.href = `/kos/${encodeURIComponent(item.slug)}`
  taut.textContent = teks.viewDetail
  taut.className = 'mt-1 inline-block text-xs font-semibold text-[var(--primary)] underline'
  isi.appendChild(taut)

  return isi
}

/**
 * Peta hasil pencarian kos.
 *
 * Hanya kos pada halaman aktif yang dipetakan, supaya titik-titiknya selalu
 * sesuai dengan kartu di bawahnya. Kos tanpa koordinat dilewati: peta tidak
 * menebak lokasi dari nama wilayah.
 */
export function KosMap({ items }: { items: KosMapItem[] }) {
  const { locale, dict } = useLanguage()
  const teks = dict.kosSearch.map
  const wadahRef = useRef<HTMLDivElement>(null)
  const petaRef = useRef<L.Map | null>(null)
  const lapisanRef = useRef<L.LayerGroup | null>(null)

  const bertitik = items.flatMap((item) => {
    const titik = koordinat(item)
    return titik ? [titik] : []
  })
  const adaTitik = bertitik.length > 0

  useEffect(() => {
    const wadah = wadahRef.current
    if (!wadah || !adaTitik) return

    const peta = L.map(wadah, { scrollWheelZoom: false }).setView(TENGAH_AWAL, ZOOM_AWAL)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(peta)
    lapisanRef.current = L.layerGroup().addTo(peta)
    petaRef.current = peta

    return () => {
      peta.remove()
      petaRef.current = null
      lapisanRef.current = null
    }
  }, [adaTitik])

  useEffect(() => {
    const peta = petaRef.current
    const lapisan = lapisanRef.current
    if (!peta || !lapisan) return

    lapisan.clearLayers()
    // Pin memakai div, bukan ikon gambar bawaan: berkas ikon Leaflet sering
    // kehilangan jalur saat dibundel, dan pin ini mengikuti warna tema.
    const ikon = L.divIcon({
      className: 'kos-map-pin',
      html: '<span class="kos-map-pin__titik"></span>',
      iconSize: [18, 18],
      iconAnchor: [9, 9],
      popupAnchor: [0, -10],
    })

    const titik: L.LatLngTuple[] = []
    for (const { item, posisi } of bertitik) {
      titik.push(posisi)
      L.marker(posisi, { icon: ikon, title: item.name })
        .bindPopup(buatPopup(item, teks, locale), { maxWidth: 260 })
        .addTo(lapisan)
    }

    if (titik.length > 0) {
      peta.fitBounds(L.latLngBounds(titik).pad(0.25), { maxZoom: 14, animate: false })
    }
  }, [bertitik, teks, locale, adaTitik])

  if (!adaTitik) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
        <p className="text-sm font-semibold text-foreground">{teks.title}</p>
        <p className="mx-auto mt-2 max-w-md text-xs text-muted-foreground">
          {teks.noCoordinates}
        </p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-foreground">{teks.title}</p>
        <p className="text-xs text-muted-foreground">
          {fill(teks.plotted, { count: bertitik.length })}
        </p>
      </div>
      {/* isolate mengurung z-index internal Leaflet (pane 400, kontrol 1000)
          di dalam peta, supaya peta tidak menimpa navbar sticky (z-40) saat
          halaman digulir. */}
      <div
        ref={wadahRef}
        className="relative isolate z-0 h-72 w-full overflow-hidden rounded-2xl border border-border bg-muted sm:h-96"
      />
    </div>
  )
}
