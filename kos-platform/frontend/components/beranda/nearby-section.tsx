'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Loader2, LocateFixed, MapPin, ShieldAlert } from 'lucide-react'
import { PropertyCard } from '@/components/property-card'
import { JudulSeksi, Seksi } from '@/components/site/kerangka'
import { fetchProperties, type PropertyListItem } from '@/lib/api'
import { useLanguage } from '@/components/language/language-provider'
import { fill } from '@/lib/i18n'
import { publicDict } from '@/lib/i18n-public'

/** Radius bawaan rekomendasi "sekitar saya". */
const RADIUS_KM = 15

type Keadaan =
  | { tahap: 'diam' }
  | { tahap: 'meminta' }
  | { tahap: 'memuat'; jarak: number }
  | { tahap: 'siap'; kos: PropertyListItem[]; total: number }
  | { tahap: 'kosong' }
  | { tahap: 'gagal'; pesan: string }
  | { tahap: 'ditolak' }

/**
 * Pesan galat dari Geolocation API.
 *
 * Kode 1 (ditolak) dipisahkan dari kode 2 dan 3 karena hanya yang pertama butuh
 * tindakan pengunjung, membuka setelan izin situs. Dua sisanya soal sinyal dan
 * biasanya berhasil kalau dicoba lagi di tempat lain; menyuruh orang membuka
 * setelan untuk keduanya hanya membuang waktunya.
 */
const pesanGalat = (
  error: GeolocationPositionError,
  locale: 'id' | 'en',
): string => {
  const t = publicDict[locale].nearby
  if (error.code === error.PERMISSION_DENIED) return 'ditolak'
  if (error.code === error.POSITION_UNAVAILABLE) {
    return t.locUnavailable
  }
  return t.locTimeout
}

/**
 * Rekomendasi kos terdekat berdasarkan lokasi perangkat.
 *
 * Izin lokasi tidak pernah diminta otomatis saat halaman dibuka: peramban
 * menampilkan kotak izin begitu saja, dan pengunjung yang belum tahu halaman
 * ini butuh apa cenderung menolaknya, penolakan itu lalu menempel untuk
 * seluruh situs. Tombolnya dulu yang ditekan, baru izinnya diminta.
 *
 * Pengecualiannya bila izin sudah pernah diberikan: di situ lokasinya langsung
 * dipakai, karena tidak ada lagi kotak yang muncul dan menunggu klik hanya
 * menambah satu langkah tanpa alasan.
 */
export function NearbySection() {
  const { locale } = useLanguage()
  const t = publicDict[locale].nearby
  const [keadaan, setKeadaan] = useState<Keadaan>({ tahap: 'diam' })

  const cari = useCallback((jarak: number): Promise<void> => {
    setKeadaan({ tahap: 'memuat', jarak })

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (posisi) => {
          const { latitude, longitude } = posisi.coords
          const hasil = await fetchProperties({
            nearLat: latitude,
            nearLng: longitude,
            maxDistanceKm: jarak,
            sort: 'distance',
            limit: 6,
          })

          if (hasil === null) {
            setKeadaan({
              tahap: 'gagal',
              pesan: publicDict[locale].nearby.listLoadError,
            })
            return resolve()
          }

          setKeadaan(
            hasil.items.length === 0
              ? { tahap: 'kosong' }
              : { tahap: 'siap', kos: hasil.items, total: hasil.meta.total },
          )
          resolve()
        },
        (error) => {
          const pesan = pesanGalat(error, locale)
          setKeadaan(pesan === 'ditolak' ? { tahap: 'ditolak' } : { tahap: 'gagal', pesan })
          resolve()
        },
        // Akurasi tinggi tidak diminta: untuk mencari kos dalam radius
        // kilometer, perkiraan dari jaringan sudah memadai, dan GPS presisi
        // tinggi membuat pengunjung menunggu lebih lama di dalam ruangan.
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 },
      )
    })
  }, [locale])

  useEffect(() => {
    if (!('permissions' in navigator)) return

    let dibatalkan = false

    navigator.permissions
      .query({ name: 'geolocation' })
      .then((status) => {
        if (!dibatalkan && status.state === 'granted') void cari(RADIUS_KM)
      })
      .catch(() => {
        // Peramban ini tidak bisa menjawab status izin; biarkan tombolnya.
      })

    return () => {
      dibatalkan = true
    }
  }, [cari])

  const memuat = keadaan.tahap === 'memuat' || keadaan.tahap === 'meminta'

  return (
    <Seksi id="sekitar-saya">
      <JudulSeksi
        id="sekitar-saya-title"
        eyebrow={t.eyebrow}
        title={t.title}
        description={fill(t.description, { radius: RADIUS_KM })}
        aksi={
          keadaan.tahap !== 'siap' && (
            <button
              type="button"
              onClick={() => void cari(RADIUS_KM)}
              disabled={memuat}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong disabled:opacity-70"
            >
              {memuat ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <LocateFixed className="size-4" aria-hidden="true" />
              )}
              {memuat ? t.locating : t.useLocation}
            </button>
          )
        }
      />

      {keadaan.tahap === 'diam' && (
        <p className="mt-5 rounded-2xl border border-dashed border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground">
          {t.idleBefore}<span className="font-medium text-foreground">{t.idleButton}</span>{t.idleAfter}
        </p>
      )}

      {keadaan.tahap === 'ditolak' && (
        <div className="mt-5 flex gap-3 rounded-2xl border border-border bg-card p-6">
          <ShieldAlert className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <div className="text-sm leading-relaxed text-muted-foreground">
            <p className="font-medium text-foreground">{t.deniedTitle}</p>
            <p className="mt-1">
              {t.deniedText}
            </p>
            <p className="mt-2">
              {t.deniedBefore}
              <Link href="/kos" className="font-medium text-primary hover:text-primary-strong">
                {t.deniedLink}
              </Link>{t.deniedAfter}
            </p>
          </div>
        </div>
      )}

      {keadaan.tahap === 'gagal' && (
        <div className="mt-5 rounded-2xl border border-dashed border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground">
          <p className="font-medium text-foreground">{t.failTitle}</p>
          <p className="mt-1">{keadaan.pesan}</p>
        </div>
      )}

      {keadaan.tahap === 'kosong' && (
        <div className="mt-5 rounded-2xl border border-dashed border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground">
          <p className="font-medium text-foreground">
            {fill(t.emptyTitle, { radius: RADIUS_KM })}
          </p>
          <p className="mt-1">
            {t.emptyBefore}
            <Link href="/kos" className="font-medium text-primary hover:text-primary-strong">
              {t.emptyLink}
            </Link>
            {t.emptyAfter}
          </p>
        </div>
      )}

      {keadaan.tahap === 'siap' && (
        <>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {keadaan.kos.map((kos) => (
              <PropertyCard key={kos.id} property={kos} locale={locale} />
            ))}
          </div>

          <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            {fill(t.readyFooter, { total: keadaan.total, radius: RADIUS_KM })}
          </p>
        </>
      )}
    </Seksi>
  )
}
