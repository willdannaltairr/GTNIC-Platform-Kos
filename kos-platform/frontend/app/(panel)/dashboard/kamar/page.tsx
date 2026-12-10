'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { BellRing, DoorOpen, Loader2, Search, TriangleAlert } from 'lucide-react'
import { useSession } from '@/components/session/session-provider'
import { EmptyRow, Panel, StatKartu, StatusBadge } from '@/components/dashboard/kit'
import { fetchDashboardOwner, type DashboardOwner, type KamarPemilik } from '@/lib/dashboard'
import { ingatkanTagihan } from '@/lib/invoices'
import { formatRupiah, formatTanggal } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/components/language/language-provider'
import { fill, type Locale } from '@/lib/i18n'
import { panelDict } from '@/lib/i18n-panel'

/** Status tagihan yang masih menunggu uang; yang lain tidak perlu diingatkan. */
const BELUM_LUNAS = ['UNPAID', 'PARTIALLY_PAID', 'OVERDUE']

const labelBayar = (kamar: KamarPemilik, locale: Locale): string => {
  const keadaan = panelDict[locale].dashboardKamar.payStates
  if (!kamar.tenantName) return keadaan.noTenant
  if (!kamar.invoiceId) return keadaan.noInvoice
  return keadaan.hasInvoice
}

/**
 * Kamar dan penyewanya.
 *
 * Satu baris per kamar, bukan per tagihan: pertanyaan yang dibawa pemilik ke
 * halaman ini adalah "kamar ini sudah bayar atau belum", dan daftar tagihan
 * tidak bisa menjawabnya untuk kamar yang belum pernah ditagih sama sekali.
 *
 * Kamar kosong tetap ditampilkan dengan keterangan bahwa belum ada penghuni.
 * Menyembunyikannya membuat halaman ini tampak seperti daftar tunggakan,
 * padahal yang dicari pemilik sering justru kamar mana yang masih kosong.
 *
 * Pengingat dikirim satu per satu, bukan borongan: jumlah tunggakan per pemilik
 * biasanya sedikit, dan pengingat yang terkirim ke orang yang salah lebih mahal
 * daripada satu klik tambahan.
 */
export default function KamarPage() {
  const { user, status } = useSession()
  const { locale } = useLanguage()
  const t = panelDict[locale].dashboardKamar
  const [data, setData] = useState<DashboardOwner | null>(null)
  const [siap, setSiap] = useState(false)
  const [sibuk, setSibuk] = useState<string | null>(null)
  const [pesan, setPesan] = useState<{ nada: 'sukses' | 'bahaya'; teks: string } | null>(null)
  const [cari, setCari] = useState('')
  const [saring, setSaring] = useState<'semua' | 'terisi' | 'kosong' | 'belum-bayar'>('semua')

  const pemilik = user?.role === 'OWNER' || user?.role === 'ADMIN'

  const muat = useCallback(async (): Promise<void> => {
    setData(await fetchDashboardOwner())
  }, [])

  useEffect(() => {
    let aktif = true

    if (status === 'memuat') return

    if (status === 'tamu' || !user || !pemilik) {
      setSiap(true)
      return
    }

    void fetchDashboardOwner().then((hasil) => {
      if (!aktif) return
      setData(hasil)
      setSiap(true)
    })

    return () => {
      aktif = false
    }
  }, [status, user, pemilik])

  const kamar = data?.kamar ?? []

  const tersaring = useMemo(() => {
    const kata = cari.trim().toLowerCase()

    return kamar.filter((item) => {
      const cocokKata =
        kata === '' ||
        item.roomNumber.toLowerCase().includes(kata) ||
        item.propertyName.toLowerCase().includes(kata) ||
        (item.tenantName ?? '').toLowerCase().includes(kata)

      const cocokSaring =
        saring === 'semua'
          ? true
          : saring === 'terisi'
            ? item.tenantName !== null
            : saring === 'kosong'
              ? item.tenantName === null
              : item.invoiceStatus !== null &&
                item.invoiceStatus !== 'PAID' &&
                item.invoiceStatus !== 'CANCELLED' &&
                BELUM_LUNAS.includes(item.invoiceStatus)

      return cocokKata && cocokSaring
    })
  }, [kamar, cari, saring])

  const kirimPengingat = async (item: KamarPemilik): Promise<void> => {
    if (!item.invoiceId) return

    setSibuk(item.invoiceId)
    setPesan(null)

    try {
      const hasil = await ingatkanTagihan(item.invoiceId)
      setPesan({
        nada: 'sukses',
        teks: fill(t.reminderSent, { target: hasil.ke, room: item.roomNumber }),
      })
    } catch (error) {
      setPesan({
        nada: 'bahaya',
        teks: error instanceof Error ? error.message : t.reminderFailed,
      })
    } finally {
      setSibuk(null)
    }
  }

  if (status === 'memuat' || !siap) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-72 animate-pulse rounded-2xl bg-muted" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-24 text-center sm:px-6">
        <h1 className="text-balance font-heading text-2xl font-semibold tracking-[-0.03em]">
          {t.signInTitle}
        </h1>
        <Link
          href="/masuk"
          className="mt-6 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
        >
          {panelDict[locale].common.signIn}
        </Link>
      </div>
    )
  }

  if (!pemilik) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-24 text-center sm:px-6">
        <h1 className="text-balance font-heading text-2xl font-semibold tracking-[-0.03em]">
          {t.ownerOnlyTitle}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.ownerOnlyText}</p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex h-11 items-center rounded-full border border-border px-6 text-sm font-semibold transition-colors hover:border-primary/40"
        >
          {t.backToSummary}
        </Link>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <EmptyRow>{t.loadError}</EmptyRow>
      </div>
    )
  }

  const belumBayar = kamar.filter(
    (item) => item.invoiceStatus !== null && BELUM_LUNAS.includes(item.invoiceStatus),
  )
  const totalTunggakan = belumBayar.reduce(
    (jumlah, item) => jumlah + Math.max(0, (item.totalAmount ?? 0) - (item.paidAmount ?? 0)),
    0,
  )

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-balance font-heading text-2xl font-semibold tracking-[-0.03em]">
            {t.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{t.desc}</p>
        </div>

        <Link
          href="/dashboard/kalender"
          className="inline-flex h-11 shrink-0 items-center rounded-full border border-border px-6 text-sm font-semibold transition-colors hover:border-primary/40 hover:bg-accent/40"
        >
          {t.viewPaymentCalendar}
        </Link>
      </header>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatKartu label={t.stats.totalRooms} value={kamar.length} icon={DoorOpen} />
        <StatKartu
          label={t.stats.occupied}
          value={kamar.filter((item) => item.tenantName !== null).length}
          hint={fill(t.stats.vacantHint, {
            count: kamar.filter((item) => item.tenantName === null).length,
          })}
          icon={DoorOpen}
        />
        <StatKartu
          label={t.stats.unpaid}
          value={belumBayar.length}
          hint={fill(t.stats.unpaidHint, { amount: formatRupiah(totalTunggakan, locale) })}
          icon={TriangleAlert}
        />
        <StatKartu
          label={t.stats.remindersAvailable}
          value={belumBayar.filter((item) => item.invoiceId).length}
          hint={t.stats.remindersHint}
          icon={BellRing}
        />
      </div>

      {pesan && (
        <p
          role="status"
          className={cn(
            'mt-5 rounded-xl px-3 py-2.5 text-sm ring-1',
            pesan.nada === 'sukses'
              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
              : 'bg-rose-50 text-rose-700 ring-rose-200',
          )}
        >
          {pesan.teks}
        </p>
      )}

      <Panel title={t.panelTitle} description={t.panelDesc}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <span className="sr-only">{t.searchSr}</span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              value={cari}
              onChange={(event) => setCari(event.target.value)}
              placeholder={t.searchPlaceholder}
              className="h-10 w-full rounded-full border border-border bg-background pl-9 pr-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>

          <div className="flex flex-wrap gap-1.5">
            {(['semua', 'terisi', 'kosong', 'belum-bayar'] as const).map((nilai) => {
              const teks = t.filters[nilai]
              return (
              <button
                key={nilai}
                type="button"
                onClick={() => setSaring(nilai)}
                aria-pressed={saring === nilai}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
                  saring === nilai
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:text-foreground',
                )}
              >
                {teks}
              </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          {tersaring.length === 0 ? (
            <EmptyRow>{kamar.length === 0 ? t.emptyNoRooms : t.emptyNoMatch}</EmptyRow>
          ) : (
            <table className="w-full min-w-[46rem] border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                  <th className="py-2.5 pr-3 font-semibold">{t.columns.room}</th>
                  <th className="py-2.5 pr-3 font-semibold">{t.columns.tenant}</th>
                  <th className="py-2.5 pr-3 font-semibold">{t.columns.lease}</th>
                  <th className="py-2.5 pr-3 font-semibold">{t.columns.invoice}</th>
                  <th className="py-2.5 pr-3 font-semibold">{t.columns.due}</th>
                  <th className="py-2.5 font-semibold" />
                </tr>
              </thead>

              <tbody>
                {tersaring.map((item) => {
                  const belumLunas =
                    item.invoiceStatus !== null && BELUM_LUNAS.includes(item.invoiceStatus)
                  const sisa = Math.max(0, (item.totalAmount ?? 0) - (item.paidAmount ?? 0))

                  return (
                    <tr key={item.id} className="border-b border-border/70 last:border-b-0">
                      <td className="py-3 pr-3">
                        <Link
                          href={`/kos/${item.propertySlug}`}
                          className="font-medium hover:underline"
                        >
                          {item.roomNumber}
                        </Link>
                        <p className="mt-0.5 text-xs text-muted-foreground">{item.propertyName}</p>
                      </td>

                      <td className="py-3 pr-3">
                        {item.tenantName ? (
                          <>
                            <p className="text-sm">{item.tenantName}</p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {fill(t.perMonth, { amount: formatRupiah(item.monthlyPrice, locale) })}
                            </p>
                          </>
                        ) : (
                          <span className="text-sm text-muted-foreground">{t.noTenant}</span>
                        )}
                      </td>

                      <td className="py-3 pr-3">
                        {item.contractEndDate ? (
                          <span className="text-xs text-muted-foreground">
                            {fill(t.until, { date: formatTanggal(item.contractEndDate, locale) })}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            {item.contractId ? t.endNotSet : '-'}
                          </span>
                        )}
                      </td>

                      <td className="py-3 pr-3">
                        {item.invoiceStatus ? (
                          <div className="flex flex-col gap-1">
                            <StatusBadge status={item.invoiceStatus} jenis="invoice" locale={locale} />
                            <span className="text-xs tabular-nums text-muted-foreground">
                              {item.invoiceNumber}
                              {belumLunas && sisa > 0 ? fill(t.remainingSuffix, { amount: formatRupiah(sisa, locale) }) : ''}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">{labelBayar(item, locale)}</span>
                        )}
                      </td>

                      <td className="py-3 pr-3">
                        <span className="text-xs text-muted-foreground">
                          {item.dueDate ? formatTanggal(item.dueDate, locale) : '-'}
                        </span>
                      </td>

                      <td className="py-3 text-right">
                        {belumLunas && item.invoiceId && (
                          <button
                            type="button"
                            disabled={sibuk === item.invoiceId}
                            onClick={() => void kirimPengingat(item)}
                            className="inline-flex h-9 items-center gap-2 rounded-full border border-border px-4 text-xs font-semibold transition-colors hover:border-primary/40 hover:bg-accent/40 disabled:opacity-60"
                          >
                            {sibuk === item.invoiceId ? (
                              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <BellRing className="size-3.5" aria-hidden="true" />
                            )}
                            {t.remind}
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Ringkasannya ditaruh di bawah tabel supaya angkanya dibaca setelah
            daftarnya, bukan sebagai janji sebelum bukti. */}
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          {fill(t.footer, { shown: tersaring.length, total: kamar.length })}
        </p>
      </Panel>

      <div className="mt-4">
        <button
          type="button"
          onClick={() => void muat()}
          className="text-sm font-medium text-primary transition-colors hover:text-primary-strong"
        >
          {t.reloadData}
        </button>
      </div>
    </div>
  )
}
