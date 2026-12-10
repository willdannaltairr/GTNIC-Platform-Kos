'use client'

import { createContext, useCallback, useContext, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  DEFAULT_LOCALE,
  dictionaries,
  LOCALE_COOKIE,
  type Dictionary,
  type Locale,
} from '@/lib/i18n'

interface LanguageValue {
  locale: Locale
  dict: Dictionary
  setLocale: (locale: Locale) => void
}

const LanguageContext = createContext<LanguageValue | null>(null)

/**
 * Keadaan bahasa untuk seluruh halaman.
 *
 * Nilai awal datang dari cookie lewat layout akar, jadi render pertama di
 * server dan di klien sudah berbahasa sama — tidak ada teks yang berkedip
 * berganti bahasa setelah halaman dimuat. Mengganti bahasa menulis cookie
 * yang sama lalu memuat ulang data server (`router.refresh()`), sehingga
 * server component yang teksnya diambil dari kamus ikut berubah tanpa
 * navigasi pindah halaman.
 *
 * Cookie ditulis di sini, sekali, dengan umur setahun dan `SameSite=Lax`:
 * cukup untuk pilihan bahasa, dan tidak ikut pada permintaan lintas situs.
 * `Secure` hanya pada HTTPS, mengikuti pola cookie sesi, supaya tidak ditolak
 * peramban saat pengembangan lewat http://localhost.
 */
export function LanguageProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale
  children: React.ReactNode
}) {
  const router = useRouter()
  const [locale, setLocaleState] = useState<Locale>(initialLocale)

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState(next)

      const secure = window.location.protocol === 'https:' ? '; Secure' : ''
      document.cookie = `${LOCALE_COOKIE}=${next}; Path=/; Max-Age=${60 * 60 * 24 * 365}; SameSite=Lax${secure}`

      // Halaman server-component membaca cookie baru pada render berikutnya.
      router.refresh()
    },
    [router],
  )

  return (
    <LanguageContext.Provider value={{ locale, dict: dictionaries[locale], setLocale }}>
      {children}
    </LanguageContext.Provider>
  )
}

/**
 * Kamus bahasa aktif.
 *
 * Di luar provider (mis. prarender berkas yang terisolasi) ia jatuh ke kamus
 * bawaan, bukan melempar: komponen yang memakai hook ini tidak boleh menjadi
 * satu-satunya yang merusak halaman hanya karena dibungkus tempat baru.
 */
export function useLanguage(): LanguageValue {
  const value = useContext(LanguageContext)

  if (value) return value

  return {
    locale: DEFAULT_LOCALE,
    dict: dictionaries[DEFAULT_LOCALE],
    setLocale: () => {},
  }
}
