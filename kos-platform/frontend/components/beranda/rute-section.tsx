'use client'

import { useState } from 'react'
import { ArrowRight, Loader2, Navigation } from 'lucide-react'
import { PropertyCard } from '@/components/property-card'
import { JudulSeksi, Seksi } from '@/components/site/kerangka'
import { fetchProperties, type CampusPlace, type PropertyListItem, type RegionPlace } from '@/lib/api'
import { useLanguage } from '@/components/language/language-provider'
import { fill } from '@/lib/i18n'
import { publicDict } from '@/lib/i18n-public'

/** Radius di sekitar tujuan. Sepuluh km kira-kira sejauh perjalanan yang masih masuk akal ditempuh harian. */
const RADIUS_TUJUAN_KM = 10

interface Titik {
  label: string
  lat: number
  lng: number
}

type Hasil =
  | { tahap: 'diam' }
  | { tahap: 'memuat' }
  | { tahap: 'siap'; kos: PropertyListItem[]; total: number; asal: string; tujuan: string }
  | { tahap: 'kosong'; asal: string; tujuan: string }
  | { tahap: 'gagal'; pesan: string }

/**
 * Daftar titik yang bisa dipilih, digabung dari kampus dan daerah.
 *
 * Hanya titik yang punya koordinat yang ikut, tanpa koordinat, jaraknya tidak
 * bisa dihitung dan pilihannya hanya akan menghasilkan hasil kosong tanpa
 * penjelasan.
 */
const titikDari = (campuses: CampusPlace[], regions: RegionPlace[]): Titik[] => {
  const dariKampus: Titik[] = campuses
    .filter((campus) => campus.latitude !== null && campus.longitude !== null)
    .map((campus) => ({
      label: `${campus.abbreviation ?? campus.name}, ${campus.city}`,
      lat: campus.latitude as number,
      lng: campus.longitude as number,
    }))

  const dariDaerah: Titik[] = regions
    .filter((region) => region.latitude !== null && region.longitude !== null)
    .map((region) => ({
      label: region.name,
      lat: region.latitude as number,
      lng: region.longitude as number,
    }))

  return [...dariKampus, ...dariDaerah]
}

/**
 * Filter "dari lokasi mana ke lokasi mana".
 *
 * Asal dan tujuan dipisah karena keduanya menjawab pertanyaan berbeda: yang
 * dicari adalah kos di dekat TUJUAN (kampus atau kantor), sedangkan jarak dari
 * ASAL dipakai untuk menimbang seberapa jauh perpindahannya. Menggabungkan
 * keduanya menjadi satu titik akan menghilangkan salah satu jawabannya.
 *
 * Asal boleh berupa lokasi perangkat saat ini; kalau pengunjung belum pindah,
 * titik itulah yang paling dekat dengan kenyataannya.
 */
export function RuteSection({
  campuses,
  regions,
}: {
  campuses: CampusPlace[]
  regions: RegionPlace[]
}) {
  const { locale } = useLanguage()
  const t = publicDict[locale].rute
  const titik = titikDari(campuses, regions)

  const [asalKey, setAsalKey] = useState('gps')
  const [tujuanIndex, setTujuanIndex] = useState(titik.length > 0 ? '0' : '')
  const [hasil, setHasil] = useState<Hasil>({ tahap: 'diam' })

  const tujuanTerpilih = tujuanIndex === '' ? null : titik[Number(tujuanIndex)] ?? null

  /** Titik asal: GPS bila dipilih, selain itu dari daftar daerah/kampus. */
  const ambilAsal = (): Promise<{ titik: Titik } | { galat: string }> =>
    new Promise((resolve) => {
      if (asalKey !== 'gps') {
        const dipilih = titik[Number(asalKey)]
        return resolve(dipilih ? { titik: dipilih } : { galat: t.originUnrecognized })
      }

      if (!('geolocation' in navigator)) {
        return resolve({ galat: t.browserNoLocation })
      }

      navigator.geolocation.getCurrentPosition(
        (posisi) =>
          resolve({
            titik: {
              label: t.currentLocationLabel,
              lat: posisi.coords.latitude,
              lng: posisi.coords.longitude,
            },
          }),
        () =>
          resolve({
            galat: t.locationUnreadable,
          }),
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 },
      )
    })

  const cari = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()

    if (!tujuanTerpilih) {
      setHasil({ tahap: 'gagal', pesan: t.pickDestinationFirst })
      return
    }

    setHasil({ tahap: 'memuat' })

    const asal = await ambilAsal()
    if ('galat' in asal) {
      setHasil({ tahap: 'gagal', pesan: asal.galat })
      return
    }

    // Kos dicari di sekitar TUJUAN, lalu diurutkan dari yang paling dekat
    // dengan tujuan itu. Titik asal dikirim terpisah supaya tiap kartu juga
    // bisa menyebut jaraknya dari sana.
    const data = await fetchProperties({
      nearLat: tujuanTerpilih.lat,
      nearLng: tujuanTerpilih.lng,
      maxDistanceKm: RADIUS_TUJUAN_KM,
      originLat: asal.titik.lat,
      originLng: asal.titik.lng,
      sort: 'distance',
      limit: 6,
    })

    if (data === null) {
      setHasil({
        tahap: 'gagal',
        pesan: t.listLoadError,
      })
      return
    }

    const bersama = { asal: asal.titik.label, tujuan: tujuanTerpilih.label }

    setHasil(
      data.items.length === 0
        ? { tahap: 'kosong', ...bersama }
        : { tahap: 'siap', kos: data.items, total: data.meta.total, ...bersama },
    )
  }

  const memuat = hasil.tahap === 'memuat'

  return (
    <Seksi id="rute">
      <JudulSeksi
        id="rute-title"
        eyebrow={t.eyebrow}
        title={t.title}
        description={fill(t.description, { radius: RADIUS_TUJUAN_KM })}
      />

      <form
        onSubmit={cari}
        className="mt-5 grid gap-4 rounded-2xl border border-border bg-card p-5 sm:p-6 lg:grid-cols-[1fr_auto_1fr_auto] lg:items-end"
      >
        <div>
          <label htmlFor="rute-asal" className="text-sm font-semibold text-foreground">
            {t.fromLabel}
          </label>
          <select
            id="rute-asal"
            value={asalKey}
            onChange={(event) => setAsalKey(event.target.value)}
            className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none"
          >
            <option value="gps">{t.currentLocationOption}</option>
            {titik.map((item, index) => (
              <option key={`asal-${item.label}-${index}`} value={String(index)}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <ArrowRight
          className="hidden size-5 shrink-0 text-muted-foreground lg:mb-3 lg:block"
          aria-hidden="true"
        />

        <div>
          <label htmlFor="rute-tujuan" className="text-sm font-semibold text-foreground">
            {t.toLabel}
          </label>
          <select
            id="rute-tujuan"
            value={tujuanIndex}
            onChange={(event) => setTujuanIndex(event.target.value)}
            disabled={titik.length === 0}
            className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none disabled:opacity-60"
          >
            {titik.length === 0 && <option value="">{t.noDestination}</option>}
            {titik.map((item, index) => (
              <option key={`tujuan-${item.label}-${index}`} value={String(index)}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={memuat || !tujuanTerpilih}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong disabled:opacity-70 lg:mb-0"
        >
          {memuat ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Navigation className="size-4" aria-hidden="true" />
          )}
          {memuat ? t.searching : t.searchButton}
        </button>
      </form>

      {hasil.tahap === 'gagal' && (
        <p className="mt-4 rounded-2xl border border-dashed border-border bg-card p-5 text-sm leading-relaxed text-muted-foreground">
          {hasil.pesan}
        </p>
      )}

      {hasil.tahap === 'kosong' && (
        <p className="mt-4 rounded-2xl border border-dashed border-border bg-card p-5 text-sm leading-relaxed text-muted-foreground">
          {fill(t.emptyBefore, { radius: RADIUS_TUJUAN_KM })}
          <span className="font-medium text-foreground">{hasil.tujuan}</span>{t.emptyAfter}
        </p>
      )}

      {hasil.tahap === 'siap' && (
        <>
          <p className="mt-4 text-sm text-muted-foreground">
            {t.summaryBefore}<span className="font-medium text-foreground">{hasil.asal}</span>{t.summaryMid}
            <span className="font-medium text-foreground">{hasil.tujuan}</span>
            {fill(t.summaryAfter, { total: hasil.total, radius: RADIUS_TUJUAN_KM })}
          </p>

          <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {hasil.kos.map((kos) => (
              <PropertyCard key={kos.id} property={kos} jarakDari="tujuan" locale={locale} />
            ))}
          </div>
        </>
      )}
    </Seksi>
  )
}
