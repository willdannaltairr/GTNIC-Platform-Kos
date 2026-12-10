import type { Metadata } from 'next'

import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Bath, Home, Maximize, Ruler, Users } from 'lucide-react'
import { RoomGallery } from '@/components/kos/room-gallery'
import { RoomBookingActions } from '@/components/kos/room-booking-actions'
import { UlasanKamar } from '@/components/kos/ulasan-kamar'
import { fetchRoom, fetchRoomsBySlug } from '@/lib/rooms'
import { fetchProperty } from '@/lib/api'
import { fetchUlasanProperti } from '@/lib/reviews'
import { formatNumber, formatRupiah } from '@/lib/format'
import { dictionaries, fill, roomStatusLabel } from '@/lib/i18n'
import { getLocale } from '@/lib/i18n-server'
import { publicDict } from '@/lib/i18n-public'

/**
 * Detail satu kamar di dalam sebuah kos.
 *
 * Alamatnya memuat slug kosnya juga, bukan hanya id kamar, supaya tautan yang
 * dibagikan tetap terbaca dari mana asalnya dan kamar itu tidak pernah tampak
 * seperti berdiri sendiri di luar kosnya. Slug di alamat ikut diperiksa: kamar
 * yang dibuka lewat slug kos yang salah jawabannya 404, bukan halaman yang
 * isinya bertentangan dengan alamatnya.
 *
 * Halaman ini server component, jadi foto dan harganya sudah ada di HTML
 * pertama dan tidak perlu menunggu JavaScript untuk terlihat.
 */

const STATUS_NADA: Record<string, string> = {
  AVAILABLE: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  RESERVED: 'bg-amber-50 text-amber-700 ring-amber-200',
  OCCUPIED: 'bg-muted text-muted-foreground ring-border',
  MAINTENANCE: 'bg-amber-50 text-amber-700 ring-amber-200',
  INACTIVE: 'bg-muted text-muted-foreground ring-border',
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; roomId: string }>
}): Promise<Metadata> {
  const locale = await getLocale()
  const t = publicDict[locale].room
  const { roomId } = await params
  const kamar = await fetchRoom(roomId)

  if (!kamar) {
    return { title: t.metaNotFound }
  }

  return {
    title: fill(t.metaTitle, { number: kamar.roomNumber, property: kamar.propertyName }),
    description: fill(t.metaDescription, {
      number: kamar.roomNumber,
      property: kamar.propertyName,
      district: kamar.district,
      city: kamar.city,
      price: formatRupiah(kamar.monthlyPrice, locale),
    }),
  }
}

export default async function KamarPublikPage({
  params,
}: {
  params: Promise<{ slug: string; roomId: string }>
}) {
  const locale = await getLocale()
  const t = publicDict[locale].room
  const { slug, roomId } = await params

  const kamar = await fetchRoom(roomId)

  if (!kamar || kamar.propertySlug !== slug) {
    notFound()
  }

  // Diambil hanya untuk memastikan kosnya memang terbit dan terverifikasi.
  // Kamar milik kos draf bisa saja terbaca lewat id-nya, dan halaman kamar
  // seperti itu tidak boleh jadi jalan samping menuju kos yang belum lolos.
  const properti = await fetchProperty(slug)

  if (!properti) {
    notFound()
  }

  const kamarLain = ((await fetchRoomsBySlug(slug)) ?? []).filter(
    (item) => item.id !== kamar.id && item.availabilityStatus === 'AVAILABLE',
  )

  // Ulasan diambil terpisah dari detail kamar: kegagalannya tidak boleh
  // menjatuhkan halaman, dan ulasan yang tersedia memang milik kos ini.
  const ulasanProperti = await fetchUlasanProperti(slug)

  const luas =
    kamar.areaWidth !== null && kamar.areaLength !== null
      ? `${formatNumber(kamar.areaWidth, locale)} x ${formatNumber(kamar.areaLength, locale)} m`
      : null

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <Link
          href={`/kos/${slug}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {kamar.propertyName}
        </Link>

        {/* Jalan pulang ke beranda, bukan hanya kembali satu langkah ke halaman
            kosnya. Pengunjung yang tiba di sini dari tautan yang dibagikan
            tidak punya riwayat sebelumnya, jadi "kembali" saja tidak
            mengembalikannya ke tempat ia bisa mencari kos lain. */}
        <Link
          href="/beranda"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <Home className="size-4" aria-hidden="true" />
          {t.backHome}
        </Link>
      </div>

      <header className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-balance font-heading font-semibold leading-[1.08] tracking-[-0.035em] text-[clamp(1.75rem,3.6vw,2.6rem)]">
            {fill(t.roomTitle, { number: kamar.roomNumber })}
            {kamar.roomName ? fill(t.roomNameSuffix, { name: kamar.roomName }) : ''}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {kamar.propertyName} · {kamar.district}, {kamar.city}
          </p>
        </div>

        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ${
            STATUS_NADA[kamar.availabilityStatus] ?? STATUS_NADA.INACTIVE
          }`}
        >
          {roomStatusLabel(kamar.availabilityStatus, locale)}
        </span>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-start">
        <RoomGallery
          photos={kamar.photos.map((foto) => ({
            id: foto.id,
            url: foto.url,
            alt: foto.alt ?? fill(t.photoAlt, { number: kamar.roomNumber }),
          }))}
          judul={fill(t.roomTitle, { number: kamar.roomNumber })}
        />

        <UlasanKamar slug={slug} propertyName={properti.name} ulasan={ulasanProperti} locale={locale} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold tracking-tight">{t.aboutTitle}</h2>

            <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <Fakta
                ikon={<Ruler className="size-4" aria-hidden="true" />}
                label={t.areaLabel}
                nilai={luas ?? t.areaUnrecorded}
              />
              <Fakta
                ikon={<Bath className="size-4" aria-hidden="true" />}
                label={t.bathroomLabel}
                nilai={dictionaries[locale].filters.bathrooms[kamar.bathroomType] ?? kamar.bathroomType}
              />
              <Fakta
                ikon={<Users className="size-4" aria-hidden="true" />}
                label={t.capacityLabel}
                nilai={fill(t.capacityValue, { count: kamar.maximumOccupants })}
              />
              <Fakta
                ikon={<Maximize className="size-4" aria-hidden="true" />}
                label={t.floorLabel}
                nilai={kamar.floorNumber === null ? t.floorUnrecorded : fill(t.floorValue, { floor: kamar.floorNumber })}
              />
            </dl>

            {kamar.description ? (
              <p className="mt-5 border-t border-border pt-4 text-sm leading-relaxed text-muted-foreground">
                {kamar.description}
              </p>
            ) : (
              <p className="mt-5 border-t border-border pt-4 text-sm leading-relaxed text-muted-foreground">
                {t.descriptionEmpty}
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold tracking-tight">{t.facilitiesTitle}</h2>

            {kamar.facilities.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                {t.facilitiesEmpty}
              </p>
            ) : (
              <ul className="mt-3 flex flex-wrap gap-2">
                {kamar.facilities.map((fasilitas) => (
                  <li
                    key={fasilitas}
                    className="rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground"
                  >
                    {fasilitas}
                  </li>
                ))}
              </ul>
            )}

            {properti.facilities.filter((item) => item.category === 'PROPERTY').length > 0 && (
              <>
                <h3 className="mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  {t.sharedFacilitiesTitle}
                </h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {properti.facilities
                    .filter((item) => item.category === 'PROPERTY')
                    .map((fasilitas) => (
                      <li
                        key={fasilitas.slug}
                        className="rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground"
                      >
                        {fasilitas.name}
                      </li>
                    ))}
                </ul>
              </>
            )}
          </section>

          {kamarLain.length > 0 && (
            <section className="rounded-2xl border border-border bg-card p-5">
              <h2 className="text-sm font-semibold tracking-tight">{t.otherRoomsTitle}</h2>
              <ul className="mt-3 divide-y divide-border">
                {kamarLain.slice(0, 5).map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                    <Link
                      href={`/kos/${slug}/rooms/${item.id}`}
                      className="truncate text-sm font-medium hover:underline"
                    >
                      {fill(t.roomTitle, { number: item.roomNumber })}
                      {item.roomName ? fill(t.roomNameSuffix, { name: item.roomName }) : ''}
                    </Link>
                    <span className="shrink-0 text-sm text-muted-foreground">
                      {formatRupiah(item.monthlyPrice, locale)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-border bg-card p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              {t.rentPerMonth}
            </p>
            <p className="mt-1 text-2xl font-bold tracking-tight">
              {formatRupiah(kamar.monthlyPrice, locale)}
            </p>

            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              {t.depositNote}
            </p>

            <RoomBookingActions
              propertyId={kamar.propertyId}
              propertySlug={slug}
              roomId={kamar.id}
              roomNumber={kamar.roomNumber}
              tersedia={kamar.availabilityStatus === 'AVAILABLE'}
            />
          </div>
        </aside>
      </div>
    </div>
  )
}

function Fakta({
  ikon,
  label,
  nilai,
}: {
  ikon: React.ReactNode
  label: string
  nilai: string
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-muted-foreground" aria-hidden="true">
        {ikon}
      </span>
      <div>
        <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          {label}
        </dt>
        <dd className="mt-0.5 text-sm">{nilai}</dd>
      </div>
    </div>
  )
}
