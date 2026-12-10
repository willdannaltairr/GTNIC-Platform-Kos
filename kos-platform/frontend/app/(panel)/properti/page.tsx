'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Loader2, Plus } from 'lucide-react'
import { useSession } from '@/components/session/session-provider'
import { EmptyRow, Panel, StatusBadge } from '@/components/dashboard/kit'
import {
  fetchMyProperties,
  submitPropertyForReview,
  setPropertyPublication,
  type PropertiKelola,
} from '@/lib/my-properties'
import { formatRupiah } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/components/language/language-provider'
import { fill } from '@/lib/i18n'
import { panelDict } from '@/lib/i18n-panel'

/**
 * Daftar properti milik pemilik yang sedang masuk.
 *
 * Memuat properti draf dan yang belum lolos verifikasi, bukan hanya yang sudah
 * terbit. Halaman ini tempat pemilik menyelesaikan pekerjaannya, dan properti
 * yang belum terbit justru yang paling perlu ditindaklanjuti.
 *
 * Dua tombol tiap baris mengikuti keadaan propertinya: properti yang belum
 * diajukan bisa diajukan, yang sudah terverifikasi bisa diterbitkan. Tombol
 * yang tidak mungkin dipakai tidak ditampilkan sama sekali, karena tombol mati
 * hanya meninggalkan pertanyaan "kenapa tidak bisa".
 */
export default function PropertiSayaPage() {
  const { user, status } = useSession()
  const { locale } = useLanguage()
  const t = panelDict[locale].propertiList
  const [daftar, setDaftar] = useState<PropertiKelola[] | null>(null)
  const [siap, setSiap] = useState(false)
  const [sibuk, setSibuk] = useState<string | null>(null)
  const [pesan, setPesan] = useState<string | null>(null)

  const muat = async (): Promise<void> => {
    setDaftar(await fetchMyProperties())
  }

  useEffect(() => {
    let aktif = true

    if (status === 'memuat') return

    if (status === 'tamu' || !user) {
      setSiap(true)
      return
    }

    void fetchMyProperties().then((hasil) => {
      if (!aktif) return
      setDaftar(hasil)
      setSiap(true)
    })

    return () => {
      aktif = false
    }
  }, [status, user])

  const jalankan = async (id: string, aksi: () => Promise<unknown>): Promise<void> => {
    setSibuk(id)
    setPesan(null)

    try {
      await aksi()
      await muat()
    } catch (error) {
      // Pesan server menyebut sebabnya (mis. properti belum terverifikasi),
      // dan itu yang perlu dibaca pemiliknya.
      setPesan(error instanceof Error ? error.message : t.actionFailed)
    } finally {
      setSibuk(null)
    }
  }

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

  const bolehKelola = user.role === 'OWNER' || user.role === 'ADMIN'

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-balance font-heading font-semibold leading-[1.08] tracking-[-0.035em] text-[clamp(1.75rem,3.6vw,2.6rem)]">{t.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{t.desc}</p>
        </div>

        {bolehKelola && (
          <Link
            href="/properti/baru"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
          >
            <Plus className="size-4" aria-hidden="true" />
            {t.addProperty}
          </Link>
        )}
      </header>

      {!bolehKelola && (
        <p className="mt-6 rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
          {t.tenantOnly}
        </p>
      )}

      {pesan && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-rose-50 px-4 py-2.5 text-sm text-rose-700 ring-1 ring-rose-200"
        >
          {pesan}
        </p>
      )}

      {bolehKelola && (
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
                          href={`/properti/${item.id}`}
                          className="text-sm font-semibold hover:underline"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {item.district}, {item.city} ·{' '}
                          {fill(t.roomsAvailable, {
                            available: item.availableRooms,
                            total: item.totalRooms,
                          })}
                          {item.minMonthlyPrice !== null
                            ? fill(t.fromPriceSuffix, {
                                amount: formatRupiah(item.minMonthlyPrice, locale),
                              })
                            : ''}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={item.verificationStatus} jenis="verifikasi" locale={locale} />
                        <StatusBadge status={item.publicationStatus} jenis="publikasi" locale={locale} />
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <Aksi href={`/properti/${item.id}`}>{t.manage}</Aksi>

                      {item.verificationStatus === 'PENDING' || item.verificationStatus === 'REJECTED' ? (
                        <Tombol
                          onClick={() => jalankan(item.id, () => submitPropertyForReview(item.id))}
                          sibuk={sibuk === item.id}
                          utama
                        >
                          {t.submitVerification}
                        </Tombol>
                      ) : null}

                      {item.verificationStatus === 'VERIFIED' &&
                        item.publicationStatus !== 'PUBLISHED' && (
                          <Tombol
                            onClick={() =>
                              jalankan(item.id, () => setPropertyPublication(item.id, 'PUBLISHED'))
                            }
                            sibuk={sibuk === item.id}
                            utama
                          >
                            {t.publish}
                          </Tombol>
                        )}

                      {item.publicationStatus === 'PUBLISHED' && (
                        <Tombol
                          onClick={() =>
                            jalankan(item.id, () => setPropertyPublication(item.id, 'UNPUBLISHED'))
                          }
                          sibuk={sibuk === item.id}
                        >
                          {t.unpublish}
                        </Tombol>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      )}
    </div>
  )
}

function Aksi({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex h-9 items-center rounded-lg border border-border px-3 text-sm font-medium transition-colors hover:bg-muted"
    >
      {children}
    </Link>
  )
}

function Tombol({
  children,
  onClick,
  sibuk,
  utama = false,
}: {
  children: React.ReactNode
  onClick: () => void
  sibuk: boolean
  utama?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={sibuk}
      className={cn(
        'inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors disabled:opacity-60',
        utama
          ? 'bg-primary text-primary-foreground hover:bg-primary-strong'
          : 'border border-border hover:bg-muted',
      )}
    >
      {sibuk && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}
