import { cookies } from 'next/headers'
import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE, type Locale } from './i18n'

export { LOCALE_COOKIE }

/**
 * Locale aktif untuk server component, dibaca dari cookie yang ditulis toggle.
 *
 * Berkas ini terpisah dari `i18n.ts` karena server component adalah satu-satunya
 * tempat `next/headers` boleh dipakai; memasukkannya ke kamus akan menarik
 * modul server ke setiap komponen klien yang mengimpor kamus.
 *
 * Cookie yang tidak dikenal (mis. sisa dari versi lama) jatuh ke bahasa
 * bawaan, bukan melempar galat: pengunjung yang cookienya rusak tetap mendapat
 * halaman, hanya dalam Bahasa Indonesia.
 */
export const getLocale = async (): Promise<Locale> => {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value
  return isLocale(value) ? value : DEFAULT_LOCALE
}
