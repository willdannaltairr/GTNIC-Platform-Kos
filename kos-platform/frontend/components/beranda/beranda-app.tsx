'use client'

import { useEffect, useState } from 'react'
import { BerandaSearch } from '@/components/beranda/beranda-search'
import { CampusSection } from '@/components/beranda/campus-section'
import { NearbySection } from '@/components/beranda/nearby-section'
import { PopularAreasSection } from '@/components/beranda/popular-areas-section'
import { RuteSection } from '@/components/beranda/rute-section'
import { TypeSection } from '@/components/beranda/type-section'
import { JudulHalaman, Seksi } from '@/components/site/kerangka'
import { useLanguage } from '@/components/language/language-provider'
import { fetchCampuses, fetchRegions, type CampusPlace, type RegionPlace } from '@/lib/api'
import { publicDict } from '@/lib/i18n-public'

/** Kerangka kartu selama daftar kampus dan wilayah diambil dari API. */
function KartuSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="h-72 animate-pulse rounded-2xl bg-muted" />
      ))}
    </div>
  )
}

/**
 * Isi beranda aplikasi, dipasang hanya sesudah gerbang sesi meloloskan
 * pengunjung.
 *
 * Kampus dan wilayah diambil di sini, di klien, bukan di server component
 * halaman: halaman yang dibungkus PenjagaSesi tetap me-render anak
 * server-nya di server saat gerbang masih memeriksa sesi, jadi pengambilan
 * data di halaman selalu berjalan — termasuk untuk tamu yang sedetik lagi
 * akan dialihkan ke halaman masuk. Dengan pengambilan di komponen ini,
 * permintaan itu tidak pernah terjadi untuk tamu.
 *
 * Daftar kampus dan wilayah diambil sekali di sini karena dua bagian
 * memakainya: filter rute butuh keduanya sebagai pilihan titik, dan bagian
 * kampus/area menampilkannya. Satu pengambilan, dua pemakaian — sama seperti
 * sebelumnya, hanya tempatnya yang pindah ke sesudah gerbang.
 */
export function BerandaApp() {
  const { locale } = useLanguage()
  const t = publicDict[locale].beranda
  const [campuses, setCampuses] = useState<CampusPlace[] | null>(null)
  const [regions, setRegions] = useState<RegionPlace[] | null>(null)

  useEffect(() => {
    let aktif = true

    Promise.all([fetchCampuses({ limit: 12 }), fetchRegions(12)]).then(([kampus, wilayah]) => {
      if (!aktif) return
      setCampuses(kampus ?? [])
      setRegions(wilayah ?? [])
    })

    return () => {
      aktif = false
    }
  }, [])

  const dataSiap = campuses !== null && regions !== null

  return (
    <>
      <Seksi garis={false}>
        <JudulHalaman eyebrow={t.eyebrow} title={t.title} description={t.description} />

        <div className="mt-8">
          <BerandaSearch />
        </div>
      </Seksi>

      <NearbySection />

      {dataSiap ? (
        <>
          <RuteSection campuses={campuses} regions={regions} />

          <TypeSection
            type="KOS_PUTRA"
            title={t.putraTitle}
            description={t.putraDescription}
            href="/kos?type=KOS_PUTRA"
            locale={locale}
          />

          <TypeSection
            type="KOS_PUTRI"
            title={t.putriTitle}
            description={t.putriDescription}
            href="/kos?type=KOS_PUTRI"
            locale={locale}
          />

          <PopularAreasSection regions={regions} locale={locale} />

          <CampusSection campuses={campuses} locale={locale} />
        </>
      ) : (
        <Seksi>
          <KartuSkeleton />
        </Seksi>
      )}
    </>
  )
}
