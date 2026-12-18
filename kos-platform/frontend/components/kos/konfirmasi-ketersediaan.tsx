'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CheckCircle2, Loader2, Users } from 'lucide-react'
import { useLanguage } from '@/components/language/language-provider'
import { useSession } from '@/components/session/session-provider'
import {
  fetchRingkasanKonfirmasi,
  kirimKonfirmasi,
  type KonfirmasiStatus,
  type RingkasanKonfirmasi,
} from '@/lib/availability-confirmations'
import { formatLastConfirmed, formatTanggal } from '@/lib/format'
import { fill } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/**
 * Konfirmasi ketersediaan oleh komunitas di kartu ketersediaan halaman kos.
 *
 * Ringkasan diambil terpisah di peramban supaya halaman properti tetap bisa
 * dirender di server walau API konfirmasi sedang gagal, dan supaya konfirmasi
 * milik pengguna yang sedang masuk ikut terbaca. Pengunjung tamu tetap melihat
 * hitungannya, lalu diajak masuk untuk ikut mengonfirmasi.
 */
export function KonfirmasiKetersediaan({ slug }: { slug: string }) {
  const pathname = usePathname()
  const { locale, dict } = useLanguage()
  const { status } = useSession()
  const t = dict.kosDetail
  const [ringkasan, setRingkasan] = useState<RingkasanKonfirmasi | null>(null)
  const [dimuat, setDimuat] = useState(false)
  const [sibuk, setSibuk] = useState<KonfirmasiStatus | null>(null)
  const [pesan, setPesan] = useState<string | null>(null)
  const [berhasil, setBerhasil] = useState(false)

  const muat = useCallback(async (): Promise<void> => {
    const hasil = await fetchRingkasanKonfirmasi(slug)
    setRingkasan(hasil)
    setDimuat(true)
  }, [slug])

  useEffect(() => {
    let aktif = true
    void fetchRingkasanKonfirmasi(slug).then((hasil) => {
      if (!aktif) return
      setRingkasan(hasil)
      setDimuat(true)
    })
    return () => {
      aktif = false
    }
  }, [slug, status])

  if (!dimuat) {
    return (
      <div className="mt-4 border-t border-border pt-4">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          {t.communityTitle}
        </p>
        <p className="mt-2 text-xs text-muted-foreground">{t.communityLoading}</p>
      </div>
    )
  }

  if (ringkasan === null) {
    return (
      <div className="mt-4 border-t border-border pt-4">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          {t.communityTitle}
        </p>
        <p className="mt-2 text-xs text-muted-foreground">{t.communityLoadError}</p>
      </div>
    )
  }

  const kirim = async (pilihan: KonfirmasiStatus): Promise<void> => {
    if (sibuk) return
    setSibuk(pilihan)
    setPesan(null)
    setBerhasil(false)

    try {
      await kirimKonfirmasi(slug, pilihan)
      await muat()
      setBerhasil(true)
    } catch (error) {
      setPesan(error instanceof Error ? error.message : t.communityError)
    } finally {
      setSibuk(null)
    }
  }

  const milikSaya = ringkasan.myConfirmation
  const masuk = status === 'masuk'

  return (
    <div className="mt-4 border-t border-border pt-4">
      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        <Users className="size-3.5 shrink-0" aria-hidden="true" />
        {t.communityTitle}
      </p>

      {ringkasan.total > 0 ? (
        <p className="mt-2 text-sm text-foreground">
          {fill(t.communityCounts, {
            available: ringkasan.available,
            full: ringkasan.full,
          })}
        </p>
      ) : (
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          {t.communityEmpty}
        </p>
      )}

      {ringkasan.lastConfirmedDaysAgo !== null && (
        <p className="mt-1 text-[11px] text-muted-foreground">
          {formatLastConfirmed(ringkasan.lastConfirmedDaysAgo, locale)}
        </p>
      )}

      <p className="mt-3 text-xs font-medium text-foreground">{t.communityPrompt}</p>
      <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
        {t.communityHint}
      </p>

      {masuk ? (
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => kirim('AVAILABLE')}
            disabled={sibuk !== null}
            aria-pressed={milikSaya?.status === 'AVAILABLE'}
            className={cn(
              'inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors disabled:opacity-60',
              milikSaya?.status === 'AVAILABLE'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                : 'border-border bg-background text-foreground hover:bg-muted',
            )}
          >
            {sibuk === 'AVAILABLE' && (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            )}
            {t.communityAvailable}
          </button>
          <button
            type="button"
            onClick={() => kirim('FULL')}
            disabled={sibuk !== null}
            aria-pressed={milikSaya?.status === 'FULL'}
            className={cn(
              'inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors disabled:opacity-60',
              milikSaya?.status === 'FULL'
                ? 'border-rose-300 bg-rose-50 text-rose-800'
                : 'border-border bg-background text-foreground hover:bg-muted',
            )}
          >
            {sibuk === 'FULL' && (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            )}
            {t.communityFull}
          </button>
        </div>
      ) : (
        <Link
          href={`/masuk?lanjut=${encodeURIComponent(pathname)}`}
          className="mt-2.5 inline-flex h-10 w-full items-center justify-center rounded-xl border border-border px-3 text-xs font-semibold transition-colors hover:bg-muted"
        >
          {t.communitySignIn}
        </Link>
      )}

      {milikSaya && milikSaya.moderationStatus === 'HIDDEN' && (
        <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-800 ring-1 ring-amber-200">
          {t.communityHidden}
        </p>
      )}

      {(milikSaya?.moderationStatus === 'VISIBLE' || berhasil) && milikSaya && (
        <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
          <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>
            {fill(t.communityMine, {
              status:
                milikSaya.status === 'AVAILABLE' ? t.communityAvailable : t.communityFull,
              date: formatTanggal(milikSaya.createdAt, locale),
            })}
          </span>
        </p>
      )}

      {berhasil && (
        <p role="status" className="mt-1.5 text-[11px] font-medium text-emerald-700">
          {t.communitySaved}
        </p>
      )}

      {pesan && (
        <p
          role="alert"
          className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-[11px] leading-relaxed text-rose-700 ring-1 ring-rose-200"
        >
          {pesan}
        </p>
      )}
    </div>
  )
}
