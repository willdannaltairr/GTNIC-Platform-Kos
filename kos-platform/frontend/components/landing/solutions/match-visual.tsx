import type { FC, ReactNode } from 'react'

import { cn } from '@/lib/utils'
import { fill, type Locale } from '@/lib/i18n'
import { landingDict } from '@/lib/i18n-landing'

interface MatchVisualProps {
  factors: { label: string; weight: number; score: number }[]
  locale: Locale
  className?: string
}

/**
 * Skor KosMatch yang bisa ditelusuri: empat faktor, bobotnya terbuka, dan
 * kontribusi masing-masing terhadap skor akhir.
 */
const MatchVisual: FC<MatchVisualProps> = ({ factors, locale, className }): ReactNode => {
  const dict = landingDict[locale].matchVisual
  const total = Math.round(factors.reduce((sum, factor) => sum + (factor.score * factor.weight) / 100, 0))

  return (
    <div className={cn('w-full rounded-2xl bg-card p-5 ring-1 ring-black/5 sm:p-6', className)}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">{dict.eyebrow}</p>
          <h3 className="mt-1.5 font-heading text-lg font-medium tracking-tight text-foreground">{dict.name}</h3>
        </div>

        <span className="grid size-16 shrink-0 place-items-center rounded-full bg-accent text-center ring-1 ring-black/5">
          <span>
            <span className="block font-heading text-xl font-semibold leading-none text-accent-foreground">
              {total}
            </span>
            <span className="mt-0.5 block text-[10px] uppercase tracking-wide text-accent-foreground/70">
              {dict.scoreLabel}
            </span>
          </span>
        </span>
      </div>

      <ul className="mt-5 space-y-4">
        {factors.map((factor) => (
          <li key={factor.label}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="text-foreground">{factor.label}</span>

              <span className="text-xs text-muted-foreground">
                {fill(dict.weightScore, { weight: factor.weight, score: factor.score })}
              </span>
            </div>

            <span aria-hidden="true" className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-leaf-soft">
              <span
                className="block h-full rounded-full bg-gradient-to-r from-leaf to-primary-strong"
                style={{ width: `${factor.score}%` }}
              />
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-5 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">{dict.footer}</p>
    </div>
  )
}

export default MatchVisual
