'use client'

import Link from 'next/link'
import { useLanguage } from '@/components/language/language-provider'
import { fill } from '@/lib/i18n'
import { publicDict } from '@/lib/i18n-public'

/** Navigasi halaman untuk daftar hasil, mempertahankan seluruh filter aktif. */
export function Pagination({
  basePath,
  query,
  page,
  totalPages,
}: {
  basePath: string
  query: Record<string, string>
  page: number
  totalPages: number
}) {
  const { locale } = useLanguage()
  const t = publicDict[locale].pagination

  if (totalPages <= 1) return null

  const hrefFor = (target: number) => {
    const params = new URLSearchParams(query)
    params.set('page', String(target))
    return `${basePath}?${params.toString()}`
  }

  const linkClass =
    'rounded-lg border border-border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted'
  const disabledClass =
    'rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground opacity-50'

  return (
    <nav className="mt-8 flex items-center justify-between gap-4" aria-label={t.aria}>
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={linkClass}>
          {t.previous}
        </Link>
      ) : (
        <span className={disabledClass}>{t.previous}</span>
      )}

      <span className="text-xs text-muted-foreground">
        {fill(t.pageOf, { page, total: totalPages })}
      </span>

      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} className={linkClass}>
          {t.next}
        </Link>
      ) : (
        <span className={disabledClass}>{t.next}</span>
      )}
    </nav>
  )
}
