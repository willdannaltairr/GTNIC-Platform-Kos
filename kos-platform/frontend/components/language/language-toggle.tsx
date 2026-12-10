'use client'

import { Globe } from 'lucide-react'
import { useLanguage } from '@/components/language/language-provider'
import { cn } from '@/lib/utils'

/**
 * Pemilih bahasa ID | EN.
 *
 * Dua tombol sebaris, bukan dropdown: hanya ada dua bahasa, dan dropdown
 * untuk dua pilihan hanya menambah satu klik dan satu keadaan terbuka.
 * Bahasa yang sedang aktif ditandai warna dan `aria-pressed`; ikon globe
 * adalah penanda visual bahwa kontrol ini soal bahasa, bukan soal wilayah.
 *
 * Dipakai di header landing dan navbar aplikasi — dua chrome yang berbeda
 * ukuran dan warnanya, karena itu gaya dasarnya netral dan pewarnaannya
 * lewat kelas pemanggil, bukan bentuk yang dikunci di sini.
 */
export function LanguageToggle({ className }: { className?: string }) {
  const { locale, dict, setLocale } = useLanguage()

  const pilihan = [
    { value: 'id' as const, label: 'ID' },
    { value: 'en' as const, label: 'EN' },
  ]

  return (
    <div
      role="group"
      aria-label={dict.language.label}
      className={cn(
        'inline-flex items-center gap-0.5 rounded-full bg-black/[0.06] p-0.5 ring-1 ring-black/10',
        className,
      )}
    >
      <Globe className="ml-1 size-3.5 shrink-0 text-current opacity-60" aria-hidden="true" />
      {pilihan.map((pilihanBahasa) => {
        const aktif = locale === pilihanBahasa.value

        return (
          <button
            key={pilihanBahasa.value}
            type="button"
            aria-pressed={aktif}
            aria-label={
              pilihanBahasa.value === 'en'
                ? dict.language.switchToEnglish
                : dict.language.switchToIndonesian
            }
            onClick={() => setLocale(pilihanBahasa.value)}
            className={cn(
              'rounded-full px-2 py-1 text-[11px] font-semibold leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              aktif ? 'bg-primary text-primary-foreground' : 'text-current hover:bg-black/[0.06]',
            )}
          >
            {pilihanBahasa.label}
          </button>
        )
      })}
    </div>
  )
}
