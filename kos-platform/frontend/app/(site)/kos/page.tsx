import type { Metadata } from 'next'
import { Suspense } from 'react'
import { KosFilters, type KosFilterState } from '@/components/kos/kos-filters'
import { KosMapLazy } from '@/components/kos/kos-map-lazy'
import { TombolSimpanPencarian } from '@/components/kos/tombol-simpan-pencarian'
import { Pagination } from '@/components/pagination'
import { PropertyCard } from '@/components/property-card'
import { JudulHalaman, Seksi } from '@/components/site/kerangka'
import { fetchProperties } from '@/lib/api'
import { dictionaries, fill, type Locale } from '@/lib/i18n'
import { getLocale } from '@/lib/i18n-server'

export const metadata: Metadata = {
  title: 'Cari Kos',
  description:
    'Cari kos berdasarkan kota, kecamatan, rentang harga, tipe kamar, dan fasilitas, dengan estimasi biaya dan status ketersediaan yang jelas.',
}

type SearchParams = Record<string, string | string[] | undefined>

const first = (value: string | string[] | undefined): string => {
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
}

const toInt = (value: string): number | undefined => {
  if (!value) return undefined
  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined
}

interface KosQuery {
  q: string
  city: string
  district: string
  type: string
  bathroom: string
  minPrice: string
  maxPrice: string
  facilities: string[]
  sort: string
  page: number
}

/** Kerangka kartu selama daftar hasil diambil dari API. */
function KosResultsSkeleton() {
  return (
    <div>
      <div className="h-4 w-56 animate-pulse rounded bg-muted" />
      <div className="mt-5 h-72 animate-pulse rounded-2xl bg-muted sm:h-96" />
      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-72 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    </div>
  )
}

async function KosResults({ query, locale }: { query: KosQuery; locale: Locale }) {
  const dict = dictionaries[locale]
  const result = await fetchProperties({
    q: query.q || undefined,
    city: query.city || undefined,
    district: query.district || undefined,
    type: query.type || undefined,
    bathroomType: query.bathroom || undefined,
    minPrice: toInt(query.minPrice),
    maxPrice: toInt(query.maxPrice),
    facilities: query.facilities.length > 0 ? query.facilities.join(',') : undefined,
    sort: query.sort,
    page: query.page,
    limit: 9,
  })

  if (result === null) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
        <p className="text-sm font-semibold text-foreground">{dict.kosSearch.loadErrorTitle}</p>
        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted-foreground">
          {dict.kosSearch.loadErrorText}
        </p>
      </div>
    )
  }

  if (result.items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
        <p className="text-sm font-semibold text-foreground">{dict.kosSearch.emptyTitle}</p>
        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted-foreground">
          {dict.kosSearch.emptyText}
        </p>
      </div>
    )
  }

  const queryForUrl: Record<string, string> = {}
  if (query.q) queryForUrl.q = query.q
  if (query.city) queryForUrl.city = query.city
  if (query.district) queryForUrl.district = query.district
  if (query.type) queryForUrl.type = query.type
  if (query.bathroom) queryForUrl.bathroom = query.bathroom
  if (query.minPrice) queryForUrl.minPrice = query.minPrice
  if (query.maxPrice) queryForUrl.maxPrice = query.maxPrice
  if (query.facilities.length > 0) queryForUrl.facilities = query.facilities.join(',')
  if (query.sort !== 'newest') queryForUrl.sort = query.sort

  return (
    <>
      <p className="text-sm text-muted-foreground">
        {fill(dict.kosSearch.showing, { shown: result.items.length, total: result.meta.total })}
      </p>

      <div className="mt-5">
        <KosMapLazy items={result.items} />
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {result.items.map((property) => (
          <PropertyCard key={property.id} property={property} locale={locale} />
        ))}
      </div>

      <Pagination
        basePath="/kos"
        query={queryForUrl}
        page={result.meta.page}
        totalPages={result.meta.totalPages}
      />
    </>
  )
}

/**
 * Halaman cari kos.
 *
 * Filter tampil sebagai satu bagian utuh tepat di bawah judul, bukan kolom
 * sempit di samping hasil: pilihan filter adalah hal pertama yang dicari
 * pengunjung, sementara kolom samping memaksa kartu kos berdesakan di ruang
 * yang tersisa.
 */
export default async function KosPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const locale = await getLocale()
  const dict = dictionaries[locale]
  const sp = await searchParams
  const facilitiesParam = first(sp.facilities)

  const query: KosQuery = {
    q: first(sp.q),
    city: first(sp.city),
    district: first(sp.district),
    type: first(sp.type),
    bathroom: first(sp.bathroom),
    minPrice: first(sp.minPrice),
    maxPrice: first(sp.maxPrice),
    facilities: facilitiesParam ? facilitiesParam.split(',').filter(Boolean) : [],
    sort: first(sp.sort) || 'newest',
    page: toInt(first(sp.page)) ?? 1,
  }

  const initial: KosFilterState = {
    q: query.q,
    city: query.city,
    district: query.district,
    type: query.type,
    bathroom: query.bathroom,
    minPrice: query.minPrice,
    maxPrice: query.maxPrice,
    facilities: query.facilities,
    sort: query.sort,
  }

  /**
   * Penyaring yang sedang berlaku, dalam bentuk yang disimpan.
   *
   * Diambil dari alamat halaman, bukan dari isian formulir yang belum
   * diterapkan: yang disimpan harus penyaring yang benar-benar sedang menyaring
   * hasil, karena itulah yang dicocokkan saat ada kos baru.
   */
  const penyaring: Record<string, string | number | undefined> = {
    q: query.q || undefined,
    city: query.city || undefined,
    district: query.district || undefined,
    type: query.type || undefined,
    // Kuncinya memakai nama kueri halaman ini (`bathroom`), bukan nama yang
    // dipakai API (`bathroomType`): yang disimpan harus bisa dipasang kembali ke
    // alamat halaman apa adanya, dan halaman inilah yang menerjemahkannya saat
    // memanggil API.
    bathroom: query.bathroom || undefined,
    minPrice: query.minPrice ? Number(query.minPrice) : undefined,
    maxPrice: query.maxPrice ? Number(query.maxPrice) : undefined,
    facilities: query.facilities.length > 0 ? query.facilities.join(',') : undefined,
  }

  const adaPenyaring = Object.values(penyaring).some(
    (nilai) => nilai !== undefined && nilai !== '',
  )

  return (
    <>
      <Seksi garis={false}>
        <JudulHalaman
          eyebrow={dict.kosSearch.eyebrow}
          title={dict.kosSearch.title}
          description={dict.kosSearch.description}
        />

        <div className="mt-8">
          {/* key dari nilai awal: isian formulirnya tak terkendali
              (defaultValue), yang hanya dibaca saat dipasang. Tanpa key,
              navigasi Back/Forward ke URL filter lain memakai ulang
              komponen yang sama dan isiannya tetap menampilkan nilai
              sebelumnya, tidak sesuai alamat halaman. */}
          <KosFilters key={JSON.stringify(initial)} initial={initial} />
        </div>

        {/* Simpan pencarian diletakkan tepat di bawah penyaringnya: yang
            disimpan adalah penyaring yang sedang berlaku, dan memisahkannya ke
            halaman lain memaksa penyaringnya disusun ulang di sana. */}
        <div className="mt-6">
          <TombolSimpanPencarian filters={penyaring} adaIsi={adaPenyaring} />
        </div>
      </Seksi>

      <Seksi>
        {/*
          Skeleton pemuatan dipasang lewat Suspense di sini, bukan lewat
          loading.tsx: loading.tsx pada segmen /kos juga membungkus rute
          anaknya (/kos/[slug]), dan shell yang sudah ter-flush membuat
          halaman "tidak ditemukan" berstatus 200, bukan 404.
        */}
        <Suspense fallback={<KosResultsSkeleton />}>
          <KosResults query={query} locale={locale} />
        </Suspense>
      </Seksi>
    </>
  )
}
