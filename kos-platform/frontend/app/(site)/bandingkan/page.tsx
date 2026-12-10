'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Loader2, Scale, X } from 'lucide-react'
import { EmptyRow, StatusBadge } from '@/components/dashboard/kit'
import { fetchProperty, type PropertyDetail } from '@/lib/api'
import { MAKS_BANDINGKAN, useBandingkan } from '@/lib/bandingkan'
import {
  COST_CONFIDENCE_CLASS,
  formatLastConfirmed,
  formatNumber,
  formatRupiah,
} from '@/lib/format'
import { useLanguage } from '@/components/language/language-provider'
import { costConfidenceLabel, dictionaries, fill, propertyTypeLabel } from '@/lib/i18n'
import { publicDict } from '@/lib/i18n-public'
import { cn } from '@/lib/utils'

/**
 * Perbandingan kos.
 *
 * Pilihannya datang dari peramban (lihat `lib/bandingkan.ts`), lalu isinya
 * diambil satu per satu dari API. Yang ditampilkan hanya angka yang memang
 * tercatat: harga sewa, deposit, estimasi biaya, fasilitas, dan ketersediaan.
 * Tidak ada skor kecocokan di sini — angka seperti itu hanya berarti kalau
 * formulanya bisa diperiksa, dan itu pekerjaan KosMatch, bukan halaman ini.
 *
 * Yang ditandai "termurah" adalah harga sewa terendah di antara yang sedang
 * dibandingkan, bukan di antara seluruh kos di platform. Itu perbandingan yang
 * sedang dilakukan pembacanya, dan menyebutnya "termurah" tanpa keterangan akan
 * terbaca sebagai klaim yang lebih luas.
 */

interface Kolom {
  slug: string
  properti: PropertyDetail | null
  /** true selama permintaannya belum selesai; membedakan "sedang dimuat" dari "tidak ada". */
  memuat: boolean
}

export default function BandingkanPage() {
  const { locale } = useLanguage()
  const t = publicDict[locale].bandingkan
  const bathrooms = dictionaries[locale].filters.bathrooms
  const { daftar, siap, hapus, bersihkan } = useBandingkan()
  const [kolom, setKolom] = useState<Kolom[]>([])
  const [memuat, setMemuat] = useState(false)

  useEffect(() => {
    if (!siap) return

    if (daftar.length === 0) {
      setKolom([])
      return
    }

    let aktif = true
    setMemuat(true)

    // Seluruh pilihannya diambil bersamaan, bukan berurutan: jumlahnya paling
    // banyak empat, dan menunggunya satu per satu membuat halaman terisi
    // sepotong-sepotong tanpa manfaat.
    void Promise.all(
      daftar.map(async (slug) => ({
        slug,
        properti: await fetchProperty(slug),
        memuat: false,
      })),
    ).then((hasil) => {
      if (!aktif) return
      setKolom(hasil)
      setMemuat(false)
    })

    return () => {
      aktif = false
    }
  }, [daftar, siap])

  const siapkah = kolom.filter((item) => item.properti !== null).map((item) => item.properti!)

  const hargaTerendah =
    siapkah.length > 1
      ? Math.min(
          ...siapkah
            .map((properti) =>
              properti.rooms.length > 0
                ? Math.min(...properti.rooms.map((room) => room.monthlyPrice))
                : Number.POSITIVE_INFINITY,
            )
            .filter((nilai) => Number.isFinite(nilai)),
        )
      : Number.POSITIVE_INFINITY

  const biayaTerendah =
    siapkah.length > 1
      ? Math.min(...siapkah.map((properti) => properti.costSummary.upfrontTotal))
      : Number.POSITIVE_INFINITY

  if (!siap) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="h-8 w-56 animate-pulse rounded bg-muted" />
        <div className="mt-6 h-96 animate-pulse rounded-2xl bg-muted" />
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-balance font-heading font-semibold leading-[1.08] tracking-[-0.035em] text-[clamp(1.75rem,3.6vw,2.6rem)]">{t.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {daftar.length > 0
              ? fill(t.subtitleCount, { count: daftar.length, max: MAKS_BANDINGKAN })
              : t.subtitleEmpty}
          </p>
        </div>

        {daftar.length > 0 && (
          <button
            type="button"
            onClick={bersihkan}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-border px-4 text-sm font-medium transition-colors hover:bg-muted"
          >
            <X className="size-4" aria-hidden="true" />
            {t.clear}
          </button>
        )}
      </header>

      {daftar.length === 0 ? (
        <div className="mt-6">
          <EmptyRow>
            {t.emptyText}
          </EmptyRow>
          <div className="mt-4 text-center">
            <Link
              href="/kos"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
            >
              <Scale className="size-4" aria-hidden="true" />
              {t.searchButton}
            </Link>
          </div>
        </div>
      ) : memuat && kolom.length === 0 ? (
        <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          {t.loadingText}
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <caption className="sr-only">
              {fill(t.caption, { count: daftar.length })}
            </caption>

            <thead>
              <tr>
                <th
                  scope="col"
                  className="w-44 border-b border-border p-4 text-left align-top text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground"
                >
                  {t.kosColumn}
                </th>

                {kolom.map((item) => (
                  <th
                    key={item.slug}
                    scope="col"
                    className="border-b border-l border-border p-4 text-left align-top"
                  >
                    {item.memuat ? (
                      <div className="h-40 animate-pulse rounded-xl bg-muted" />
                    ) : item.properti === null ? (
                      <div>
                        <p className="text-sm font-semibold">{t.unavailableTitle}</p>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          {t.unavailableText}
                        </p>
                        <button
                          type="button"
                          onClick={() => hapus(item.slug)}
                          className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-medium transition-colors hover:bg-muted"
                        >
                          <X className="size-3.5" aria-hidden="true" />
                          {t.remove}
                        </button>
                      </div>
                    ) : (
                      <div>
                        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
                          {item.properti.images[0]?.url ? (
                            <Image
                              src={item.properti.images[0].url}
                              alt={item.properti.images[0].alt}
                              fill
                              sizes="240px"
                              className="object-cover"
                            />
                          ) : (
                            <span className="grid h-full place-items-center text-xs text-muted-foreground">
                              {t.photoUnavailable}
                            </span>
                          )}
                        </div>

                        <Link
                          href={`/kos/${item.properti.slug}`}
                          className="mt-3 block text-sm font-semibold leading-snug hover:underline"
                        >
                          {item.properti.name}
                        </Link>

                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {item.properti.district}, {item.properti.city}
                        </p>

                        <button
                          type="button"
                          onClick={() => hapus(item.slug)}
                          className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-medium transition-colors hover:bg-muted"
                        >
                          <X className="size-3.5" aria-hidden="true" />
                          {t.remove}
                        </button>
                      </div>
                    )}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              <Baris
                label={t.lowestRentLabel}
                keterangan={t.lowestRentDesc}
                kolom={kolom}
                sel={(properti) => {
                  const terendah =
                    properti.rooms.length > 0
                      ? Math.min(...properti.rooms.map((room) => room.monthlyPrice))
                      : null

                  return {
                    isi: terendah === null ? t.noRooms : `${formatRupiah(terendah, locale)}${t.perMonth}`,
                    tegak: true,
                    tanda: terendah !== null && terendah === hargaTerendah ? t.cheapestBadge : undefined,
                  }
                }}
              />

              <Baris
                label={t.depositLabel}
                keterangan={t.depositDesc}
                kolom={kolom}
                sel={(properti) => ({ isi: formatRupiah(properti.costSummary.depositAmount, locale) })}
              />

              <Baris
                label={t.monthlyEstimateLabel}
                keterangan={t.monthlyEstimateDesc}
                kolom={kolom}
                sel={(properti) => ({
                  isi: `± ${formatRupiah(properti.costSummary.monthlyTotalEstimated, locale)}`,
                  tegak: true,
                  catatan: costConfidenceLabel(properti.costSummary.confidence, locale),
                  nada: COST_CONFIDENCE_CLASS[properti.costSummary.confidence],
                })}
              />

              <Baris
                label={t.upfrontLabel}
                keterangan={t.upfrontDesc}
                kolom={kolom}
                sel={(properti) => ({
                  isi: `± ${formatRupiah(properti.costSummary.upfrontTotal, locale)}`,
                  tegak: true,
                  tanda:
                    properti.costSummary.upfrontTotal === biayaTerendah ? t.lowestBadge : undefined,
                })}
              />

              <Baris
                label={t.typeLabel}
                kolom={kolom}
                sel={(properti) => ({
                  isi: propertyTypeLabel(properti.propertyType, locale),
                })}
              />

              <Baris
                label={t.bathroomLabel}
                kolom={kolom}
                sel={(properti) => {
                  const jenis = Array.from(new Set(properti.rooms.map((room) => room.bathroomType)))
                  return {
                    isi:
                      jenis.length === 0
                        ? t.noRooms
                        : jenis.map((nilai) => bathrooms[nilai] ?? nilai).join(', '),
                  }
                }}
              />

              <Baris
                label={t.roomsLabel}
                keterangan={t.roomsDesc}
                kolom={kolom}
                sel={(properti) => {
                  const tersedia = properti.rooms.filter(
                    (room) => room.availabilityStatus === 'AVAILABLE',
                  ).length

                  return {
                    isi: fill(t.roomsAvailable, {
                      available: formatNumber(tersedia, locale),
                      total: formatNumber(properti.totalRooms, locale),
                    }),
                    catatan: formatLastConfirmed(properti.availabilityConfirmedDaysAgo, locale),
                    nada: properti.isAvailabilityStale
                      ? 'bg-amber-50 text-amber-700 ring-amber-200'
                      : undefined,
                  }
                }}
              />

              <Baris
                label={t.facilitiesLabel}
                kolom={kolom}
                sel={(properti) => ({
                  isi:
                    properti.facilities.length === 0
                      ? t.facilitiesEmpty
                      : properti.facilities.map((facility) => facility.name).join(', '),
                })}
              />

              <Baris
                label={t.rulesLabel}
                kolom={kolom}
                sel={(properti) => {
                  const wajib = properti.rules.filter((rule) => rule.isMandatory)
                  return {
                    isi:
                      wajib.length === 0
                        ? t.noMandatoryRules
                        : wajib.map((rule) => rule.title).join(', '),
                  }
                }}
              />

              <Baris
                label={t.verificationLabel}
                keterangan={t.verificationDesc}
                kolom={kolom}
                sel={(properti) => ({
                  lencana: properti.verificationStatus,
                })}
              />

              <Baris
                label={t.addressLabel}
                kolom={kolom}
                sel={(properti) => ({
                  isi: `${properti.address}, ${properti.district}, ${properti.city}`,
                })}
              />

              <Baris
                label={t.ownerLabel}
                kolom={kolom}
                sel={(properti) => ({
                  isi: properti.owner.businessName ?? properti.owner.name,
                  catatan: properti.owner.verified
                    ? t.ownerVerified
                    : t.ownerVerificationPending,
                })}
              />
            </tbody>
          </table>
        </div>
      )}

      {daftar.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link
            href="/kos"
            className="inline-flex h-10 items-center rounded-xl border border-border px-4 text-sm font-medium transition-colors hover:bg-muted"
          >
            {t.addAnother}
          </Link>

          {daftar.length < MAKS_BANDINGKAN && (
            <p className="text-xs text-muted-foreground">
              {fill(t.canAddMore, { count: MAKS_BANDINGKAN - daftar.length })}
            </p>
          )}
        </div>
      )}

      {siapkah.length > 1 && (
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          {t.footnote}
        </p>
      )}
    </div>
  )
}

/**
 * Satu baris perbandingan.
 *
 * Bentuk selnya ditentukan fungsi `sel`, bukan satu bentuk seragam, karena
 * sebagian baris memang butuh lencana status dan sebagian lain butuh penanda
 * "termurah". Menyeragamkannya jadi teks saja akan membuang keterangan yang
 * justru alasan pembaca membuka halaman ini.
 */
function Baris({
  label,
  keterangan,
  kolom,
  sel,
}: {
  label: string
  keterangan?: string
  kolom: Kolom[]
  sel: (properti: PropertyDetail) => {
    isi?: string
    tegak?: boolean
    catatan?: string | null
    nada?: string
    tanda?: string
    lencana?: string
  }
}) {
  const { locale } = useLanguage()
  const t = publicDict[locale].bandingkan

  return (
    <tr className="border-b border-border last:border-b-0">
      <th scope="row" className="p-4 text-left align-top">
        <span className="block text-xs font-semibold text-foreground">{label}</span>
        {keterangan && (
          <span className="mt-0.5 block text-[11px] font-normal leading-relaxed text-muted-foreground">
            {keterangan}
          </span>
        )}
      </th>

      {kolom.map((item) => (
        <td key={item.slug} className="border-l border-border p-4 align-top">
          {item.memuat ? (
            <span className="block h-4 w-24 animate-pulse rounded bg-muted" />
          ) : item.properti === null ? (
            <span className="text-xs text-muted-foreground">{t.unavailableCell}</span>
          ) : (
            (() => {
              const hasil = sel(item.properti)

              return (
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {hasil.lencana ? (
                      <StatusBadge status={hasil.lencana} jenis="verifikasi" />
                    ) : (
                      <span
                        className={cn(
                          'text-sm leading-relaxed',
                          hasil.tegak ? 'font-semibold' : 'text-foreground',
                        )}
                      >
                        {hasil.isi}
                      </span>
                    )}

                    {hasil.tanda && (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                        {hasil.tanda}
                      </span>
                    )}
                  </div>

                  {hasil.catatan && (
                    <p
                      className={cn(
                        'text-[11px] leading-relaxed',
                        hasil.nada ? 'w-fit rounded-md px-1.5 py-0.5 ring-1' : 'text-muted-foreground',
                        hasil.nada,
                      )}
                    >
                      {hasil.catatan}
                    </p>
                  )}
                </div>
              )
            })()
          )}
        </td>
      ))}
    </tr>
  )
}
