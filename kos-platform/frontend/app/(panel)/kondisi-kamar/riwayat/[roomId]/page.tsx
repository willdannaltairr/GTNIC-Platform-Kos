'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import {
  ArrowLeft,
  ArrowRight,
  ClipboardList,
  History,
  MinusCircle,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
} from 'lucide-react'
import { useSession } from '@/components/session/session-provider'
import { EmptyRow, Panel, StatKartu, StatusBadge } from '@/components/dashboard/kit'
import {
  fetchRiwayatKamar,
  type ArahPerubahan,
  type RiwayatKamar,
} from '@/lib/room-condition'
import { formatTanggal } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/components/language/language-provider'
import { fill } from '@/lib/i18n'
import { panelDict } from '@/lib/i18n-panel'

/**
 * Paspor kamar: riwayat pemeriksaan kondisinya beserta perbandingannya.
 *
 * Yang dibaca pemilik di sini bukan daftar laporan, melainkan jawaban atas satu
 * pertanyaan: apa yang berubah sejak kamar ini pertama diperiksa. Karena itu
 * perbandingannya ditaruh di atas, dan riwayat lengkapnya di bawah sebagai bukti
 * yang bisa ditelusuri.
 *
 * Arah perubahan ditampilkan apa adanya, termasuk yang tidak bisa diberi arah.
 * Perubahan dari "tidak ada" menjadi "rusak ringan" tidak disebut membaik atau
 * memburuk, karena pencatatnya bisa bermaksud apa saja; yang menebak akan
 * menghasilkan kesimpulan yang salah separuh waktu.
 */

/** Kelas dan ikon tiap arah perubahan; label dan keterangannya dari kamus. */
const GAYA_ARAH: Record<ArahPerubahan, { kelas: string; icon: typeof TrendingUp }> = {
  MEMBURUK: { kelas: 'bg-rose-50 text-rose-700 ring-rose-200', icon: TrendingDown },
  MEMBAIK: { kelas: 'bg-emerald-50 text-emerald-700 ring-emerald-200', icon: TrendingUp },
  SAMA: { kelas: 'bg-muted text-muted-foreground ring-border', icon: MinusCircle },
  BARU: { kelas: 'bg-accent text-accent-foreground ring-primary/20', icon: ArrowRight },
  HILANG: { kelas: 'bg-muted text-muted-foreground ring-border', icon: ArrowLeft },
  BELUM_LENGKAP: { kelas: 'bg-amber-50 text-amber-700 ring-amber-200', icon: TriangleAlert },
  BERBEDA: { kelas: 'bg-amber-50 text-amber-700 ring-amber-200', icon: TriangleAlert },
}

export default function RiwayatKamarPage() {
  const params = useParams<{ roomId: string }>()
  const { user, status } = useSession()
  const { locale } = useLanguage()
  const t = panelDict[locale].riwayat
  const [data, setData] = useState<RiwayatKamar | null>(null)
  const [siap, setSiap] = useState(false)

  useEffect(() => {
    let aktif = true

    if (status === 'memuat') return

    if (status === 'tamu' || !user) {
      setSiap(true)
      return
    }

    void fetchRiwayatKamar(params.roomId).then((hasil) => {
      if (!aktif) return
      setData(hasil)
      setSiap(true)
    })

    return () => {
      aktif = false
    }
  }, [status, user, params.roomId])

  if (status === 'memuat' || !siap) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="h-8 w-64 animate-pulse rounded bg-muted" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
        <div className="mt-6 h-72 animate-pulse rounded-2xl bg-muted" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="text-balance font-heading font-semibold leading-[1.08] tracking-[-0.035em] text-[clamp(1.75rem,3.6vw,2.6rem)]">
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

  if (!data) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <Link
          href="/kondisi-kamar"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t.backLink}
        </Link>

        <h1 className="mt-4 text-balance font-heading font-semibold leading-[1.08] tracking-[-0.035em] text-[clamp(1.75rem,3.6vw,2.6rem)]">
          {t.notFoundTitle}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{t.notFoundText}</p>
      </div>
    )
  }

  const { kamar, perbandingan, meta } = data
  // Perubahan yang tidak butuh perhatian disaring keluar: daftar yang isinya
  // sebagian besar "sama" menyembunyikan baris yang justru perlu ditindak.
  const perluPerhatian =
    perbandingan?.butir.filter(
      (butir) => butir.arah === 'MEMBURUK' || butir.arah === 'BERBEDA' || butir.arah === 'BELUM_LENGKAP',
    ) ?? []

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <Link
        href="/kondisi-kamar"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {t.backLink}
      </Link>

      <header className="mt-4">
        <h1 className="text-balance font-heading font-semibold leading-[1.08] tracking-[-0.035em] text-[clamp(1.75rem,3.6vw,2.6rem)]">
          {fill(t.title, { room: kamar.roomNumber })}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {fill(t.subtitle, { property: kamar.propertyName, count: meta.jumlahPemeriksaan })}
        </p>
      </header>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatKartu
          label={t.stats.inspections}
          value={meta.jumlahPemeriksaan}
          hint={fill(t.stats.inspectionsHint, { count: meta.jumlahBerisiButir })}
          icon={History}
        />
        <StatKartu
          label={t.stats.awaitingDecision}
          value={meta.belumDisetujui}
          hint={t.stats.awaitingDecisionHint}
          icon={ClipboardList}
        />
        <StatKartu
          label={t.stats.damagedNow}
          value={meta.rusakSekarang}
          hint={t.stats.damagedNowHint}
          icon={TriangleAlert}
        />
        <StatKartu
          label={t.stats.changes}
          value={`${meta.membaik} / ${meta.memburuk}`}
          hint={t.stats.changesHint}
          icon={TrendingUp}
        />
      </div>

      {meta.jumlahPemeriksaan === 0 ? (
        <div className="mt-6">
          <EmptyRow>{t.empty}</EmptyRow>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          <Panel
            title={t.comparisonTitle}
            description={
              perbandingan
                ? fill(t.comparisonDesc, {
                    from: formatTanggal(
                      perbandingan.dari.reportDate ?? perbandingan.dari.createdAt,
                      locale,
                    ),
                    to: formatTanggal(
                      perbandingan.ke.reportDate ?? perbandingan.ke.createdAt,
                      locale,
                    ),
                    type:
                      panelDict[locale].kondisiList.jenis[perbandingan.ke.reportType] ??
                      perbandingan.ke.reportType,
                  })
                : t.comparisonDescEmpty
            }
          >
            {!perbandingan ? (
              <EmptyRow>{t.comparisonEmpty}</EmptyRow>
            ) : (
              <>
                {perluPerhatian.length > 0 && (
                  <p className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-800 ring-1 ring-amber-200">
                    {fill(t.needsAttention, { count: perluPerhatian.length })}
                  </p>
                )}

                <ul className="divide-y divide-border">
                  {perbandingan.butir.map((butir) => {
                    const gaya = GAYA_ARAH[butir.arah]
                    const arahLabel = t.directions[butir.arah]
                    const Icon = gaya.icon

                    return (
                      <li
                        key={butir.itemName}
                        className="flex flex-wrap items-center justify-between gap-3 py-3"
                      >
                        <p className="min-w-0 flex-1 text-sm font-medium">{butir.itemName}</p>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          {butir.dari ? (
                            <StatusBadge status={butir.dari} jenis="keadaan" locale={locale} />
                          ) : (
                            <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold ring-1 ring-border">
                              {t.notRecordedYet}
                            </span>
                          )}

                          <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />

                          {butir.ke ? (
                            <StatusBadge status={butir.ke} jenis="keadaan" locale={locale} />
                          ) : (
                            <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold ring-1 ring-border">
                              {t.notRecorded}
                            </span>
                          )}

                          <span
                            title={arahLabel.keterangan}
                            className={cn(
                              'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1',
                              gaya.kelas,
                            )}
                          >
                            <Icon className="size-3" aria-hidden="true" />
                            {arahLabel.label}
                          </span>
                        </div>
                      </li>
                    )
                  })}
                </ul>

                <p className="mt-4 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
                  {t.comparisonNote}
                </p>
              </>
            )}
          </Panel>

          <Panel title={t.historyTitle} description={t.historyDesc}>
            <ol className="space-y-3">
              {data.laporan.map((item, urutan) => {
                const rusak =
                  item.ringkasan.RUSAK_RINGAN + item.ringkasan.RUSAK_BERAT

                return (
                  <li
                    key={item.id}
                    className="rounded-2xl border border-border p-4 transition-colors hover:border-primary/30"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-[11px] font-bold tabular-nums text-accent-foreground">
                            {urutan + 1}
                          </span>
                          {panelDict[locale].kondisiList.jenis[item.reportType] ?? item.reportType}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {formatTanggal(item.reportDate ?? item.createdAt, locale)}
                          {item.tenantName ? ` · ${item.tenantName}` : ''}
                          {item.contractNumber ? ` · ${item.contractNumber}` : ''}
                        </p>
                      </div>

                      <StatusBadge status={item.status} jenis="kondisi" locale={locale} />
                    </div>

                    <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span>{fill(t.itemCount, { count: item.jumlahButir })}</span>
                      <span>{fill(t.photoCount, { count: item.jumlahFoto })}</span>
                      <span>{fill(t.goodCount, { count: item.ringkasan.BAIK })}</span>
                      <span className={rusak > 0 ? 'font-medium text-rose-700' : undefined}>
                        {fill(t.damagedCount, { count: rusak })}
                      </span>
                      {item.ringkasan.belumDiperiksa > 0 && (
                        <span>{fill(t.uncheckedCount, { count: item.ringkasan.belumDiperiksa })}</span>
                      )}
                    </p>

                    <div className="mt-3">
                      <Link
                        href={`/kondisi-kamar/${item.id}`}
                        className="inline-flex h-9 items-center rounded-lg border border-border px-3 text-sm font-medium transition-colors hover:bg-muted"
                      >
                        {t.openInspection}
                      </Link>
                    </div>
                  </li>
                )
              })}
            </ol>
          </Panel>
        </div>
      )}
    </div>
  )
}
