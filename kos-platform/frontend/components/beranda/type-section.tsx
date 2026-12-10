import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { PropertyCard } from '@/components/property-card'
import { JudulSeksi, Seksi } from '@/components/site/kerangka'
import { fetchProperties } from '@/lib/api'
import { fill, type Locale } from '@/lib/i18n'
import { publicDict } from '@/lib/i18n-public'

/**
 * Satu baris rekomendasi untuk satu tipe kos.
 *
 * Dipakai dua kali di beranda, kos putra dan kos putri, dengan penyaring
 * tipe yang berbeda. Dibuat satu komponen supaya keduanya tidak pernah
 * berbeda perilaku hanya karena ditulis dua kali.
 *
 * Bila API tidak dapat dihubungi, bagian ini menyebutkan keadaannya alih-alih
 * menyembunyikan diri: bagian yang hilang tanpa penjelasan membuat pengunjung
 * mengira platformnya memang tidak punya kos tipe itu.
 */
export async function TypeSection({
  type,
  title,
  description,
  href,
  locale = 'id',
}: {
  type: 'KOS_PUTRA' | 'KOS_PUTRI'
  title: string
  description: string
  href: string
  locale?: Locale
}) {
  const t = publicDict[locale].typeSection
  const hasil = await fetchProperties({ type, sort: 'newest', limit: 3 })

  return (
    <Seksi id={`tipe-${type}`}>
      <JudulSeksi
        id={`tipe-${type}`}
        eyebrow={t.eyebrow}
        title={title}
        description={description}
        aksi={
          <Link
            href={href}
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary-strong"
          >
            {t.viewAll}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        }
      />

      {hasil && hasil.items.length > 0 ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {hasil.items.map((property) => (
            <PropertyCard key={property.id} property={property} locale={locale} />
          ))}
        </div>
      ) : (
        <p className="mt-8 rounded-2xl border border-dashed border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground">
          {hasil === null
            ? t.loadError
            : fill(t.empty, { title: title.toLowerCase() })}
        </p>
      )}
    </Seksi>
  )
}
