'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Loader2 } from 'lucide-react'
import { useSession } from '@/components/session/session-provider'
import { EmptyRow, Panel } from '@/components/dashboard/kit'
import {
  fetchKonfirmasiAdmin,
  moderasiKonfirmasi,
  type KonfirmasiAdmin,
  type ModerasiKonfirmasi,
} from '@/lib/availability-confirmations'
import { formatTanggal } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/components/language/language-provider'
import { fill } from '@/lib/i18n'
import { panelDict } from '@/lib/i18n-panel'

/**
 * Moderasi konfirmasi ketersediaan komunitas oleh admin.
 *
 * Satu halaman memuat konfirmasi yang tampil maupun yang disembunyikan, dengan
 * penyaring status. Penyembunyian wajib beralasan dan alasannya disimpan,
 * sama seperti moderasi ulasan; server tetap menolak yang tanpa alasan.
 */

const TAB_STATUS: (ModerasiKonfirmasi | undefined)[] = ['VISIBLE', 'HIDDEN', undefined]

const NADA_KONFIRMASI: Record<string, string> = {
  AVAILABLE: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  FULL: 'bg-rose-50 text-rose-700 ring-rose-200',
}

const NADA_MODERASI: Record<string, string> = {
  VISIBLE: 'bg-muted text-muted-foreground ring-border',
  HIDDEN: 'bg-amber-50 text-amber-800 ring-amber-200',
}

export default function AdminKonfirmasiPage() {
  const { user, status } = useSession()
  const { locale } = useLanguage()
  const t = panelDict[locale].adminKonfirmasiKetersediaan
  const TAB = t.tabs.map((label, index) => ({ label, status: TAB_STATUS[index] }))
  const [tab, setTab] = useState(0)
  const [daftar, setDaftar] = useState<KonfirmasiAdmin[] | null>(null)
  const [siap, setSiap] = useState(false)
  const [sibuk, setSibuk] = useState<string | null>(null)
  const [pesan, setPesan] = useState<string | null>(null)
  const [catatan, setCatatan] = useState<Record<string, string>>({})

  const admin = user?.role === 'ADMIN'

  const muat = useCallback(async (statusFilter?: ModerasiKonfirmasi): Promise<void> => {
    setDaftar(await fetchKonfirmasiAdmin(statusFilter))
  }, [])

  useEffect(() => {
    let aktif = true

    if (status === 'memuat') return

    if (status === 'tamu' || !user || user.role !== 'ADMIN') {
      setSiap(true)
      return
    }

    void fetchKonfirmasiAdmin(TAB[tab].status).then((hasil) => {
      if (!aktif) return
      setDaftar(hasil)
      setSiap(true)
    })

    return () => {
      aktif = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, user, tab])

  const putuskan = async (id: string, keputusan: ModerasiKonfirmasi): Promise<void> => {
    const alasan = (catatan[id] ?? '').trim()

    if (keputusan === 'HIDDEN' && alasan.length < 10) {
      setPesan(t.reasonTooShort)
      return
    }

    setSibuk(id)
    setPesan(null)

    try {
      await moderasiKonfirmasi(id, { status: keputusan, notes: alasan || undefined })
      await muat(TAB[tab].status)
      setCatatan((lama) => ({ ...lama, [id]: '' }))
    } catch (error) {
      setPesan(error instanceof Error ? error.message : t.decisionNotSaved)
    } finally {
      setSibuk(null)
    }
  }

  if (status === 'memuat' || !siap) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="h-8 w-56 animate-pulse rounded bg-muted" />
        <div className="mt-6 h-80 animate-pulse rounded-2xl bg-muted" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="text-balance font-heading text-2xl font-semibold tracking-[-0.03em]">
          {t.signInTitle}
        </h1>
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
        <h1 className="text-balance font-heading text-2xl font-semibold tracking-[-0.03em]">
          {t.adminOnlyTitle}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.adminOnlyText}</p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex h-11 items-center rounded-xl border border-border px-6 text-sm font-medium transition-colors hover:bg-muted"
        >
          {t.adminPanelLink}
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-balance font-heading font-semibold leading-[1.08] tracking-[-0.035em] text-[clamp(1.75rem,3.6vw,2.6rem)]">
            {t.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.desc}</p>
        </div>

        <Link
          href="/admin"
          className="inline-flex h-10 items-center rounded-xl border border-border px-4 text-sm font-medium transition-colors hover:bg-muted"
        >
          {t.adminPanelLink}
        </Link>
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
            <EmptyRow>{t.empty}</EmptyRow>
          ) : (
            <ul className="divide-y divide-border">
              {daftar.map((item) => (
                <li key={item.id} className="py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/kos/${item.propertySlug}`}
                        className="text-sm font-semibold hover:underline"
                      >
                        {item.propertyName || t.kosFallback}
                      </Link>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {item.userName} - {item.userEmail}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {fill(t.periodLine, {
                          period: item.period,
                          date: formatTanggal(item.createdAt, locale),
                        })}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          'rounded-full px-2 py-1 text-[11px] font-medium ring-1',
                          NADA_KONFIRMASI[item.status] ?? 'bg-muted ring-border',
                        )}
                      >
                        {item.status === 'AVAILABLE' ? t.statusAvailable : t.statusFull}
                      </span>
                      <span
                        className={cn(
                          'rounded-full px-2 py-1 text-[11px] font-medium ring-1',
                          NADA_MODERASI[item.moderationStatus] ?? 'bg-muted ring-border',
                        )}
                      >
                        {item.moderationStatus === 'HIDDEN' ? t.statusHidden : t.statusVisible}
                      </span>
                    </div>
                  </div>

                  {item.moderationNotes && (
                    <p className="mt-3 rounded-xl bg-muted px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
                      {item.moderatedByName
                        ? fill(t.decisionNoteBy, {
                            name: item.moderatedByName,
                            notes: item.moderationNotes,
                          })
                        : fill(t.decisionNote, { notes: item.moderationNotes })}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap gap-2">
                    {item.moderationStatus !== 'VISIBLE' && (
                      <button
                        type="button"
                        onClick={() => putuskan(item.id, 'VISIBLE')}
                        disabled={sibuk === item.id}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong disabled:opacity-60"
                      >
                        {sibuk === item.id && (
                          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                        )}
                        {t.restore}
                      </button>
                    )}

                    {item.moderationStatus !== 'HIDDEN' && (
                      <button
                        type="button"
                        onClick={() => putuskan(item.id, 'HIDDEN')}
                        disabled={sibuk === item.id}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rose-600 px-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
                      >
                        {sibuk === item.id && (
                          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                        )}
                        {t.hide}
                      </button>
                    )}
                  </div>

                  <label className="mt-2 block">
                    <span className="text-xs font-medium">{t.reasonLabel}</span>
                    <input
                      value={catatan[item.id] ?? ''}
                      onChange={(event) =>
                        setCatatan((lama) => ({ ...lama, [item.id]: event.target.value }))
                      }
                      maxLength={1000}
                      placeholder={t.reasonPlaceholder}
                      className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  )
}
