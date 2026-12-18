import type { CostProjection } from '@/lib/api'
import { formatRupiah } from '@/lib/format'
import type { Locale } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/**
 * Visual TrueCost yang dipakai bersama halaman detail kos dan simulator biaya.
 *
 * Keduanya membaca angka dari `costSummary` yang sama dari server; komponen di
 * sini hanya menyusunnya menjadi batang komposisi dan bar proyeksi, tanpa
 * menghitung ulang nominal apa pun. Setiap batang selalu disertai daftar angka
 * dalam rupiah penuh, jadi warna tidak pernah menjadi satu-satunya pembawa
 * informasi dan angkanya bisa diperiksa langsung.
 */

export interface SegmenBiaya {
  kunci: string
  label: string
  /** `null` dipakai untuk sewa yang belum dicatat, tampil sebagai teks dari kamus. */
  nilai: number | null
  /** Kelas warna latar Tailwind, ditulis literal di pemanggil agar ikut terpindai. */
  warna: string
  catatan?: string
}

/** Komposisi biaya sebagai satu batang bertumpuk beserta rincian angkanya. */
export function KomposisiBiaya({
  segmen,
  locale,
  ariaLabel,
}: {
  segmen: SegmenBiaya[]
  locale: Locale
  ariaLabel: string
}) {
  const total = segmen.reduce((jumlah, item) => jumlah + Math.max(item.nilai ?? 0, 0), 0)

  return (
    <div>
      <div
        role="img"
        aria-label={ariaLabel}
        className="flex h-3 w-full overflow-hidden rounded-full bg-muted ring-1 ring-border/60"
      >
        {total > 0 &&
          segmen.map((item) => {
            const porsi = Math.max(item.nilai ?? 0, 0) / total
            if (porsi <= 0) return null

            return (
              <span
                key={item.kunci}
                className={cn('block h-full', item.warna)}
                style={{ width: `${porsi * 100}%` }}
              />
            )
          })}
      </div>

      <ul className="mt-3 space-y-2">
        {segmen.map((item) => (
          <li key={item.kunci} className="flex items-start justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-start gap-2">
              <span
                className={cn('mt-1.5 block size-2.5 shrink-0 rounded-full', item.warna)}
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block text-muted-foreground">{item.label}</span>
                {item.catatan && (
                  <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground">
                    {item.catatan}
                  </span>
                )}
              </span>
            </span>
            <span className="shrink-0 font-semibold tabular-nums text-foreground">
              {formatRupiah(item.nilai, locale)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * Proyeksi total biaya per durasi tinggal.
 *
 * Batangnya diskalakan terhadap proyeksi terpanjang, bukan terhadap nilai
 * pertama, supaya selisih antar durasi terbaca proporsional. Angka tetap
 * ditulis penuh di sebelahnya.
 */
export function ProyeksiBiaya({
  proyeksi,
  labelBulan,
  locale,
  ariaLabel,
}: {
  proyeksi: CostProjection[]
  labelBulan: (bulan: number) => string
  locale: Locale
  ariaLabel: string
}) {
  const terbesar = Math.max(...proyeksi.map((item) => item.total), 1)

  return (
    <ul aria-label={ariaLabel} className="space-y-3">
      {proyeksi.map((item) => (
        <li key={item.months}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="text-muted-foreground">{labelBulan(item.months)}</span>
            <span className="font-semibold tabular-nums text-foreground">
              ± {formatRupiah(item.total, locale)}
            </span>
          </div>
          <div
            aria-hidden="true"
            className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${Math.max(4, (item.total / terbesar) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
