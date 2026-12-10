'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { RefreshCw, Search } from 'lucide-react'
import { useSession } from '@/components/session/session-provider'
import { EmptyRow, Panel, StatusBadge } from '@/components/dashboard/kit'
import { fetchPemilikAdmin, type PemilikAdmin } from '@/lib/owner-verification'
import { formatTanggal } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/components/language/language-provider'
import { fill } from '@/lib/i18n'
import { panelDict } from '@/lib/i18n-panel'

/**
 * Verifikasi pemilik kos di panel admin.
 *
 * Daftarnya memuat seluruh pemilik, bukan hanya yang menunggu, dengan
 * penyaring status. Admin perlu memeriksa pemilik yang sudah terverifikasi
 * juga, misalnya ketika ada laporan, dan memisahkannya ke halaman lain hanya
 * menambah satu tempat yang harus dibuka.
 *
 * Yang menunggu keputusan tampil lebih dulu, dan urutan itu datang dari server:
 * menyortirnya lagi di sini hanya akan menghasilkan dua urutan yang berbeda
 * antara halaman pertama dan halaman berikutnya.
 */

const TAB_STATUS: (string | undefined)[] = [
  'UNDER_REVIEW',
  'REJECTED',
  'NOT_SUBMITTED',
  'VERIFIED',
  undefined,
]

export default function AdminPemilikPage() {
  const { user, status } = useSession()
  const { locale } = useLanguage()
  const t = panelDict[locale].adminPemilik
  const TAB = t.tabs.map((label, index) => ({ label, status: TAB_STATUS[index] }))
  const [tab, setTab] = useState(0)
  const [cari, setCari] = useState('')
  const [kataKunci, setKataKunci] = useState('')
  const [daftar, setDaftar] = useState<PemilikAdmin[] | null>(null)
  const [siap, setSiap] = useState(false)

  const admin = user?.role === 'ADMIN'

  const muat = useCallback(async (statusFilter?: string, q?: string): Promise<void> => {
    setDaftar(await fetchPemilikAdmin({ status: statusFilter, q }))
  }, [])

  useEffect(() => {
    let aktif = true

    if (status === 'memuat') return

    if (status === 'tamu' || !user || user.role !== 'ADMIN') {
      setSiap(true)
      return
    }

    void fetchPemilikAdmin({
      status: TAB[tab].status,
      q: kataKunci.trim() || undefined,
    }).then((hasil) => {
      if (!aktif) return
      setDaftar(hasil)
      setSiap(true)
    })

    return () => {
      aktif = false
    }
  }, [status, user, tab, kataKunci])

  if (status === 'memuat' || !siap) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="h-8 w-56 animate-pulse rounded bg-muted" />
        <div className="mt-6 h-80 animate-pulse rounded-2xl bg-muted" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="text-balance font-heading text-2xl font-semibold tracking-[-0.03em]">{t.signInTitle}</h1>
        <Link
          href="/masuk"
          className="mt-6 inline-flex h-11 items-center rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
        >
          {panelDict[locale].common.signIn}
        </Link>
      </div>
    )
  }

  if (!admin) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="text-balance font-heading text-2xl font-semibold tracking-[-0.03em]">{t.adminOnlyTitle}</h1>
        <Link
          href="/admin"
          className="mt-6 inline-flex h-11 items-center rounded-xl border border-border px-6 text-sm font-medium transition-colors hover:bg-muted"
        >
          {t.backToAdminPanel}
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <header>
        <h1 className="text-balance font-heading font-semibold leading-[1.08] tracking-[-0.035em] text-[clamp(1.75rem,3.6vw,2.6rem)]">{t.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t.desc}</p>
      </header>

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

      <form
        onSubmit={(event) => {
          event.preventDefault()
          setKataKunci(cari)
        }}
        className="mt-4 flex flex-wrap gap-2"
      >
        <label className="flex h-10 flex-1 items-center gap-2 rounded-xl border border-border bg-background px-3 sm:max-w-sm">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="sr-only">{t.searchSr}</span>
          <input
            value={cari}
            onChange={(event) => setCari(event.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </label>
        <button
          type="submit"
          className="inline-flex h-10 items-center rounded-xl border border-border px-4 text-sm font-medium transition-colors hover:bg-muted"
        >
          {t.searchButton}
        </button>
      </form>

      <div className="mt-6">
        <Panel title={t.panelTitle} description={t.panelDesc}>
          {daftar === null ? (
            <EmptyRow>{t.loadError}</EmptyRow>
          ) : daftar.length === 0 ? (
            <EmptyRow>{t.empty}</EmptyRow>
          ) : (
            <ul className="divide-y divide-border">
              {daftar.map((item) => (
                <li key={item.id} className="py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{item.fullName}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{item.email}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {fill(t.documentsCount, { count: item.totalDocuments })}
                        {item.businessName ? ` · ${item.businessName}` : ''}
                        {item.phoneNumber ? ` · ${item.phoneNumber}` : ''}
                      </p>
                      {item.verifiedAt && (
                        <p className="mt-0.5 text-xs text-muted-foreground/80">
                          {fill(t.verifiedOn, { date: formatTanggal(item.verifiedAt, locale) })}
                        </p>
                      )}
                    </div>

                    <StatusBadge status={item.status} jenis="pemilik" locale={locale} />
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      href={`/admin/pemilik/${item.id}`}
                      className="inline-flex h-9 items-center rounded-lg border border-border px-3 text-sm font-medium transition-colors hover:bg-muted"
                    >
                      {t.inspectDocuments}
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        <button
          type="button"
          onClick={() => void muat(TAB[tab].status, kataKunci.trim() || undefined)}
          className="inline-flex items-center gap-1.5 font-medium text-primary hover:text-primary-strong"
        >
          <RefreshCw className="size-3.5" aria-hidden="true" />
          {t.reloadList}
        </button>
      </p>
    </div>
  )
}
