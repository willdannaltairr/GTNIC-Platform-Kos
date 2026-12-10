import Link from 'next/link'
import { SiteShell } from '@/components/site-shell'
import { getLocale } from '@/lib/i18n-server'
import { publicDict } from '@/lib/i18n-public'

/**
 * Halaman 404.
 *
 * Berada di luar route group, jadi kerangkanya dipasang langsung agar sidebar
 * dan footer tetap tampil seperti halaman lain.
 */
export default async function NotFound() {
  const locale = await getLocale()
  const t = publicDict[locale].errors

  return (
    <SiteShell>
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center sm:px-6">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-muted text-2xl font-bold text-muted-foreground">
          404
        </span>
        <h1 className="mt-5 text-xl font-bold tracking-tight">{t.notFoundTitle}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {t.notFoundText}
        </p>
        <div className="mt-6 flex gap-3">
          <Link
            href="/kos"
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
          >
            {t.notFoundSearch}
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
          >
            {t.notFoundHome}
          </Link>
        </div>
      </div>
    </SiteShell>
  )
}
