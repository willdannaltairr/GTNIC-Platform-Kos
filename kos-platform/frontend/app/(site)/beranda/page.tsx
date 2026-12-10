import type { Metadata } from 'next'
import { Suspense } from 'react'
import { BerandaSearch } from '@/components/beranda/beranda-search'
import { NearbySection } from '@/components/beranda/nearby-section'
import { RuteSection } from '@/components/beranda/rute-section'
import { TypeSection } from '@/components/beranda/type-section'
import { PopularAreasSection } from '@/components/beranda/popular-areas-section'
import { CampusSection } from '@/components/beranda/campus-section'
import { PenjagaSesi } from '@/components/session/penjaga-sesi'
import { fetchCampuses, fetchRegions } from '@/lib/api'
import { JudulHalaman, Seksi } from '@/components/site/kerangka'
import { getLocale } from '@/lib/i18n-server'
import { publicDict } from '@/lib/i18n-public'

export async function generateMetadata(): Promise<Metadata> {
  const t = publicDict[await getLocale()].beranda

  return {
    title: t.metaTitle,
    description: t.metaDescription,
  }
}

/** Kerangka tiga kartu selama daftar rekomendasi diambil dari API. */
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
 * Beranda aplikasi, halaman pertama setelah pengunjung masuk ke platform.
 *
 * Berbeda dari landing page: di sini navigasinya navbar aplikasi, isinya
 * langsung rekomendasi yang bergantung pada lokasi alih-alih cerita tentang
 * produk, dan tiap bagiannya berdiri sebagai pita sendiri yang dipisahkan garis
 * tipis. Karena itu "Beranda" di navbar menunjuk ke sini, bukan ke landing
 * page: pengunjung yang sudah berada di dalam platform tidak dilempar balik ke
 * halaman pemasaran setiap kali menekan menu pertama.
 *
 * Tiap bagian memakai `Seksi` dari `components/site/kerangka.tsx` yang sudah
 * membawa wadah dan jarak tepinya sendiri, sehingga bagiannya disusun sebagai
 * sederet pita dan bukan sebagai blok-blok di dalam satu wadah panjang.
 */
export default async function BerandaPage() {
  const locale = await getLocale()
  const t = publicDict[locale].beranda

  // Diambil di sini, bukan di masing-masing bagian, karena dua bagian memakai
  // daftar yang sama: filter rute butuh keduanya sebagai pilihan titik, dan
  // bagian kampus menampilkannya. Satu pengambilan, dua pemakaian.
  const [campuses, regions] = await Promise.all([fetchCampuses({ limit: 12 }), fetchRegions(12)])

  return (
    // Beranda aplikasi adalah halaman pertama *setelah masuk* — berbeda dari
    // halaman publik lain di grup ini yang terbuka untuk tamu. Gerbangnya
    // dipasang di sini, bukan di layout grup, supaya /kos tetap bisa dibuka
    // tanpa akun.
    <PenjagaSesi>
      <Seksi garis={false}>
        <JudulHalaman
          eyebrow={t.eyebrow}
          title={t.title}
          description={t.description}
        />

        <div className="mt-8">
          <BerandaSearch />
        </div>
      </Seksi>

      <NearbySection />

      <RuteSection campuses={campuses ?? []} regions={regions ?? []} />

      <Suspense fallback={<Seksi><KartuSkeleton /></Seksi>}>
        <TypeSection
          type="KOS_PUTRA"
          title={t.putraTitle}
          description={t.putraDescription}
          href="/kos?type=KOS_PUTRA"
          locale={locale}
        />
      </Suspense>

      <Suspense fallback={<Seksi><KartuSkeleton /></Seksi>}>
        <TypeSection
          type="KOS_PUTRI"
          title={t.putriTitle}
          description={t.putriDescription}
          href="/kos?type=KOS_PUTRI"
          locale={locale}
        />
      </Suspense>

      <PopularAreasSection regions={regions ?? []} locale={locale} />

      <CampusSection campuses={campuses ?? []} locale={locale} />
    </PenjagaSesi>
  )
}
