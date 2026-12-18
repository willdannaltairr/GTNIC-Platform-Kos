import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { AlertTriangle, CheckCircle2, MapPin, ShieldCheck, UserRound } from 'lucide-react'
import { BookingPanel } from '@/components/kos/booking-panel'
import { HubungiPemilik } from '@/components/kos/hubungi-pemilik'
import { KonfirmasiKetersediaan } from '@/components/kos/konfirmasi-ketersediaan'
import { KomposisiBiaya, ProyeksiBiaya } from '@/components/kos/rincian-biaya'
import { TombolBandingkan } from '@/components/kos/tombol-bandingkan'
import { PropertyCard } from '@/components/property-card'
import { Bintang } from '@/components/ulasan/bintang'
import { fetchProperty, fetchSimilarProperties } from '@/lib/api'
import { fetchUlasanProperti } from '@/lib/reviews'
import {
  COST_CONFIDENCE_CLASS,
  formatLastConfirmed,
  formatNumber,
  formatRupiah,
  formatTanggal,
} from '@/lib/format'
import {
  costConfidenceLabel,
  dictionaries,
  fill,
  propertyTypeLabel,
  roomStatusLabel,
} from '@/lib/i18n'
import { getLocale } from '@/lib/i18n-server'

const STATUS_CLASS: Record<string, string> = {
  AVAILABLE: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  RESERVED: 'bg-amber-50 text-amber-700 ring-amber-200',
  OCCUPIED: 'bg-slate-100 text-slate-600 ring-slate-200',
  MAINTENANCE: 'bg-rose-50 text-rose-700 ring-rose-200',
  INACTIVE: 'bg-slate-100 text-slate-500 ring-slate-200',
}

// cache() mendedupe pemanggilan API dalam satu request, sehingga
// generateMetadata dan komponen halaman hanya menembak API sekali.
const getProperty = cache(async (slug: string) => fetchProperty(slug))

// Ulasan diambil terpisah karena kegagalannya tidak boleh menjatuhkan halaman:
// kos yang belum punya ulasan, atau permintaan yang gagal, tetap harus bisa
// dibaca. cache() juga membuat satu request hanya menembak API sekali.
const getUlasan = cache(async (slug: string) => fetchUlasanProperti(slug))

// Kos serupa juga diambil terpisah, dengan alasan yang sama: bagian rekomendasi
// yang gagal dimuat tidak boleh membuat seluruh halaman kos ikut gagal dibuka.
const getSerupa = cache(async (slug: string) => fetchSimilarProperties(slug))

/**
 * notFound() dipanggil di sini juga, bukan hanya di komponen halaman.
 *
 * generateMetadata dievaluasi sebelum shell dirender, jadi status HTTP tetap
 * 404 meskipun suatu saat ada Suspense boundary (loading.tsx) di segmen induk.
 * Tanpa ini, kos yang tidak ada bisa tampil sebagai soft-404: konten 404
 * dengan status 200.
 */
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const property = await getProperty(slug)

  if (!property) notFound()

  const dict = dictionaries[await getLocale()]

  return {
    title: property.name,
    description:
      property.description?.slice(0, 150) ??
      fill(dict.kosDetail.metadataDescription, {
        name: property.name,
        district: property.district,
        city: property.city,
      }),
  }
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const property = await getProperty(slug)

  if (!property) notFound()

  const locale = await getLocale()
  const dict = dictionaries[locale]
  const summary = property.costSummary
  const [primaryImage, ...restImages] = property.images
  const ulasan = await getUlasan(slug)
  const ringkasanUlasan = ulasan?.meta.ringkasan
  const serupa = await getSerupa(slug)

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <nav className="text-xs text-muted-foreground">
        <Link href="/kos" className="hover:text-foreground">
          {dict.kosDetail.breadcrumbSearch}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{property.name}</span>
      </nav>

      <header className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-balance font-heading font-semibold leading-[1.08] tracking-[-0.035em] text-[clamp(1.75rem,3.6vw,2.6rem)]">{property.name}</h1>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 shrink-0" aria-hidden />
            {property.address}, {property.district}, {property.city}, {property.province}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-background px-3 py-1.5 text-xs font-medium ring-1 ring-border">
            {propertyTypeLabel(property.propertyType, locale)}
          </span>
          {property.verificationStatus === 'VERIFIED' && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
              {dict.kosDetail.verifiedByAdmin}
            </span>
          )}
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-8">
          {/* Galeri */}
          <div>
            {primaryImage?.url ? (
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-muted">
                <Image
                  src={primaryImage.url}
                  alt={primaryImage.alt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 640px"
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="grid aspect-[16/10] place-items-center rounded-2xl bg-muted text-sm text-muted-foreground">
                {dict.property.photoUnavailable}
              </div>
            )}

            {restImages.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-3">
                {restImages.map((image) =>
                  image.url ? (
                    <div key={image.id} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
                      <Image
                        src={image.url}
                        alt={image.alt}
                        fill
                        sizes="200px"
                        className="object-cover"
                      />
                    </div>
                  ) : null,
                )}
              </div>
            )}
          </div>

          {/* Deskripsi */}
          {property.description && (
            <section>
              <h2 className="text-lg font-bold tracking-tight">{dict.kosDetail.aboutTitle}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {property.description}
              </p>
            </section>
          )}

          {/* Fasilitas */}
          <section>
            <h2 className="text-lg font-bold tracking-tight">{dict.kosDetail.facilitiesTitle}</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {property.facilities.length > 0 ? (
                property.facilities.map((facility) => (
                  <span
                    key={facility.slug}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-2.5 py-1.5 text-xs font-medium text-accent-foreground"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                    {facility.name}
                  </span>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">{dict.kosDetail.facilitiesEmpty}</p>
              )}
            </div>
          </section>

          {/* Kamar */}
          <section>
            <h2 className="text-lg font-bold tracking-tight">
              {fill(dict.kosDetail.roomsTitle, {
                count: formatNumber(property.rooms.length, locale),
              })}
            </h2>
            <div className="mt-4 overflow-hidden rounded-xl border border-border">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{dict.kosDetail.roomColumn}</th>
                    <th className="px-4 py-3 font-semibold">{dict.kosDetail.priceColumn}</th>
                    <th className="hidden px-4 py-3 font-semibold sm:table-cell">{dict.kosDetail.bathroomColumn}</th>
                    <th className="hidden px-4 py-3 font-semibold sm:table-cell">{dict.kosDetail.areaColumn}</th>
                    <th className="px-4 py-3 font-semibold">{dict.kosDetail.statusColumn}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {property.rooms.map((room) => (
                    <tr key={room.id} className="bg-card">
                      <td className="px-4 py-3">
                        <Link
                          href={`/kos/${property.slug}/rooms/${room.id}`}
                          className="font-semibold text-foreground hover:underline"
                        >
                          {room.roomNumber}
                        </Link>
                        {room.roomName && (
                          <span className="mt-0.5 block text-xs text-muted-foreground">
                            {room.roomName}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-semibold">{formatRupiah(room.monthlyPrice, locale)}</td>
                      <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">
                        {dict.filters.bathrooms[room.bathroomType] ?? room.bathroomType}
                      </td>
                      <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">
                        {room.areaWidth && room.areaLength
                          ? `${room.areaWidth}×${room.areaLength} m²`
                          : '-'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-1 text-[11px] font-medium ring-1 ${
                            STATUS_CLASS[room.availabilityStatus] ?? 'bg-muted ring-border'
                          }`}
                        >
                          {roomStatusLabel(room.availabilityStatus, locale)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Aturan */}
          {property.rules.length > 0 && (
            <section>
              <h2 className="text-lg font-bold tracking-tight">{dict.kosDetail.rulesTitle}</h2>
              <ul className="mt-3 space-y-3">
                {property.rules.map((rule) => (
                  <li key={rule.id} className="rounded-xl border border-border bg-card p-4">
                    <p className="text-sm font-semibold text-foreground">
                      {rule.title}
                      {rule.isMandatory && (
                        <span className="ml-2 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-medium text-rose-700 ring-1 ring-rose-200">
                          {dict.kosDetail.mandatory}
                        </span>
                      )}
                    </p>
                    {rule.description && (
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                        {rule.description}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Ulasan penghuni */}
          <section id="ulasan" className="scroll-mt-24">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold tracking-tight">
                {dict.kosDetail.reviewsTitle}
                {ringkasanUlasan && ringkasanUlasan.jumlahTayang > 0 && (
                  <span className="ml-2 text-sm font-normal text-muted-foreground">
                    {fill(dict.kosDetail.reviewsCount, { count: ringkasanUlasan.jumlahTayang })}
                  </span>
                )}
              </h2>

              {ringkasanUlasan?.rataRata != null && (
                <span className="flex items-center gap-2">
                  <Bintang nilai={ringkasanUlasan.rataRata} ukuran="md" />
                  <span className="text-sm font-semibold">
                    {fill(dict.kosDetail.outOfFive, { rating: ringkasanUlasan.rataRata })}
                  </span>
                </span>
              )}
            </div>

            {/* Rincian per aspek ditampilkan karena yang membacanya sedang
                memutuskan hal yang berbeda-beda: ada yang mementingkan
                kebersihan, ada yang mementingkan kecepatan pemilik menjawab. */}
            {ringkasanUlasan && ringkasanUlasan.jumlahTayang > 0 && (
              <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                {(
                  [
                    [dict.kosDetail.aspectCleanliness, ringkasanUlasan.kebersihan],
                    [dict.kosDetail.aspectLocation, ringkasanUlasan.lokasi],
                    [dict.kosDetail.aspectFacilities, ringkasanUlasan.fasilitas],
                    [dict.kosDetail.aspectOwnerService, ringkasanUlasan.layananPemilik],
                  ] as const
                ).map(([label, nilai]) =>
                  nilai == null ? null : (
                    <div key={label} className="flex items-center justify-between gap-2">
                      <dt className="text-xs text-muted-foreground">{label}</dt>
                      <dd className="flex items-center gap-1.5">
                        <Bintang nilai={nilai} ukuran="sm" />
                        <span className="text-xs font-medium">{nilai}</span>
                      </dd>
                    </div>
                  ),
                )}
              </dl>
            )}

            <div className="mt-4 space-y-3">
              {ulasan === null ? (
                <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
                  {dict.kosDetail.reviewsLoadError}
                </p>
              ) : ulasan.items.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
                  {dict.kosDetail.reviewsEmpty}
                </p>
              ) : (
                ulasan.items.map((item) => (
                  <article key={item.id} className="rounded-xl border border-border bg-card p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold">{item.tenantName}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {formatTanggal(item.createdAt, locale)}
                        </p>
                      </div>
                      <Bintang nilai={item.rating} ukuran="sm" sertakanAngka />
                    </div>

                    {item.content && (
                      <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                        {item.content}
                      </p>
                    )}
                  </article>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Kolom kanan: biaya, ketersediaan, pemilik */}
        <aside className="space-y-5 lg:sticky lg:top-20 lg:self-start">
          {/* Pengajuan ditaruh paling atas: pengunjung memutuskan setelah
              membaca rincian biaya, dan panel yang terkubur di bawah pemilik
              hampir tidak pernah ditemukan. */}
          <BookingPanel
            propertyId={property.id}
            rooms={property.rooms
              .filter((room) => room.availabilityStatus === 'AVAILABLE')
              .map((room) => ({
                id: room.id,
                roomNumber: room.roomNumber,
                monthlyPrice: room.monthlyPrice,
              }))}
          />

          {/* Perbandingan ditaruh tepat di bawah pengajuan: keduanya keputusan
              yang diambil sambil membaca rincian biaya, dan tombol yang
              terkubur di bawah pemilik hampir tidak pernah ditemukan. */}
          <TombolBandingkan slug={property.slug} varian="lebar" />

          {/* Simulasi biaya */}
          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-base font-bold tracking-tight">{dict.kosDetail.costTitle}</h2>
              <span
                className={`rounded-full px-2 py-1 text-[10px] font-medium ring-1 ${
                  COST_CONFIDENCE_CLASS[summary.confidence] ?? 'bg-muted ring-border'
                }`}
              >
                {costConfidenceLabel(summary.confidence, locale)}
              </span>
            </div>

            <div className="mt-4 border-t border-border pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {dict.kosDetail.monthlyBreakdownTitle}
              </h3>
              <div className="mt-3">
                <KomposisiBiaya
                  locale={locale}
                  ariaLabel={fill(dict.kosDetail.monthlyBreakdownAria, {
                    rent: formatRupiah(summary.monthlyRent, locale),
                    fixed: formatRupiah(summary.monthlyFixed, locale),
                    variable: formatRupiah(summary.monthlyEstimated, locale),
                  })}
                  segmen={[
                    {
                      kunci: 'sewa',
                      label: dict.kosDetail.rentLabel,
                      nilai: summary.monthlyRent,
                      warna: 'bg-primary',
                    },
                    {
                      kunci: 'tetap',
                      label: dict.kosDetail.fixedMonthly,
                      nilai: summary.monthlyFixed,
                      warna: 'bg-sky-500',
                    },
                    {
                      kunci: 'variabel',
                      label: dict.kosDetail.variableMonthly,
                      nilai: summary.monthlyEstimated,
                      warna: 'bg-amber-400',
                      catatan: dict.kosDetail.variableNote,
                    },
                  ]}
                />
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-background px-3 py-2.5 ring-1 ring-border">
                  <dt className="text-[11px] font-medium text-muted-foreground">
                    {dict.kosDetail.minimumMonthly}
                  </dt>
                  <dd className="mt-0.5 text-sm font-bold tabular-nums text-foreground">
                    {formatRupiah(summary.monthlyTotalMin, locale)}
                  </dd>
                </div>
                <div className="rounded-xl bg-accent/60 px-3 py-2.5 ring-1 ring-primary/15">
                  <dt className="text-[11px] font-medium text-muted-foreground">
                    {dict.kosDetail.estimatedMonthly}
                  </dt>
                  <dd className="mt-0.5 text-sm font-bold tabular-nums text-primary">
                    ± {formatRupiah(summary.monthlyTotalEstimated, locale)}
                  </dd>
                </div>
              </dl>
              <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                {dict.kosDetail.minimumNote}
              </p>
            </div>

            <div className="mt-5 border-t border-border pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {dict.kosDetail.upfrontBreakdownTitle}
              </h3>
              <div className="mt-3">
                <KomposisiBiaya
                  locale={locale}
                  ariaLabel={fill(dict.kosDetail.upfrontBreakdownAria, {
                    rent: formatRupiah(summary.monthlyRent, locale),
                    deposit: formatRupiah(summary.depositAmount, locale),
                    other: formatRupiah(summary.oneTimeOther, locale),
                  })}
                  segmen={[
                    {
                      kunci: 'sewa',
                      label: dict.kosDetail.firstMonthRent,
                      nilai: summary.monthlyRent,
                      warna: 'bg-primary',
                    },
                    {
                      kunci: 'deposit',
                      label: dict.kosDetail.depositLabel,
                      nilai: summary.depositAmount,
                      warna: 'bg-cyan-400',
                      catatan: dict.kosDetail.depositNote,
                    },
                    {
                      kunci: 'lain',
                      label: dict.kosDetail.otherOneTime,
                      nilai: summary.oneTimeOther,
                      warna: 'bg-rose-400',
                      catatan: dict.kosDetail.nonRefundableNote,
                    },
                  ]}
                />
              </div>

              <div className="mt-3 flex items-center justify-between rounded-xl bg-muted px-3.5 py-2.5">
                <span className="text-xs font-semibold text-foreground">
                  {dict.kosDetail.upfrontTitle}
                </span>
                <span className="text-sm font-bold tabular-nums text-foreground">
                  ± {formatRupiah(summary.upfrontTotal, locale)}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                {fill(dict.kosDetail.upfrontNote, {
                  rent: formatRupiah(summary.monthlyRent, locale),
                  deposit: formatRupiah(summary.depositAmount, locale),
                  other:
                    summary.oneTimeOther > 0
                      ? fill(dict.kosDetail.otherCosts, {
                          amount: formatRupiah(summary.oneTimeOther, locale),
                        })
                      : '',
                })}
              </p>
            </div>

            <div className="mt-5 border-t border-border pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {dict.kosDetail.projectionsTitle}
              </h3>
              <div className="mt-3">
                <ProyeksiBiaya
                  proyeksi={summary.projections}
                  labelBulan={(jumlah) => fill(dict.kosDetail.months, { months: jumlah })}
                  locale={locale}
                  ariaLabel={dict.kosDetail.projectionsAria}
                />
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                {summary.formulas.projection}
              </p>
            </div>

            {summary.unknowns.length > 0 && (
              <div className="mt-4 rounded-xl bg-amber-50 px-3.5 py-3 ring-1 ring-amber-200">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden />
                  {dict.kosDetail.unknownsTitle}
                </p>
                <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-[11px] leading-relaxed text-amber-800">
                  {summary.unknowns.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className="mt-1.5 text-[11px] leading-relaxed text-amber-800">
                  {dict.kosDetail.unknownsSuffix}
                </p>
              </div>
            )}
          </div>

          {/* Ketersediaan */}
          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-base font-bold tracking-tight">{dict.kosDetail.availabilityTitle}</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {formatLastConfirmed(property.availabilityConfirmedDaysAgo, locale)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {fill(dict.kosDetail.roomsAvailableStatus, {
                available: property.rooms.filter(
                  (room) => room.availabilityStatus === 'AVAILABLE',
                ).length,
                total: property.rooms.length,
              })}
            </p>

            {property.isAvailabilityStale && (
              <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2.5 text-[11px] leading-relaxed text-amber-800 ring-1 ring-amber-200">
                {dict.kosDetail.staleNotice}
              </p>
            )}

            <KonfirmasiKetersediaan slug={property.slug} />
          </div>

          {/* Pemilik */}
          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-base font-bold tracking-tight">{dict.kosDetail.ownerTitle}</h2>
            <div className="mt-3 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-accent text-accent-foreground">
                <UserRound className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {property.owner.businessName ?? property.owner.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {property.owner.verified
                    ? dict.kosDetail.ownerVerified
                    : dict.kosDetail.ownerVerificationPending}
                </p>
              </div>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
              {dict.kosDetail.ownerContactNote}
            </p>

            <HubungiPemilik
              propertyId={property.id}
              namaPemilik={property.owner.businessName ?? property.owner.name}
            />
          </div>
        </aside>
      </div>

      {/* Kos serupa diletakkan setelah seluruh isi properti, bukan di kolom
          kanan: pembacanya baru bisa membandingkan setelah selesai menimbang
          kos ini. Daftarnya kosong bila server tidak mengirim apa pun, dan
          bagiannya hilang sepenuhnya, bukan menampilkan kotak kosong. */}
      {serupa !== null && serupa.length > 0 && (
        <section className="mt-12 border-t border-border pt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0 max-w-2xl">
              <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
                {dict.kosDetail.similarTitle}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {dict.kosDetail.similarDescription}
              </p>
            </div>

            <Link
              href={`/kos?q=${encodeURIComponent(property.city)}`}
              className="shrink-0 text-sm font-semibold text-primary hover:underline"
            >
              {fill(dict.kosDetail.viewAllIn, { city: property.city })}
            </Link>
          </div>

          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {serupa.map((item) => (
              <li key={item.id} className="min-w-0">
                <PropertyCard property={item} alasan={item.alasan} locale={locale} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
