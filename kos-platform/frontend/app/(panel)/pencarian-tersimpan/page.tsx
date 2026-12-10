'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { BellRing, Bookmark, Loader2, Trash2 } from 'lucide-react'
import { useSession } from '@/components/session/session-provider'
import { EmptyRow } from '@/components/dashboard/kit'
import {
  fetchPencarianTersimpan,
  hapusPencarian,
  keKueriKos,
  type PencarianTersimpan,
} from '@/lib/saved-searches'
import { formatTanggal, formatRupiah } from '@/lib/format'
import { useLanguage } from '@/components/language/language-provider'
import { fill, type Locale } from '@/lib/i18n'
import { panelDict } from '@/lib/i18n-panel'

/**
 * Daftar pencarian tersimpan.
 *
 * Yang ditampilkan adalah penyaring yang tersimpan beserta kapan pencarian itu
 * terakhir menghasilkan pemberitahuan. Waktu itu ditaruh di tiap baris karena
 * pertanyaan pertama pemiliknya biasanya "apakah ini masih jalan", dan tanpa
 * keterangan itu ia tidak punya cara tahu selain menunggu pemberitahuan yang
 * mungkin memang belum ada.
 *
 * Pemberitahuannya sendiri muncul di halaman notifikasi seperti notifikasi lain.
 * Halaman ini tempat mengelola pencariannya: melihat, membuka hasilnya lagi, dan
 * menghapus yang sudah tidak dipakai.
 */
/** Ringkasan penyaring terlokalisasi; logikanya mengikuti ringkasPenyaring di lib. */
const ringkasT = (
  filters: Record<string, string | number | undefined>,
  locale: Locale,
): string[] => {
  const s = panelDict[locale].savedSearches.summary
  const bagian: string[] = []
  const teks = (nilai: unknown): string => (nilai === undefined || nilai === '' ? '' : String(nilai))
  const q = teks(filters.q)
  if (q) bagian.push(`"${q}"`)
  const city = teks(filters.city)
  if (city) bagian.push(city)
  const district = teks(filters.district)
  if (district) bagian.push(district)
  const type = teks(filters.type)
  if (type) {
    bagian.push(type === 'KOS_PUTRA' ? s.typePutra : type === 'KOS_PUTRI' ? s.typePutri : s.typeCampur)
  }
  const bathroom = teks(filters.bathroom)
  if (bathroom) bagian.push(bathroom === 'private' ? s.bathroomPrivate : s.bathroomShared)
  const min = Number(filters.minPrice)
  const max = Number(filters.maxPrice)
  const rupiah = (nilai: number): string => formatRupiah(nilai, locale)
  if (Number.isFinite(min) && min > 0 && Number.isFinite(max) && max > 0) {
    bagian.push(fill(s.range, { min: rupiah(min), max: rupiah(max) }))
  } else if (Number.isFinite(max) && max > 0) {
    bagian.push(fill(s.under, { max: rupiah(max) }))
  } else if (Number.isFinite(min) && min > 0) {
    bagian.push(fill(s.above, { min: rupiah(min) }))
  }
  const fasilitas = teks(filters.facilities)
  if (fasilitas) {
    const jumlah = fasilitas.split(',').filter(Boolean).length
    bagian.push(fill(s.facilities, { count: jumlah }))
  }
  return bagian
}

export default function PencarianTersimpanPage() {
  const { user, status } = useSession()
  const { locale } = useLanguage()
  const t = panelDict[locale].savedSearches
  const [daftar, setDaftar] = useState<PencarianTersimpan[] | null>(null)
  const [siap, setSiap] = useState(false)
  const [sedangHapus, setSedangHapus] = useState<string | null>(null)
  const [pesan, setPesan] = useState<string | null>(null)

  const muat = useCallback(async (): Promise<void> => {
    setDaftar(await fetchPencarianTersimpan())
  }, [])

  useEffect(() => {
    let aktif = true

    if (status === 'memuat') return

    if (status === 'tamu' || !user) {
      setSiap(true)
      return
    }

    void fetchPencarianTersimpan().then((hasil) => {
      if (!aktif) return
      setDaftar(hasil)
      setSiap(true)
    })

    return () => {
      aktif = false
    }
  }, [status, user])

  const hapus = async (item: PencarianTersimpan): Promise<void> => {
    setSedangHapus(item.id)
    setPesan(null)

    const berhasil = await hapusPencarian(item.id)

    if (berhasil) {
      setPesan(fill(t.deleted, { name: item.name }))
      await muat()
    } else {
      setPesan(fill(t.deleteFailed, { name: item.name }))
    }

    setSedangHapus(null)
  }

  if (status === 'memuat' || !siap) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="h-8 w-56 animate-pulse rounded bg-muted" />
        <div className="mt-6 space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-24 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="text-balance font-heading text-2xl font-semibold tracking-[-0.035em] text-[clamp(1.75rem,3.6vw,2.6rem)]">
          {t.signInTitle}
        </h1>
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

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <header>
        <h1 className="text-balance font-heading font-semibold leading-[1.08] tracking-[-0.035em] text-[clamp(1.75rem,3.6vw,2.6rem)]">
          {t.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{t.desc}</p>
      </header>

      {pesan && (
        <p className="mt-5 rounded-2xl bg-accent/60 px-4 py-3 text-sm text-accent-foreground ring-1 ring-primary/15">
          {pesan}
        </p>
      )}

      <div className="mt-6">
        {daftar === null ? (
          <EmptyRow>{t.loadError}</EmptyRow>
        ) : daftar.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border px-5 py-12 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-accent text-accent-foreground">
              <Bookmark className="size-6" aria-hidden="true" />
            </span>
            <p className="mt-4 text-sm font-medium">{t.emptyTitle}</p>
            <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted-foreground">
              {t.emptyText}
            </p>
            <Link
              href="/kos"
              className="mt-5 inline-flex h-10 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
            >
              {t.emptyCta}
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {daftar.map((item) => {
              const bagian = ringkasT(item.filters, locale)

              return (
                <li
                  key={item.id}
                  className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/30"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-sm font-semibold tracking-tight">{item.name}</h2>

                      <p className="mt-1.5 flex flex-wrap gap-x-2 gap-y-1 text-xs text-muted-foreground">
                        {bagian.length > 0 ? (
                          bagian.map((satu) => (
                            <span
                              key={satu}
                              className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-foreground/80"
                            >
                              {satu}
                            </span>
                          ))
                        ) : (
                          <span>{t.noFilters}</span>
                        )}
                      </p>

                      <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <BellRing className="size-3 shrink-0" aria-hidden="true" />
                        {item.lastNotifiedAt === null
                          ? fill(t.savedOnNoMatch, { date: formatTanggal(item.createdAt, locale) })
                          : fill(t.lastNotified, {
                              date: formatTanggal(item.lastNotifiedAt, locale),
                            })}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      <Link
                        href={`/kos?${keKueriKos(item.filters)}`}
                        className="inline-flex h-9 items-center rounded-xl border border-border px-4 text-sm font-medium transition-colors hover:border-primary/40 hover:bg-accent/40"
                      >
                        {t.openResults}
                      </Link>

                      <button
                        type="button"
                        onClick={() => void hapus(item)}
                        disabled={sedangHapus === item.id}
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border px-4 text-sm font-medium text-muted-foreground transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60"
                      >
                        {sedangHapus === item.id ? (
                          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        )}
                        {t.deleteLabel}
                      </button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <p className="mt-8 text-xs leading-relaxed text-muted-foreground">{t.footer}</p>
    </div>
  )
}
