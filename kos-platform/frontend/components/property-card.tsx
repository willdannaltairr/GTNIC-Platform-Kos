import Image from 'next/image'
import Link from 'next/link'
import { BedDouble, MapPin, Navigation, Users } from 'lucide-react'
import { TombolBandingkan } from '@/components/kos/tombol-bandingkan'
import { cn } from '@/lib/utils'
import type { PropertyListItem } from '@/lib/api'
import {
  COST_CONFIDENCE_CLASS,
  formatJarak,
  formatLastConfirmed,
  formatRupiah,
} from '@/lib/format'
import {
  costConfidenceLabel,
  dictionaries,
  fill,
  propertyTypeLabel,
  type Locale,
} from '@/lib/i18n'

/**
 * Kartu properti untuk daftar pencarian dan rekomendasi di beranda.
 * Semua angka berasal dari API, tidak ada nilai yang di-hardcode.
 *
 * `gated` dipakai oleh rekomendasi di landing page: di sana kartu belum boleh
 * membuka detail properti, karena pengunjung belum tentu punya akun. Kartu di
 * halaman /kos tidak memakai ini, di sana pengunjung memang sudah masuk.
 *
 * Jarak hanya muncul bila API mengirimkannya, yaitu ketika pencarian menyertakan
 * titik koordinat. Di halaman /kos tanpa koordinat, kartunya sama seperti dulu.
 */
export function PropertyCard({
  property,
  gated = false,
  jarakDari = 'lokasi Anda',
  alasan = [],
  locale = 'id',
}: {
  property: PropertyListItem
  gated?: boolean
  /**
   * Bahasa kartu. Halaman pencarian yang sudah dilokalkan meneruskannya dari
   * cookie; pemanggil lama yang belum dilokalkan tetap Indonesia lewat bawaan.
   */
  locale?: Locale
  /** Sebutan titik yang jadi acuan `distanceKm`, mis. "tujuan" atau "kampus". */
  jarakDari?: string
  /**
   * Alasan kos ini muncul di daftar rekomendasi, diisi server.
   *
   * Kosong di daftar pencarian biasa, dan kartunya tidak menampilkan apa pun
   * untuk itu: baris "alasan" yang kosong terbaca sebagai bagian yang gagal
   * dimuat, bukan sebagai bagian yang memang tidak berlaku di sana.
   */
  alasan?: string[]
}) {
  const dict = dictionaries[locale]
  const available = property.availableRooms
  const total = property.totalRooms
  const bathroom =
    property.bathroomTypes.length === 1
      ? property.bathroomTypes[0] === 'private'
        ? dict.property.bathroomPrivate
        : dict.property.bathroomShared
      : property.bathroomTypes.length > 1
        ? dict.property.bathroomBoth
        : dict.property.bathroomUnset

  // Sebutan titik acuan datang dari pemanggil dalam Bahasa Indonesia; dalam
  // mode Inggris padanannya diterjemahkan di sini, bukan mengubah kontrak
  // prop yang dipakai halaman kampus dan rekomendasi.
  const referenceLabel =
    locale === 'en' && jarakDari === 'lokasi Anda'
      ? 'your location'
      : locale === 'en' && jarakDari === 'kampus'
        ? 'campus'
        : locale === 'en' && jarakDari === 'tujuan'
          ? 'destination'
          : jarakDari

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-md">
      <Link
        href={gated ? '/masuk' : `/kos/${property.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-muted"
      >
        {property.imageUrl ? (
          <Image
            src={property.imageUrl}
            alt={property.imageAlt}
            fill
            sizes="(max-width: 768px) 100vw, 360px"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <span className="grid h-full place-items-center text-sm text-muted-foreground">
            {dict.property.photoUnavailable}
          </span>
        )}

        <span className="absolute left-3 top-3 rounded-full bg-background/95 px-2.5 py-1 text-[11px] font-medium text-foreground ring-1 ring-border">
          {propertyTypeLabel(property.propertyType, locale)}
        </span>

        {property.distanceKm !== null && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-primary/95 px-2.5 py-1 text-[11px] font-semibold text-primary-foreground">
            <Navigation className="size-3 shrink-0" aria-hidden="true" />
            {formatJarak(property.distanceKm, locale)}
          </span>
        )}
      </Link>

      {/* Dua tombol tanda disatukan dalam satu kolom, bukan ditempatkan satu
          per satu: menumpuknya dengan posisi absolut terpisah membuat
          jaraknya harus dihitung ulang setiap kali salah satunya berubah.
          Keduanya juga di luar tautan kartu — tombol di dalam <a> akan ikut
          membuka halaman properti setiap kali ditekan. */}
      {!gated && (
        <div
          className={cn(
            'absolute right-3 z-10 flex flex-col gap-2',
            property.distanceKm !== null ? 'top-12' : 'top-3',
          )}
        >
          <TombolBandingkan slug={property.slug} />
        </div>
      )}

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="line-clamp-1 text-base font-semibold tracking-tight">{property.name}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="line-clamp-1">
              {property.district}, {property.city}
            </span>
          </p>
        </div>

        {property.distanceKm !== null && (
          <p className="text-xs font-medium text-primary">
            {fill(dict.property.fromReference, {
              distance: formatJarak(property.distanceKm, locale),
              reference: referenceLabel,
            })}
            {property.distanceFromOriginKm !== null && (
              <span className="font-normal text-muted-foreground">
                {' '}
                ·{' '}
                {fill(dict.property.fromOrigin, {
                  distance: formatJarak(property.distanceFromOriginKm, locale),
                })}
              </span>
            )}
          </p>
        )}

        {alasan.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {alasan.map((satu) => (
              <li
                key={satu}
                className="inline-flex items-center rounded-full bg-accent px-2.5 py-1 text-[11px] font-medium text-accent-foreground ring-1 ring-primary/15"
              >
                {satu}
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-[11px] text-muted-foreground">
            <BedDouble className="h-3 w-3" aria-hidden />
            {bathroom}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-[11px] text-muted-foreground">
            <Users className="h-3 w-3" aria-hidden />
            {fill(dict.property.roomsAvailable, { available, total })}
          </span>
        </div>

        <p className="text-xs leading-relaxed text-muted-foreground">
          {property.facilities.slice(0, 3).join(' · ') || dict.property.facilitiesUnset}
          {property.facilities.length > 3
            ? ` · ${fill(dict.property.moreFacilities, { count: property.facilities.length - 3 })}`
            : ''}
        </p>

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-border pt-3">
          <div>
            <p className="text-sm font-bold text-foreground">
              {formatRupiah(property.minMonthlyPrice, locale)}
              <span className="text-xs font-normal text-muted-foreground"> {dict.property.perMonth}</span>
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">{formatLastConfirmed(property.availabilityConfirmedDaysAgo, locale)}</p>
          </div>
          <span
            className={`rounded-full px-2 py-1 text-[10px] font-medium ring-1 ${
              COST_CONFIDENCE_CLASS[property.costConfidence] ?? 'bg-muted text-muted-foreground ring-border'
            }`}
          >
            {costConfidenceLabel(property.costConfidence, locale)}
          </span>
        </div>

        {property.isAvailabilityStale && (
          <p className="rounded-md bg-amber-50 px-2 py-1.5 text-[11px] leading-snug text-amber-700 ring-1 ring-amber-200">
            {dict.property.staleNotice}
          </p>
        )}
      </div>
    </article>
  )
}
