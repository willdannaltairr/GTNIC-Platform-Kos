'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { PenLine } from 'lucide-react'
import { useSession } from '@/components/session/session-provider'
import { EmptyRow, Panel, StatusBadge } from '@/components/dashboard/kit'
import { Bintang } from '@/components/ulasan/bintang'
import { fetchUlasanSaya, type Ulasan } from '@/lib/reviews'
import { formatTanggal } from '@/lib/format'
import { useLanguage } from '@/components/language/language-provider'
import { fill } from '@/lib/i18n'
import { panelDict } from '@/lib/i18n-panel'

/**
 * Ulasan milik pembaca sendiri.
 *
 * Penghuni melihat ulasan yang ia tulis beserta keputusan moderasinya, pemilik
 * melihat ulasan yang sudah tayang di propertinya. Penyaringnya di server, jadi
 * halaman ini tidak memilih sumbernya sendiri.
 *
 * Catatan moderasi ditampilkan apa adanya, termasuk yang menolak: ulasan yang
 * hilang tanpa penjelasan membuat penulisnya mengira platform yang salah.
 */
export default function UlasanPage() {
  const { user, status } = useSession()
  const { locale } = useLanguage()
  const t = panelDict[locale].ulasanList
  const [daftar, setDaftar] = useState<Ulasan[] | null>(null)
  const [siap, setSiap] = useState(false)

  useEffect(() => {
    let aktif = true

    if (status === 'memuat') return

    if (status === 'tamu' || !user) {
      setSiap(true)
      return
    }

    void fetchUlasanSaya().then((hasil) => {
      if (!aktif) return
      setDaftar(hasil)
      setSiap(true)
    })

    return () => {
      aktif = false
    }
  }, [status, user])

  if (status === 'memuat' || !siap) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="h-8 w-40 animate-pulse rounded bg-muted" />
        <div className="mt-6 h-64 animate-pulse rounded-2xl bg-muted" />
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

  const penghuni = user.role === 'TENANT'

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-balance font-heading font-semibold leading-[1.08] tracking-[-0.035em] text-[clamp(1.75rem,3.6vw,2.6rem)]">
            {penghuni ? t.tenantTitle : t.ownerTitle}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {penghuni ? t.tenantDesc : t.ownerDesc}
          </p>
        </div>

        {penghuni && (
          <Link
            href="/ulasan/baru"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
          >
            <PenLine className="size-4" aria-hidden="true" />
            {t.writeReview}
          </Link>
        )}
      </header>

      <div className="mt-6">
        <Panel title={t.panelTitle} description={panelDict[locale].common.newestFirst}>
          {daftar === null ? (
            <EmptyRow>{t.loadError}</EmptyRow>
          ) : daftar.length === 0 ? (
            <EmptyRow>
              {penghuni ? t.emptyTenant : t.emptyOwner}
            </EmptyRow>
          ) : (
            <ul className="divide-y divide-border">
              {daftar.map((item) => (
                <li key={item.id} className="py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      {item.propertySlug ? (
                        <Link
                          href={`/kos/${item.propertySlug}`}
                          className="text-sm font-semibold hover:underline"
                        >
                          {item.propertyName ?? t.kosFallback}
                        </Link>
                      ) : (
                        <p className="text-sm font-semibold">{item.propertyName ?? t.kosFallback}</p>
                      )}

                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {penghuni ? formatTanggal(item.createdAt, locale) : `${item.tenantName} · ${formatTanggal(item.createdAt, locale)}`}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Bintang nilai={item.rating} ukuran="sm" sertakanAngka />
                      {item.status && <StatusBadge status={item.status} jenis="ulasan" locale={locale} />}
                    </div>
                  </div>

                  {item.content && (
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {item.content}
                    </p>
                  )}

                  {/* Rincian per aspek hanya ditampilkan kalau ada yang mengisinya. */}
                  {(
                    [
                      [t.aspects.cleanliness, item.cleanlinessRating],
                      [t.aspects.location, item.locationRating],
                      [t.aspects.facilities, item.facilitiesRating],
                      [t.aspects.ownerService, item.ownerServiceRating],
                    ] as const
                  ).some(([, nilai]) => nilai != null) && (
                    <dl className="mt-3 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
                      {(
                        [
                          [t.aspects.cleanliness, item.cleanlinessRating],
                          [t.aspects.location, item.locationRating],
                          [t.aspects.facilities, item.facilitiesRating],
                          [t.aspects.ownerService, item.ownerServiceRating],
                        ] as const
                      ).map(([label, nilai]) =>
                        nilai == null ? null : (
                          <div key={label} className="flex items-center justify-between gap-2">
                            <dt className="text-xs text-muted-foreground">{label}</dt>
                            <dd>
                              <Bintang nilai={nilai} ukuran="sm" sertakanAngka />
                            </dd>
                          </div>
                        ),
                      )}
                    </dl>
                  )}

                  {item.moderationNotes && (
                    <p className="mt-3 rounded-xl bg-muted px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
                      {fill(t.adminNote, { notes: item.moderationNotes })}
                    </p>
                  )}

                  {penghuni && item.status !== 'HIDDEN' && (
                    <div className="mt-3">
                      <Link
                        href={`/ulasan/${item.id}`}
                        className="inline-flex h-9 items-center rounded-lg border border-border px-3 text-sm font-medium transition-colors hover:bg-muted"
                      >
                        {t.editReview}
                      </Link>
                    </div>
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
