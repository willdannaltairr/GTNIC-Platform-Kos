'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSession } from '@/components/session/session-provider'
import { EmptyRow, Panel, StatCard, StatusBadge } from '@/components/dashboard/kit'
import {
  fetchAktivitasAdmin,
  fetchPropertiAdmin,
  fetchRingkasanAdmin,
  type AktivitasAdmin,
  type PropertiAdmin,
  type RingkasanAdmin,
} from '@/lib/admin'
import { formatRupiah, formatTanggal } from '@/lib/format'
import { useLanguage } from '@/components/language/language-provider'
import { fill } from '@/lib/i18n'
import { panelDict } from '@/lib/i18n-panel'

/**
 * Dashboard admin.
 *
 * Isinya baru dimuat setelah sesi terbukti berperan ADMIN. Memuatnya lebih
 * dulu hanya menghasilkan tiga permintaan yang pasti ditolak server, dan
 * halaman yang menampilkan "gagal dimuat" padahal sebabnya bukan kegagalan.
 */
export default function AdminDashboardPage() {
  const { user, status } = useSession()
  const { locale } = useLanguage()
  const t = panelDict[locale].adminDashboard
  const [ringkasan, setRingkasan] = useState<RingkasanAdmin | null>(null)
  const [properti, setProperti] = useState<PropertiAdmin[] | null>(null)
  const [aktivitas, setAktivitas] = useState<AktivitasAdmin[] | null>(null)
  const [siap, setSiap] = useState(false)

  const admin = user?.role === 'ADMIN'

  useEffect(() => {
    let aktif = true

    if (status === 'memuat') return

    if (status === 'tamu' || !user || user.role !== 'ADMIN') {
      setSiap(true)
      return
    }

    void Promise.all([
      fetchRingkasanAdmin(),
      fetchPropertiAdmin({ status: 'UNDER_REVIEW' }),
      fetchAktivitasAdmin(5),
    ]).then(([r, p, a]) => {
      if (!aktif) return
      setRingkasan(r)
      setProperti(p)
      setAktivitas(a)
      setSiap(true)
    })

    return () => {
      aktif = false
    }
  }, [status, user])

  if (status === 'memuat' || !siap) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="h-8 w-56 animate-pulse rounded bg-muted" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="h-24 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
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

  if (!admin) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="text-balance font-heading text-2xl font-semibold tracking-[-0.03em]">{t.adminOnlyTitle}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.adminOnlyText}</p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex h-11 items-center rounded-xl border border-border px-6 text-sm font-medium transition-colors hover:bg-muted"
        >
          {t.backToDashboard}
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <header>
        <h1 className="text-balance font-heading font-semibold leading-[1.08] tracking-[-0.035em] text-[clamp(1.75rem,3.6vw,2.6rem)]">{t.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t.desc}</p>

        {/* Navigasi antar bagian panel: ketiganya pekerjaan yang berbeda, dan
            tanpa daftar ini bagian yang tidak disebut di halaman ini hanya bisa
            ditemukan dari mengingat alamatnya. */}
        <nav aria-label={t.navAria} className="mt-4 flex flex-wrap gap-2">
          {['/admin/properti', '/admin/ulasan', '/admin/konfirmasi-ketersediaan', '/admin/pemilik', '/admin/pengguna'].map(
            (href, index) => {
              const label = t.navLabels[index]
              const item = { label, href }
              return (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex h-9 items-center rounded-lg border border-border px-3 text-sm font-medium transition-colors hover:bg-muted"
            >
              {item.label}
            </Link>
              );
            },
          )}
        </nav>
      </header>

      {ringkasan === null ? (
        <p className="mt-6 rounded-2xl border border-dashed border-border px-5 py-10 text-center text-sm text-muted-foreground">
          {t.loadError}
        </p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label={t.stats.users}
            value={ringkasan.totalPengguna}
            hint={fill(t.stats.usersHint, {
              active: ringkasan.penggunaAktif,
              owners: ringkasan.totalPemilik,
            })}
          />
          <StatCard
            label={t.stats.properties}
            value={ringkasan.totalProperti}
            hint={fill(t.stats.propertiesHint, { count: ringkasan.propertiMenungguVerifikasi })}
          />
          <StatCard
            label={t.stats.bookings}
            value={ringkasan.totalBooking}
            hint={fill(t.stats.bookingsHint, { count: ringkasan.bookingBulanIni })}
          />
          <StatCard
            label={t.stats.paidTransactions}
            value={ringkasan.totalTransaksi}
            hint={
              ringkasan.nilaiTransaksi > 0
                ? formatRupiah(ringkasan.nilaiTransaksi, locale)
                : t.stats.noTransactionsYet
            }
          />
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Panel title={t.pendingTitle} description={t.pendingDesc}>
          {properti === null ? (
            <EmptyRow>{t.pendingLoadError}</EmptyRow>
          ) : properti.length === 0 ? (
            <EmptyRow>{t.pendingEmpty}</EmptyRow>
          ) : (
            <ul className="divide-y divide-border">
              {properti.slice(0, 5).map((item) => (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/properti/${item.id}`}
                      className="truncate text-sm font-medium hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.city} · {item.ownerName} ·{' '}
                      {fill(t.roomsSuffix, { count: item.totalRooms })}
                    </p>
                  </div>
                  <StatusBadge status={item.verificationStatus} jenis="verifikasi" locale={locale} />
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 border-t border-border pt-4">
            <Link
              href="/admin/properti"
              className="text-sm font-semibold text-primary hover:text-primary-strong"
            >
              {t.viewAllProperties}
            </Link>
          </div>
        </Panel>

        <Panel title={t.activityTitle} description={t.activityDesc}>
          {aktivitas === null ? (
            <EmptyRow>{t.activityLoadError}</EmptyRow>
          ) : aktivitas.length === 0 ? (
            <EmptyRow>{t.activityEmpty}</EmptyRow>
          ) : (
            <ul className="divide-y divide-border">
              {aktivitas.map((item) => (
                <li key={item.id} className="py-3">
                  <p className="text-sm font-medium">{t.actionLabels[item.action] ?? item.action}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {item.actorName} · {formatTanggal(item.createdAt, locale)}
                  </p>
                  {item.reason && (
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground/90">
                      {item.reason}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  )
}

