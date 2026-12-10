/**
 * Pemformatan angka dan label.
 *
 * Parameter locale bersifat opsional dan bawaan Indonesia: halaman yang
 * belum dilokalkan tetap berperilaku seperti dulu, sedangkan halaman yang
 * sudah memakai kamus (`lib/i18n.ts`) meneruskan locale aktifnya ke sini.
 * Pemisahan ini disengaja — mengganti tanda tangan fungsi ini sekaligus di
 * seluruh aplikasi akan menyentuh puluhan berkas untuk satu perubahan bahasa.
 */
import { dictionaries, fill, intlLocale, type Locale } from './i18n'

const rupiahFormatters: Record<Locale, Intl.NumberFormat> = {
  id: new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }),
  en: new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }),
}

export const formatRupiah = (
  value: number | null | undefined,
  locale: Locale = 'id',
): string => {
  if (value === null || value === undefined) return dictionaries[locale].property.noPrice
  return rupiahFormatters[locale].format(value)
}

/**
 * Harga untuk grafik dan kartu ringkas.
 *
 * Nilainya tetap ditulis penuh dalam rupiah, bukan disingkat "jt" atau "rb".
 * Singkatan menyembunyikan besarnya biaya: selisih antara Rp1.850.000 dan
 * "Rp1,85 jt" tidak terlihat, padahal justru selisih itu yang dibaca orang.
 */
export const formatRupiahRingkas = (
  value: number | null | undefined,
  locale: Locale = 'id',
): string => {
  if (value === null || value === undefined) return '-'
  return formatRupiah(value, locale)
}

export const formatNumber = (value: number, locale: Locale = 'id'): string =>
  new Intl.NumberFormat(intlLocale(locale)).format(value)

/**
 * Jarak untuk ditampilkan: "800 m" di bawah satu kilometer, "4,3 km" di atasnya.
 *
 * Di bawah 1 km, "0,8 km" menyembunyikan hal yang justru paling menentukan -
 * bahwa kosnya bisa dicapai jalan kaki.
 */
export const formatJarak = (km: number | null | undefined, locale: Locale = 'id'): string => {
  if (km === null || km === undefined) return '-'
  if (km < 1) return `${formatNumber(Math.round(km * 1000), locale)} m`
  const satuan = km.toFixed(1)
  return `${locale === 'en' ? satuan : satuan.replace('.', ',')} km`
}

export const PROPERTY_TYPE_LABEL: Record<string, string> = {
  KOS_PUTRA: 'Kos Putra',
  KOS_PUTRI: 'Kos Putri',
  KOS_CAMPUR: 'Kos Campur',
}

export const BATHROOM_LABEL: Record<string, string> = {
  private: 'Kamar mandi dalam',
  shared: 'Kamar mandi luar',
}

export const ROOM_STATUS_LABEL: Record<string, string> = {
  AVAILABLE: 'Tersedia',
  RESERVED: 'Dipesan',
  OCCUPIED: 'Terisi',
  MAINTENANCE: 'Perawatan',
  INACTIVE: 'Nonaktif',
}

export const COST_CONFIDENCE_LABEL: Record<string, string> = {
  COMPLETE: 'Biaya lengkap',
  PARTIAL: 'Biaya sebagian',
  NEEDS_CONFIRMATION: 'Perlu konfirmasi biaya',
}

export const COST_CONFIDENCE_CLASS: Record<string, string> = {
  COMPLETE: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  PARTIAL: 'bg-amber-50 text-amber-700 ring-amber-200',
  NEEDS_CONFIRMATION: 'bg-rose-50 text-rose-700 ring-rose-200',
}

/**
 * "Diperbarui 2 hari lalu", null berarti pemilik belum pernah mengonfirmasi.
 *
 * Teksnya dari kamus, supaya kartu yang sama bisa berbahasa Inggris tanpa
 * menyalin kalimat Indonesia ke komponennya.
 */
export const formatLastConfirmed = (days: number | null, locale: Locale = 'id'): string => {
  const teks = dictionaries[locale].format
  if (days === null) return teks.neverConfirmed
  if (days <= 0) return teks.confirmedToday
  if (days === 1) return teks.confirmedYesterday
  return fill(teks.confirmedDaysAgo, { days })
}

/** Tanggal ringkas untuk daftar: "8 Nov 2026". */
export const formatTanggal = (
  value: string | null | undefined,
  locale: Locale = 'id',
): string => {
  if (!value) return '-'
  const waktu = new Date(value)
  if (Number.isNaN(waktu.getTime())) return '-'
  return new Intl.DateTimeFormat(intlLocale(locale), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(waktu)
}

/** Tanggal dan jam untuk percakapan: "8 Nov 2026, 14.05". */
export const formatTanggalJam = (
  value: string | null | undefined,
  locale: Locale = 'id',
): string => {
  if (!value) return '-'
  const waktu = new Date(value)
  if (Number.isNaN(waktu.getTime())) return '-'
  return new Intl.DateTimeFormat(intlLocale(locale), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(waktu)
}
