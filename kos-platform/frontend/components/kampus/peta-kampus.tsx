'use client'

import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import Link from 'next/link'
import { GraduationCap, Loader2, LocateFixed } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLanguage } from '@/components/language/language-provider'
import { fetchRoute, type RouteEstimate } from '@/lib/api'
import { formatJarak, formatNumber, formatRupiah } from '@/lib/format'
import { fill } from '@/lib/i18n'
import { publicDict, type PublicDictionary } from '@/lib/i18n-public'
import { cn } from '@/lib/utils'

export interface PetaKampusItem {
  id: string
  name: string
  slug: string
  district: string
  city: string
  latitude: number | null
  longitude: number | null
  minMonthlyPrice: number | null
  distanceKm: number | null
}

export interface PetaKampusData {
  name: string
  abbreviation: string | null
  city: string
  province: string
  latitude: number
  longitude: number
}

type Titik = [number, number]
type TeksPeta = PublicDictionary['kampus']['peta']

interface KosBertitik {
  item: PetaKampusItem
  posisi: Titik
}

type RuteState =
  | { tahap: 'diam' }
  | { tahap: 'memuat' }
  | { tahap: 'siap'; rute: RouteEstimate }
  | { tahap: 'gagal' }

const TILE_OSM = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATRIBUSI_OSM =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
const WARNA_RUTE = '#f2643a'
const WARNA_GAGAL = '#58635a'

/**
 * Koordinat bisa berupa null atau tidak terkirim sama sekali dari API lama.
 * Keduanya berarti titiknya belum ada dan tidak boleh diteruskan ke Leaflet.
 */
function posisiDari(item: {
  latitude: number | null | undefined
  longitude: number | null | undefined
}): Titik | null {
  const { latitude, longitude } = item
  if (typeof latitude !== 'number' || typeof longitude !== 'number') return null
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null
  return [latitude, longitude]
}

function adalahTitik(nilai: unknown): nilai is Titik {
  return (
    Array.isArray(nilai) &&
    nilai.length >= 2 &&
    Number.isFinite(nilai[0]) &&
    Number.isFinite(nilai[1])
  )
}

function ikonKos(aktif: boolean): L.DivIcon {
  return L.divIcon({
    className: aktif ? 'kos-map-pin kos-map-pin--aktif' : 'kos-map-pin',
    html: '<span class="kos-map-pin__titik"></span>',
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -10],
  })
}

const IKON_KAMPUS = L.divIcon({
  className: 'kos-map-pin kos-map-pin--kampus',
  html: '<span class="kos-map-pin__kampus"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg></span>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  popupAnchor: [0, -13],
})

/** Isi popup dibangun dari simpul DOM, bukan string HTML, karena nama kos berasal dari database. */
function buatPopupKos(
  item: PetaKampusItem,
  teks: TeksPeta,
  locale: 'id' | 'en',
  namaKampus: string,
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

  if (item.distanceKm !== null) {
    const jarak = document.createElement('p')
    jarak.className = 'm-0 text-xs text-muted-foreground'
    jarak.textContent = fill(teks.routeStraight, {
      campus: namaKampus,
      distance: formatJarak(item.distanceKm, locale),
    })
    isi.appendChild(jarak)
  }

  const taut = document.createElement('a')
  taut.href = `/kos/${encodeURIComponent(item.slug)}`
  taut.textContent = teks.viewDetail
  taut.className = 'mt-1 inline-block text-xs font-semibold text-[var(--primary)] underline'
  isi.appendChild(taut)

  return isi
}

function buatPopupKampus(campus: PetaKampusData): HTMLElement {
  const isi = document.createElement('div')
  isi.className = 'min-w-40 space-y-1 p-1'

  const nama = document.createElement('p')
  nama.className = 'm-0 text-sm font-semibold text-foreground'
  nama.textContent = campus.name
  isi.appendChild(nama)

  const wilayah = document.createElement('p')
  wilayah.className = 'm-0 text-xs text-muted-foreground'
  wilayah.textContent = `${campus.city}, ${campus.province}`
  isi.appendChild(wilayah)

  return isi
}

/**
 * Peta kampus: titik kampus, lingkaran radius, kos terverifikasi, dan rute
 * jalan dari titik asal yang dipilih pengunjung ke kos yang dipilih.
 *
 * Rute dihitung lewat API sendiri. Bila layanan rute sedang gagal, peta tidak
 * mengarang belokan: yang tampil hanya garis lurus putus-putus dengan
 * keterangan bahwa itu bukan rute yang bisa diikuti.
 */
export function PetaKampus({
  campus,
  items,
  radiusKm,
}: {
  campus: PetaKampusData
  items: PetaKampusItem[]
  radiusKm: number
}) {
  const { locale } = useLanguage()
  const teks = publicDict[locale].kampus.peta
  const namaKampus = campus.abbreviation ?? campus.name
  const posisiKampus: Titik = [campus.latitude, campus.longitude]

  const wadahRef = useRef<HTMLDivElement>(null)
  const petaRef = useRef<L.Map | null>(null)
  const lapisanRef = useRef<{
    dasar: L.LayerGroup
    kos: L.LayerGroup
    asal: L.LayerGroup
    rute: L.LayerGroup
  } | null>(null)
  const penandaRef = useRef<Map<string, L.Marker>>(new Map())
  const tokenGpsRef = useRef(0)

  const bertitik = useMemo<KosBertitik[]>(
    () =>
      items.flatMap((item) => {
        const posisi = posisiDari(item)
        return posisi ? [{ item, posisi }] : []
      }),
    [items],
  )

  const [selectedId, setSelectedId] = useState<string | null>(() => bertitik[0]?.item.id ?? null)
  const [asal, setAsal] = useState<'kampus' | 'gps'>('kampus')
  const [gps, setGps] = useState<Titik | null>(null)
  const [gpsLoading, setGpsLoading] = useState(false)
  const [gpsError, setGpsError] = useState<string | null>(null)
  const [rute, setRute] = useState<RuteState>({ tahap: 'diam' })

  const terpilih = bertitik.find(({ item }) => item.id === selectedId) ?? null
  const originLat = asal === 'gps' && gps ? gps[0] : posisiKampus[0]
  const originLng = asal === 'gps' && gps ? gps[1] : posisiKampus[1]
  const labelAsal = asal === 'gps' && gps ? teks.originGpsLabel : namaKampus

  // Bila daftar kos berubah (mis. radius diganti) dan kos terpilih hilang,
  // pilih kos pertama yang masih punya koordinat.
  useEffect(() => {
    if (selectedId !== null && bertitik.some(({ item }) => item.id === selectedId)) return
    setSelectedId(bertitik[0]?.item.id ?? null)
  }, [bertitik, selectedId])

  // Peta dibuat sekali. Lapisannya dipisah agar perubahan pilihan tidak
  // membangun ulang peta atau menutup popup yang sedang terbuka.
  useEffect(() => {
    const wadah = wadahRef.current
    if (!wadah) return

    const peta = L.map(wadah, { scrollWheelZoom: false }).setView(posisiKampus, 13)
    L.tileLayer(TILE_OSM, { maxZoom: 19, attribution: ATRIBUSI_OSM }).addTo(peta)

    lapisanRef.current = {
      dasar: L.layerGroup().addTo(peta),
      kos: L.layerGroup().addTo(peta),
      asal: L.layerGroup().addTo(peta),
      rute: L.layerGroup().addTo(peta),
    }
    petaRef.current = peta

    return () => {
      peta.remove()
      petaRef.current = null
      lapisanRef.current = null
      penandaRef.current.clear()
    }
    // posisiKampus berasal dari props yang tidak berubah selama halaman ini terbuka.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Titik kampus dan lingkaran radius.
  useEffect(() => {
    const peta = petaRef.current
    const lapisan = lapisanRef.current
    if (!peta || !lapisan) return

    lapisan.dasar.clearLayers()

    const lingkaran = L.circle(posisiKampus, {
      radius: radiusKm * 1000,
      color: '#1e8538',
      weight: 1.5,
      opacity: 0.85,
      dashArray: '6 6',
      fillColor: '#1e8538',
      fillOpacity: 0.06,
      interactive: false,
    }).addTo(lapisan.dasar)

    L.marker(posisiKampus, {
      icon: IKON_KAMPUS,
      title: campus.name,
      alt: campus.name,
      zIndexOffset: 800,
    })
      .bindPopup(buatPopupKampus(campus), { maxWidth: 240 })
      .addTo(lapisan.dasar)

    peta.fitBounds(lingkaran.getBounds(), { padding: [16, 16], maxZoom: 15, animate: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campus.name, campus.abbreviation, campus.city, campus.province, campus.latitude, campus.longitude, radiusKm])

  // Marker kos. Saat dipilih, popup tetap terbuka karena marker tidak dibangun ulang.
  useEffect(() => {
    const lapisan = lapisanRef.current
    if (!lapisan) return

    lapisan.kos.clearLayers()
    penandaRef.current.clear()

    for (const { item, posisi } of bertitik) {
      const penanda = L.marker(posisi, {
        icon: ikonKos(false),
        title: item.name,
        alt: item.name,
      })
        .bindPopup(buatPopupKos(item, teks, locale, namaKampus), { maxWidth: 260 })
        .on('click', () => setSelectedId(item.id))

      penanda.addTo(lapisan.kos)
      penandaRef.current.set(item.id, penanda)
    }
  }, [bertitik, teks, locale, namaKampus])

  // Sorot marker yang sedang dipilih.
  useEffect(() => {
    for (const [id, penanda] of penandaRef.current) {
      const aktif = id === selectedId
      penanda.setIcon(ikonKos(aktif))
      penanda.setZIndexOffset(aktif ? 600 : 0)
    }
  }, [selectedId, bertitik])

  // Hitung rute setiap kali kos atau titik asal berubah.
  useEffect(() => {
    if (!terpilih) {
      setRute({ tahap: 'diam' })
      return
    }

    const pengendali = new AbortController()
    setRute({ tahap: 'memuat' })

    void fetchRoute(
      {
        fromLat: originLat,
        fromLng: originLng,
        toLat: terpilih.posisi[0],
        toLng: terpilih.posisi[1],
      },
      pengendali.signal,
    ).then((hasil) => {
      if (pengendali.signal.aborted) return
      setRute(hasil ? { tahap: 'siap', rute: hasil } : { tahap: 'gagal' })
    })

    return () => pengendali.abort()
  }, [originLat, originLng, terpilih, asal])

  // Titik asal GPS berdiri sendiri, tidak menunggu ada kos tujuan: pengunjung
  // yang membuka halaman kampus tanpa kos berkoordinat tetap perlu melihat di
  // mana lokasinya berada.
  useEffect(() => {
    const peta = petaRef.current
    const lapisan = lapisanRef.current
    if (!peta || !lapisan) return

    lapisan.asal.clearLayers()

    if (asal === 'gps' && gps) {
      L.circleMarker(gps, {
        radius: 7,
        color: '#ffffff',
        weight: 3,
        fillColor: '#2b8cb8',
        fillOpacity: 1,
      })
        .bindTooltip(teks.originGpsLabel, { direction: 'top', offset: [0, -8] })
        .addTo(lapisan.asal)
    }

    // Tanpa kos tujuan, rute tidak mengatur tampilan peta. Saat asal diganti
    // ke GPS, arahkan peta ke lokasi pengunjung; saat kembali ke kampus,
    // kembalikan ke bingkai lingkaran radius.
    if (terpilih) return

    if (asal === 'gps' && gps) {
      peta.setView(gps, 14, { animate: false })
      return
    }

    const radius = L.latLng(posisiKampus).toBounds(radiusKm * 2000)
    peta.fitBounds(radius, { padding: [16, 16], maxZoom: 15, animate: false })
  }, [
    asal,
    gps,
    terpilih,
    teks.originGpsLabel,
    posisiKampus[0],
    posisiKampus[1],
    radiusKm,
  ])

  // Garis rute, atau garis lurus putus-putus bila layanan rute gagal.
  useEffect(() => {
    const peta = petaRef.current
    const lapisan = lapisanRef.current
    if (!peta || !lapisan) return

    lapisan.rute.clearLayers()
    if (!terpilih) return

    const asalTitik: Titik = [originLat, originLng]

    if (rute.tahap === 'siap') {
      const points = rute.rute.points.filter(adalahTitik)
      if (points.length >= 2) {
        L.polyline(points, {
          color: WARNA_RUTE,
          weight: 5,
          opacity: 0.9,
          lineJoin: 'round',
        }).addTo(lapisan.rute)
        peta.fitBounds(L.latLngBounds(points).pad(0.12), { maxZoom: 16, animate: false })
        return
      }
    }

    if (rute.tahap === 'gagal') {
      L.polyline([asalTitik, terpilih.posisi], {
        color: WARNA_GAGAL,
        weight: 2.5,
        opacity: 0.9,
        dashArray: '6 8',
      }).addTo(lapisan.rute)
      peta.fitBounds(L.latLngBounds([asalTitik, terpilih.posisi]).pad(0.2), {
        maxZoom: 15,
        animate: false,
      })
    }
  }, [rute, terpilih, originLat, originLng])

  const pilihKampus = (): void => {
    tokenGpsRef.current += 1
    setGpsLoading(false)
    setGpsError(null)
    setAsal('kampus')
  }

  const pilihGps = (): void => {
    setGpsError(null)

    if (gps) {
      setAsal('gps')
      return
    }

    if (!('geolocation' in navigator)) {
      setGpsError(teks.locationUnsupported)
      return
    }

    const token = ++tokenGpsRef.current
    setGpsLoading(true)

    navigator.geolocation.getCurrentPosition(
      (posisi) => {
        if (tokenGpsRef.current !== token) return
        const titik = posisiDari({
          latitude: posisi.coords.latitude,
          longitude: posisi.coords.longitude,
        })
        setGpsLoading(false)
        if (!titik) {
          setGpsError(teks.locationUnreadable)
          return
        }
        setGps(titik)
        setAsal('gps')
      },
      (galat) => {
        if (tokenGpsRef.current !== token) return
        setGpsLoading(false)
        setGpsError(galat.code === 1 ? teks.locationDenied : teks.locationUnreadable)
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 },
    )
  }

  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
        {teks.eyebrow}
      </p>
      <h2 className="mt-2 text-balance font-heading text-[clamp(1.5rem,3vw,2.1rem)] font-semibold leading-[1.1] tracking-[-0.03em]">
        {fill(teks.title, { radius: radiusKm })}
      </h2>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
        {fill(teks.description, { radius: radiusKm })}
      </p>

      <div className="mt-6 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="grid gap-4 lg:grid-cols-[auto_1fr] lg:items-end">
          <fieldset>
            <legend className="text-xs font-semibold text-foreground">{teks.originLabel}</legend>
            <div className="mt-2 inline-flex rounded-xl border border-border bg-background p-1">
              <button
                type="button"
                aria-pressed={asal === 'kampus'}
                onClick={pilihKampus}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors',
                  asal === 'kampus'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <GraduationCap className="size-3.5" aria-hidden="true" />
                {teks.originCampus}
              </button>
              <button
                type="button"
                aria-pressed={asal === 'gps'}
                onClick={pilihGps}
                disabled={gpsLoading}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors disabled:opacity-70',
                  asal === 'gps'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {gpsLoading ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <LocateFixed className="size-3.5" aria-hidden="true" />
                )}
                {gpsLoading ? teks.locating : teks.originGps}
              </button>
            </div>
          </fieldset>

          <div className="min-w-0">
            <label
              htmlFor="peta-kos-tujuan"
              className="text-xs font-semibold text-foreground"
            >
              {teks.destinationLabel}
            </label>
            <select
              id="peta-kos-tujuan"
              value={selectedId ?? ''}
              onChange={(event) => setSelectedId(event.target.value || null)}
              disabled={bertitik.length === 0}
              className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none disabled:opacity-60"
            >
              {bertitik.length === 0 && <option value="">{teks.noMappable}</option>}
              {bertitik.map(({ item }) => (
                <option key={item.id} value={item.id}>
                  {item.distanceKm !== null
                    ? `${item.name} — ${formatJarak(item.distanceKm, locale)}`
                    : item.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {gpsError && (
          <p role="alert" className="mt-3 text-xs leading-relaxed text-destructive">
            {gpsError}
          </p>
        )}

        <div className="mt-4">
          {/* isolate mengurung z-index internal Leaflet (pane 400, kontrol
              1000) di dalam peta, supaya peta tidak menimpa navbar sticky
              (z-40) saat halaman digulir. */}
          <div
            ref={wadahRef}
            role="region"
            aria-label={fill(teks.mapAria, { campus: namaKampus, radius: radiusKm })}
            className="relative isolate z-0 h-80 w-full overflow-hidden rounded-2xl border border-border bg-muted sm:h-[26rem]"
          />
        </div>

        <div
          role="status"
          aria-live="polite"
          className="mt-4 rounded-xl border border-border bg-background/60 p-4 text-sm leading-relaxed"
        >
          {terpilih === null ? (
            <p className="text-muted-foreground">
              {bertitik.length === 0
                ? asal === 'gps' && gps
                  ? teks.gpsNoKos
                  : teks.noMapPoints
                : teks.routePrompt}
            </p>
          ) : rute.tahap === 'memuat' ? (
            <p className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden="true" />
              {fill(teks.routeLoading, { destination: terpilih.item.name })}
            </p>
          ) : rute.tahap === 'siap' ? (
            <>
              <p className="font-semibold text-foreground">
                {fill(teks.routeReady, {
                  origin: labelAsal,
                  destination: terpilih.item.name,
                })}
              </p>
              <p className="mt-1 text-muted-foreground">
                {fill(teks.routeMetrics, {
                  distance: formatJarak(rute.rute.distanceKm, locale),
                  minutes: formatNumber(rute.rute.durationMinutes, locale),
                })}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{teks.routeNote}</p>
              {terpilih.item.distanceKm !== null && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {fill(teks.routeStraight, {
                    campus: namaKampus,
                    distance: formatJarak(terpilih.item.distanceKm, locale),
                  })}
                </p>
              )}
              <Link
                href={`/kos/${encodeURIComponent(terpilih.item.slug)}`}
                className="mt-2 inline-block text-xs font-semibold text-primary underline"
              >
                {teks.viewDetail}
              </Link>
            </>
          ) : rute.tahap === 'gagal' ? (
            <>
              <p className="font-semibold text-foreground">
                {fill(teks.routeFailedTitle, {
                  origin: labelAsal,
                  destination: terpilih.item.name,
                })}
              </p>
              <p className="mt-1 text-muted-foreground">{teks.routeFailedText}</p>
              {terpilih.item.distanceKm !== null && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {fill(teks.routeStraight, {
                    campus: namaKampus,
                    distance: formatJarak(terpilih.item.distanceKm, locale),
                  })}
                </p>
              )}
              <Link
                href={`/kos/${encodeURIComponent(terpilih.item.slug)}`}
                className="mt-2 inline-block text-xs font-semibold text-primary underline"
              >
                {teks.viewDetail}
              </Link>
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}
