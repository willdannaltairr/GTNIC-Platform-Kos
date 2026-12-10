'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Loader2 } from 'lucide-react'
import { useSession } from '@/components/session/session-provider'
import { EmptyRow, Panel, StatCard, StatusBadge } from '@/components/dashboard/kit'
import { fetchTagihan, kirimTagihan, type InvoiceStatus, type Tagihan } from '@/lib/invoices'
import { formatRupiah, formatTanggal } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/components/language/language-provider'
import { fill } from '@/lib/i18n'
import { panelDict } from '@/lib/i18n-panel'

/**
 * Daftar tagihan sewa.
 *
 * Satu halaman untuk dua peran, dengan penekanan yang berbeda: penghuni
 * membukanya untuk tahu apa yang harus dibayar dan sampai kapan, pemilik
 * membukanya untuk tahu uang mana yang belum masuk. Karena itu ringkasan
 * angkanya hanya ditampilkan pada pemilik, dan tombol kirim hanya muncul di
 * baris draf miliknya.
 *
 * Ringkasan uangnya datang dari `meta`, yang menghitung seluruh tagihan
 * pengguna ini, bukan hanya halaman yang sedang tampil.
 */

const TAB_STATUS: (InvoiceStatus | undefined)[] = [
  undefined,
  'UNPAID',
  'PARTIALLY_PAID',
  'PAID',
  'DRAFT',
  'CANCELLED',
]

export default function TagihanPage() {
  const { user, status } = useSession()
  const { locale } = useLanguage()
  const t = panelDict[locale].tagihanList
  const TAB = t.tabs.map((label, index) => ({ label, status: TAB_STATUS[index] }))
  const [tab, setTab] = useState(0)
  const [daftar, setDaftar] = useState<Tagihan[] | null>(null)
  const [ringkas, setRingkas] = useState({ belum: 0, terbayar: 0 })
  const [siap, setSiap] = useState(false)
  const [sibuk, setSibuk] = useState<string | null>(null)
  const [pesan, setPesan] = useState<string | null>(null)

  const muat = useCallback(
    async (statusFilter?: InvoiceStatus): Promise<void> => {
      const hasil = await fetchTagihan({ status: statusFilter })
      setDaftar(hasil?.items ?? null)

      if (hasil) {
        setRingkas({
          belum: hasil.meta.totalBelumDibayar,
          terbayar: hasil.meta.totalTerbayar,
        })
      }
    },
    [],
  )

  useEffect(() => {
    let aktif = true

    if (status === 'memuat') return

    if (status === 'tamu' || !user) {
      setSiap(true)
      return
    }

    void fetchTagihan({ status: TAB[tab].status }).then((hasil) => {
      if (!aktif) return
      setDaftar(hasil?.items ?? null)
      if (hasil) {
        setRingkas({
          belum: hasil.meta.totalBelumDibayar,
          terbayar: hasil.meta.totalTerbayar,
        })
      }
      setSiap(true)
    })

    return () => {
      aktif = false
    }
  }, [status, user, tab])

  const kirim = async (id: string): Promise<void> => {
    setSibuk(id)
    setPesan(null)

    try {
      await kirimTagihan(id)
      await muat(TAB[tab].status)
    } catch (error) {
      setPesan(error instanceof Error ? error.message : t.sendFailed)
    } finally {
      setSibuk(null)
    }
  }

  if (status === 'memuat' || !siap) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="mt-6 h-72 animate-pulse rounded-2xl bg-muted" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="text-balance font-heading text-2xl font-semibold tracking-[-0.03em]">{t.signInTitle}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.signInText}</p>
        <Link
          href="/masuk"
          className="mt-6 inline-flex h-11 items-center rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
        >
          {panelDict[locale].common.signIn}
        </Link>
      </div>
    )
  }

  const pemilik = user.role === 'OWNER' || user.role === 'ADMIN'

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <header>
        <h1 className="text-balance font-heading font-semibold leading-[1.08] tracking-[-0.035em] text-[clamp(1.75rem,3.6vw,2.6rem)]">
          {pemilik ? t.ownerTitle : t.tenantTitle}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {pemilik ? t.ownerDesc : t.tenantDesc}
        </p>
      </header>

      {pemilik && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <StatCard
            label={t.notReceived}
            value={formatRupiah(ringkas.belum, locale)}
            hint={t.notReceivedHint}
          />
          <StatCard
            label={t.received}
            value={formatRupiah(ringkas.terbayar, locale)}
            hint={t.receivedHint}
          />
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        {TAB.map((item, index) => (
          <button
            key={item.label}
            type="button"
            onClick={() => setTab(index)}
            aria-pressed={tab === index}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
              tab === index
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:text-foreground',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {pesan && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-rose-50 px-4 py-2.5 text-sm text-rose-700 ring-1 ring-rose-200"
        >
          {pesan}
        </p>
      )}

      <div className="mt-6">
        <Panel title={t.panelTitle} description={panelDict[locale].common.newestFirst}>
          {daftar === null ? (
            <EmptyRow>{t.loadError}</EmptyRow>
          ) : daftar.length === 0 ? (
            <EmptyRow>
              {pemilik ? t.emptyOwner : t.emptyTenant}
            </EmptyRow>
          ) : (
            <ul className="divide-y divide-border">
              {daftar.map((item) => {
                const sisa = item.remainingAmount

                return (
                  <li key={item.id} className="py-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          href={`/tagihan/${item.id}`}
                          className="text-sm font-semibold hover:underline"
                        >
                          {item.invoiceNumber} · {item.propertyName ?? t.rentFallback}
                        </Link>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {pemilik ? `${item.tenantName} · ` : ''}
                          {formatRupiah(item.totalAmount, locale)}
                          {item.dueDate
                            ? fill(t.dueSuffix, { date: formatTanggal(item.dueDate, locale) })
                            : ''}
                        </p>

                        {/* Sisa hanya ditulis ketika memang masih ada, dan
                            hanya ketika jumlahnya berbeda dari totalnya.
                            "Sisa Rp0" pada tagihan lunas hanya menambah
                            angka yang tidak perlu dibaca. */}
                        {sisa > 0 && sisa !== item.totalAmount && (
                          <p className="mt-1 text-xs font-medium text-amber-700">
                            {fill(t.remaining, {
                              remaining: formatRupiah(sisa, locale),
                              total: formatRupiah(item.totalAmount, locale),
                            })}
                          </p>
                        )}
                      </div>

                      <StatusBadge status={item.status} jenis="invoice" locale={locale} />
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <Link
                        href={`/tagihan/${item.id}`}
                        className="inline-flex h-9 items-center rounded-lg border border-border px-3 text-sm font-medium transition-colors hover:bg-muted"
                      >
                        {pemilik && item.status === 'DRAFT' ? t.review : t.viewDetail}
                      </Link>

                      {pemilik && item.status === 'DRAFT' && (
                        <button
                          type="button"
                          onClick={() => void kirim(item.id)}
                          disabled={sibuk === item.id}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-strong disabled:opacity-60"
                        >
                          {sibuk === item.id && (
                            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                          )}
                          {t.sendToTenant}
                        </button>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Panel>
      </div>

      {pemilik && (
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          {t.ownerNotePrefix}{' '}
          <Link href="/kontrak" className="font-medium text-primary hover:text-primary-strong">
            {t.ownerNoteLink}
          </Link>
          .
        </p>
      )}
    </div>
  )
}
