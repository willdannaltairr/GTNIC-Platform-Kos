'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { AlertTriangle, Loader2, Search, SlidersHorizontal } from 'lucide-react'
import { JudulHalaman, Seksi, TOMBOL_SEKUNDER } from '@/components/site/kerangka'
import { KomposisiBiaya, ProyeksiBiaya } from '@/components/kos/rincian-biaya'
import { fetchProperties, fetchProperty, type PropertyDetail, type PropertyListItem } from '@/lib/api'
import { COST_CONFIDENCE_CLASS, formatRupiah } from '@/lib/format'
import { useLanguage } from '@/components/language/language-provider'
import { costConfidenceLabel, fill } from '@/lib/i18n'
import { publicDict } from '@/lib/i18n-public'
import { cn } from '@/lib/utils'

/** Lama sewa yang bisa diproyeksikan: satu bulan sampai dua tahun. */
const MIN_BULAN = 1
const MAKS_BULAN = 24
const PILIHAN_BULAN = [3, 6, 12, 24]

type HasilCari =
  | { tahap: 'diam' }
  | { tahap: 'memuat' }
  | { tahap: 'hasil'; items: PropertyListItem[] }
  | { tahap: 'gagal' }

/**
 * Simulasi biaya total.
 *
 * Halaman ini menjawab satu pertanyaan yang tidak terjawab oleh harga sewa:
 * berapa uang yang benar-benar keluar kalau tinggal di kos ini selama sekian
 * bulan. Rinciannya diambil dari komponen biaya yang dicatat pemiliknya sendiri
 * lewat API, bukan dari perkiraan halaman ini, sehingga angka yang tampil di
 * sini sama persis dengan yang tampil di halaman kosnya.
 *
 * Yang dihitung di sini hanya penjumlahan: sewa dikali jumlah bulan, biaya
 * bulanan dikali jumlah bulan, lalu ditambah biaya sekali bayar. Rumusnya
 * ditampilkan apa adanya di bawah hasilnya supaya bisa diperiksa sendiri, dan
 * totalnya selalu ditandai perkiraan selama masih ada komponen yang belum
 * dikonfirmasi pemilik. Deposit dipisahkan dari total biaya hangus karena uang
 * itu kembali saat keluar, dan mencampurnya ke satu angka membuat kos berdeposit
 * besar terlihat jauh lebih mahal daripada sebenarnya.
 */
export function SimulasiBiaya() {
  const { locale } = useLanguage()
  const t = publicDict[locale].simulasi
  const params = useSearchParams()
  const slugAwal = params.get('kos')

  const [kata, setKata] = useState('')
  const [hasilCari, setHasilCari] = useState<HasilCari>({ tahap: 'diam' })
  const [slug, setSlug] = useState<string | null>(slugAwal)
  const [properti, setProperti] = useState<PropertyDetail | null>(null)
  const [memuatProperti, setMemuatProperti] = useState(false)
  const [bulan, setBulan] = useState(12)

  // Kos yang sedang dilihat diambil ulang setiap kali pilihannya berubah.
  // Yang disimpan hanya slug-nya, bukan seluruh isi properti: halaman ini bisa
  // dibuka dari tautan berisi `?kos=`, dan menyimpan isinya di alamat akan
  // membuat tautannya panjang tanpa menambah apa pun.
  useEffect(() => {
    if (!slug) {
      setProperti(null)
      return
    }

    let aktif = true
    setMemuatProperti(true)

    void fetchProperty(slug).then((hasil) => {
      if (!aktif) return
      setProperti(hasil)
      setMemuatProperti(false)
    })

    return () => {
      aktif = false
    }
  }, [slug])

  const cariKos = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const bersih = kata.trim()
    if (bersih.length === 0) return

    setHasilCari({ tahap: 'memuat' })
    const hasil = await fetchProperties({ q: bersih, limit: 6 })
    setHasilCari(hasil === null ? { tahap: 'gagal' } : { tahap: 'hasil', items: hasil.items })
  }

  const ringkasan = properti?.costSummary ?? null

  /** Biaya yang benar-benar keluar selama `n` bulan, deposit dikecualikan. */
  const hitungHangus = useMemo(() => {
    if (!ringkasan) return null

    return (n: number): number =>
      (ringkasan.monthlyRent ?? 0) * n +
      ringkasan.monthlyFixed * n +
      ringkasan.monthlyEstimated * n +
      ringkasan.oneTimeOther
  }, [ringkasan])

  /** Total uang yang harus disiapkan: termasuk deposit yang kembali nanti. */
  const hitungTotal = useMemo(() => {
    if (!ringkasan || !hitungHangus) return null
    return (n: number): number => (hitungHangus(n) ?? 0) + ringkasan.depositAmount
  }, [ringkasan, hitungHangus])

  const hangus = hitungHangus?.(bulan) ?? null
  const total = hitungTotal?.(bulan) ?? null
  const rataBulan = hangus === null ? null : Math.round(hangus / bulan)

  const komponen = properti?.costs ?? []
  const sekaliBayar = komponen.filter((item) => item.billingType === 'ONE_TIME')
  const bulanan = komponen.filter((item) => item.billingType !== 'ONE_TIME')

  return (
    <>
      <Seksi garis={false}>
        <JudulHalaman
          eyebrow={t.eyebrow}
          title={t.title}
          description={t.description}
        />
      </Seksi>

      <Seksi>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="min-w-0">
            <h2 className="text-base font-semibold tracking-tight">{t.chooseTitle}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {t.chooseText}
            </p>

            <form onSubmit={cariKos} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <label className="relative flex-1">
                <span className="sr-only">{t.keywordLabel}</span>
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={kata}
                  onChange={(event) => setKata(event.target.value)}
                  placeholder={t.keywordPlaceholder}
                  className="h-11 w-full rounded-full bg-card pl-11 pr-4 text-sm text-foreground outline-none ring-1 ring-border/70 transition-shadow placeholder:text-muted-foreground focus:ring-2 focus:ring-primary"
                />
              </label>

              <button type="submit" className={TOMBOL_SEKUNDER}>
                {t.searchButton}
              </button>
            </form>

            {hasilCari.tahap === 'memuat' && (
              <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                {t.searching}
              </p>
            )}

            {hasilCari.tahap === 'gagal' && (
              <p className="mt-4 rounded-xl bg-amber-50 px-3.5 py-3 text-sm text-amber-800 ring-1 ring-amber-200">
                {t.searchFail}
              </p>
            )}

            {hasilCari.tahap === 'hasil' && hasilCari.items.length === 0 && (
              <p className="mt-4 rounded-xl border border-border bg-card px-3.5 py-3 text-sm text-muted-foreground">
                {t.searchEmpty}
              </p>
            )}

            {hasilCari.tahap === 'hasil' && hasilCari.items.length > 0 && (
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {hasilCari.items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setSlug(item.slug)}
                      className={cn(
                        'w-full rounded-2xl border p-4 text-left transition-colors',
                        item.slug === slug
                          ? 'border-primary bg-accent/60'
                          : 'border-border bg-card hover:border-primary/40 hover:bg-accent/30',
                      )}
                    >
                      <span className="block text-sm font-semibold leading-snug">{item.name}</span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {item.district}, {item.city}
                      </span>
                      <span className="mt-2 block text-sm font-semibold tabular-nums text-primary">
                        {item.minMonthlyPrice === null
                          ? t.priceNotRecorded
                          : `${formatRupiah(item.minMonthlyPrice, locale)}${t.perMonth}`}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <aside className="min-w-0">
            <div className="rounded-3xl border border-border bg-card p-5 sm:p-6">
              <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight">
                <SlidersHorizontal className="size-4 text-muted-foreground" aria-hidden="true" />
                {t.stayTitle}
              </h2>

              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {t.stayText}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {PILIHAN_BULAN.map((pilihan) => (
                  <button
                    key={pilihan}
                    type="button"
                    onClick={() => setBulan(pilihan)}
                    aria-pressed={bulan === pilihan}
                    className={cn(
                      'h-9 rounded-full border px-3.5 text-sm font-medium tabular-nums transition-colors',
                      bulan === pilihan
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-foreground hover:border-primary/40 hover:bg-accent/40',
                    )}
                  >
                    {fill(t.months, { months: pilihan })}
                  </button>
                ))}
              </div>

              <label className="mt-5 block">
                <span className="flex items-baseline justify-between text-xs font-medium text-muted-foreground">
                  <span>{t.stayLabel}</span>
                  <span className="text-sm font-semibold tabular-nums text-foreground">
                    {fill(t.stayValue, { months: bulan })}
                  </span>
                </span>

                <input
                  type="range"
                  min={MIN_BULAN}
                  max={MAKS_BULAN}
                  step={1}
                  value={bulan}
                  onChange={(event) => setBulan(Number(event.target.value))}
                  className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-muted accent-primary"
                />

                <span className="mt-1 block text-[11px] text-muted-foreground">
                  {fill(t.rangeText, { min: MIN_BULAN, max: MAKS_BULAN })}
                </span>
              </label>
            </div>
          </aside>
        </div>
      </Seksi>

      {memuatProperti && (
        <Seksi>
          <div className="h-6 w-48 animate-pulse rounded bg-muted" />
          <div className="mt-5 h-72 animate-pulse rounded-3xl bg-muted" />
        </Seksi>
      )}

      {!slug && !memuatProperti && (
        <Seksi>
          <div className="rounded-3xl border border-dashed border-border bg-card px-6 py-12 text-center">
            <p className="text-sm font-semibold">{t.noneSelectedTitle}</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              {t.noneSelectedText}
            </p>
            <Link href="/kos" className={cn(TOMBOL_SEKUNDER, 'mt-5')}>
              {t.searchFirstButton}
            </Link>
          </div>
        </Seksi>
      )}

      {slug && !memuatProperti && properti === null && (
        <Seksi>
          <div className="rounded-3xl border border-border bg-card px-6 py-10 text-center">
            <p className="text-sm font-semibold">{t.cannotOpenTitle}</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              {t.cannotOpenText}
            </p>
          </div>
        </Seksi>
      )}

      {properti !== null && ringkasan !== null && (
        <>
          <Seksi>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-lg font-semibold tracking-tight sm:text-xl">{properti.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {properti.district}, {properti.city}
                </p>
              </div>

              <span
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-medium ring-1',
                  COST_CONFIDENCE_CLASS[ringkasan.confidence] ?? 'bg-muted ring-border',
                )}
              >
                {costConfidenceLabel(ringkasan.confidence, locale)}
              </span>
            </div>

            <dl className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-border bg-card p-5">
                <dt className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  {t.monthlyBurnTitle}
                </dt>
                <dd className="mt-2 text-2xl font-bold tabular-nums text-foreground">
                  {rataBulan === null ? '-' : formatRupiah(rataBulan, locale)}
                </dd>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {fill(t.monthlyBurnNote, { months: bulan })}
                </p>
              </div>

              <div className="rounded-3xl border border-border bg-card p-5">
                <dt className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  {t.upfrontTitle}
                </dt>
                <dd className="mt-2 text-2xl font-bold tabular-nums text-foreground">
                  {formatRupiah(ringkasan.upfrontTotal, locale)}
                </dd>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {t.upfrontNoteBefore}{formatRupiah(ringkasan.depositAmount, locale)}
                  {ringkasan.oneTimeOther > 0 &&
                    `${t.upfrontOther}${formatRupiah(ringkasan.oneTimeOther, locale)}`}
                  {t.upfrontNoteAfter}
                </p>
              </div>

              <div className="rounded-3xl border border-border bg-accent/60 p-5">
                <dt className="text-xs font-medium uppercase tracking-[0.12em] text-accent-foreground/80">
                  {fill(t.totalSpentTitle, { months: bulan })}
                </dt>
                <dd className="mt-2 text-2xl font-bold tabular-nums text-accent-foreground">
                  {total === null ? '-' : formatRupiah(total, locale)}
                </dd>
                <p className="mt-1.5 text-xs leading-relaxed text-accent-foreground/80">
                  {fill(t.totalNote, {
                    deposit: formatRupiah(ringkasan.depositAmount, locale),
                    spent: hangus === null ? '-' : formatRupiah(hangus, locale),
                  })}
                </p>
              </div>
            </dl>

            <div className="mt-6 grid gap-5 lg:grid-cols-2">
              <div className="rounded-3xl border border-border bg-card p-5 sm:p-6">
                <h3 className="text-sm font-semibold tracking-tight">{t.monthlyCompositionTitle}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {t.minimumNote}
                </p>

                <div className="mt-4">
                  <KomposisiBiaya
                    locale={locale}
                    ariaLabel={fill(t.monthlyCompositionAria, {
                      rent: formatRupiah(ringkasan.monthlyRent, locale),
                      fixed: formatRupiah(ringkasan.monthlyFixed, locale),
                      variable: formatRupiah(ringkasan.monthlyEstimated, locale),
                    })}
                    segmen={[
                      {
                        kunci: 'sewa',
                        label: t.rentLabel,
                        nilai: ringkasan.monthlyRent,
                        warna: 'bg-primary',
                      },
                      {
                        kunci: 'tetap',
                        label: t.fixedLabel,
                        nilai: ringkasan.monthlyFixed,
                        warna: 'bg-sky-500',
                      },
                      {
                        kunci: 'variabel',
                        label: t.variableLabel,
                        nilai: ringkasan.monthlyEstimated,
                        warna: 'bg-amber-400',
                        catatan: t.variableNote,
                      },
                    ]}
                  />
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-2">
                  <div className="rounded-2xl bg-background px-3.5 py-3 ring-1 ring-border">
                    <dt className="text-[11px] font-medium text-muted-foreground">
                      {t.minimumMonthly}
                    </dt>
                    <dd className="mt-1 text-base font-bold tabular-nums text-foreground">
                      {formatRupiah(ringkasan.monthlyTotalMin, locale)}
                    </dd>
                  </div>
                  <div className="rounded-2xl bg-accent/60 px-3.5 py-3 ring-1 ring-primary/15">
                    <dt className="text-[11px] font-medium text-muted-foreground">
                      {t.estimatedMonthly}
                    </dt>
                    <dd className="mt-1 text-base font-bold tabular-nums text-primary">
                      ± {formatRupiah(ringkasan.monthlyTotalEstimated, locale)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-3xl border border-border bg-card p-5 sm:p-6">
                <h3 className="text-sm font-semibold tracking-tight">{t.upfrontCompositionTitle}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {t.upfrontCompositionNote}
                </p>

                <div className="mt-4">
                  <KomposisiBiaya
                    locale={locale}
                    ariaLabel={fill(t.upfrontCompositionAria, {
                      rent: formatRupiah(ringkasan.monthlyRent, locale),
                      deposit: formatRupiah(ringkasan.depositAmount, locale),
                      other: formatRupiah(ringkasan.oneTimeOther, locale),
                    })}
                    segmen={[
                      {
                        kunci: 'sewa',
                        label: t.firstMonthRent,
                        nilai: ringkasan.monthlyRent,
                        warna: 'bg-primary',
                      },
                      {
                        kunci: 'deposit',
                        label: t.depositLabel,
                        nilai: ringkasan.depositAmount,
                        warna: 'bg-cyan-400',
                        catatan: t.depositNote,
                      },
                      {
                        kunci: 'lain',
                        label: t.otherOneTime,
                        nilai: ringkasan.oneTimeOther,
                        warna: 'bg-rose-400',
                        catatan: t.nonRefundableNote,
                      },
                    ]}
                  />
                </div>

                <div className="mt-4 flex items-center justify-between rounded-2xl bg-muted px-4 py-3">
                  <span className="text-xs font-medium text-muted-foreground">
                    {t.upfrontTotalLabel}
                  </span>
                  <span className="text-sm font-bold tabular-nums text-foreground">
                    ± {formatRupiah(ringkasan.upfrontTotal, locale)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-3xl border border-border bg-card p-5 sm:p-6">
              <h3 className="text-sm font-semibold tracking-tight">{t.projectionTitle}</h3>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted-foreground">
                {t.projectionNote}
              </p>
              <div className="mt-4 max-w-xl">
                <ProyeksiBiaya
                  proyeksi={ringkasan.projections}
                  labelBulan={(jumlah) => fill(t.months, { months: jumlah })}
                  locale={locale}
                  ariaLabel={t.projectionAria}
                />
              </div>
            </div>
          </Seksi>

          <Seksi>
            <h2 className="text-lg font-semibold tracking-tight">{t.detailTitle}</h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {t.detailText}
            </p>

            {komponen.length === 0 ? (
              <p className="mt-5 rounded-2xl border border-border bg-card px-4 py-3.5 text-sm text-muted-foreground">
                {fill(t.noComponents, { rent: formatRupiah(ringkasan.monthlyRent, locale) })}
              </p>
            ) : (
              <div className="mt-5 grid gap-5 lg:grid-cols-2">
                <div className="rounded-3xl border border-border bg-card p-5 sm:p-6">
                  <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    {t.monthlyHeading}
                  </h3>

                  {bulanan.length === 0 ? (
                    <p className="mt-3 text-sm text-muted-foreground">
                      {t.noMonthly}
                    </p>
                  ) : (
                    <ul className="mt-3">
                      {bulanan.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-start justify-between gap-4 border-b border-border py-3.5 last:border-b-0"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium">{item.name}</p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {t.billing[item.billingType] ?? item.billingType}
                            </p>
                            {item.description && (
                              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                {item.description}
                              </p>
                            )}
                          </div>

                          <div className="shrink-0 text-right">
                            <p className="text-sm font-semibold tabular-nums">
                              {formatRupiah(item.amount, locale)}
                            </p>
                            <span
                              className={cn(
                                'mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ring-1',
                                COST_CONFIDENCE_CLASS[item.confidence] ?? 'bg-muted ring-border',
                              )}
                            >
                              {costConfidenceLabel(item.confidence, locale)}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-4 flex items-center justify-between rounded-2xl bg-background px-4 py-3">
                    <span className="text-sm text-muted-foreground">{t.rentPlusMonthly}</span>
                    <span className="text-sm font-bold tabular-nums">
                      ± {formatRupiah(ringkasan.monthlyTotalEstimated, locale)}
                    </span>
                  </div>
                </div>

                <div className="rounded-3xl border border-border bg-card p-5 sm:p-6">
                  <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    {t.oneTimeHeading}
                  </h3>

                  {sekaliBayar.length === 0 ? (
                    <p className="mt-3 text-sm text-muted-foreground">
                      {t.noOneTime}
                    </p>
                  ) : (
                    <ul className="mt-3">
                      {sekaliBayar.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-start justify-between gap-4 border-b border-border py-3.5 last:border-b-0"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium">{item.name}</p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {item.isRefundable
                                ? t.refundable
                                : t.nonRefundable}
                            </p>
                            {item.description && (
                              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                {item.description}
                              </p>
                            )}
                          </div>

                          <div className="shrink-0 text-right">
                            <p className="text-sm font-semibold tabular-nums">
                              {formatRupiah(item.amount, locale)}
                            </p>
                            <span
                              className={cn(
                                'mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ring-1',
                                COST_CONFIDENCE_CLASS[item.confidence] ?? 'bg-muted ring-border',
                              )}
                            >
                              {costConfidenceLabel(item.confidence, locale)}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-4 flex items-center justify-between rounded-2xl bg-background px-4 py-3">
                    <span className="text-sm text-muted-foreground">{t.upfrontTotalLabel}</span>
                    <span className="text-sm font-bold tabular-nums">
                      ± {formatRupiah(ringkasan.depositAmount + ringkasan.oneTimeOther, locale)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-5 rounded-2xl border border-border bg-background px-4 py-3.5">
              <p className="text-xs font-semibold text-foreground">{t.formulaTitle}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {ringkasan.formulas.projection}
              </p>
            </div>

            {ringkasan.unknowns.length > 0 && (
              <div className="mt-4 rounded-2xl bg-amber-50 px-4 py-3.5 ring-1 ring-amber-200">
                <p className="flex items-center gap-2 text-sm font-semibold text-amber-900">
                  <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
                  {t.unknownsTitle}
                </p>
                <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-sm leading-relaxed text-amber-800">
                  {ringkasan.unknowns.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className="mt-1.5 text-sm leading-relaxed text-amber-800">
                  {t.unknownsSuffix}
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/kos/${properti.slug}`} className={TOMBOL_SEKUNDER}>
                {t.openPropertyButton}
              </Link>
            </div>
          </Seksi>
        </>
      )}
    </>
  )
}
