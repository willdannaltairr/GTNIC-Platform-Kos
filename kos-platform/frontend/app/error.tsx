'use client'

import { SiteShell } from '@/components/site-shell'
import { useLanguage } from '@/components/language/language-provider'
import { publicDict } from '@/lib/i18n-public'

/**
 * Halaman 500.
 *
 * Berada di luar route group, jadi kerangkanya dipasang langsung agar sidebar
 * dan footer tetap tampil seperti halaman lain.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error
  reset: () => void
}) {
  const { locale } = useLanguage()
  const t = publicDict[locale].errors

  return (
    <SiteShell>
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-2 px-4 text-center">
        <h2 className="text-lg font-medium">{t.title}</h2>
        <p className="text-sm text-muted-foreground">{error.message}</p>
        <button
          onClick={reset}
          className="rounded-md border px-4 py-2 text-sm"
        >
          {t.retry}
        </button>
      </div>
    </SiteShell>
  )
}
