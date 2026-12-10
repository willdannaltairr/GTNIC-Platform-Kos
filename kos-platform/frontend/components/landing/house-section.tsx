'use client'

import type { FC, ReactNode } from 'react'

import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import SectionHeading from '@/components/landing/section-heading'
import { HouseViewerLazy } from '@/components/landing/house-viewer/house-viewer-lazy'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { useLanguage } from '@/components/language/language-provider'
import { landingDict } from '@/lib/i18n-landing'

/**
 * Kartu penutup sebelum footer: model bangunan kos yang bisa diputar.
 *
 * Bentuknya judul, keterangan, lalu panel yang menyatu saat digulir, tetapi
 * modelnya rumah kos, bukan deret panel surya.
 *
 * Catatan kejujuran: model ini gambaran umum tipe bangunan, bukan properti
 * tertentu. Kalimat itu ditulis terbuka di bawah panel supaya tidak ada yang
 * membaca model ini sebagai janji bentuk kos yang akan disurvei.
 */
const HouseSection: FC = (): ReactNode => {
  const { locale } = useLanguage()
  const dict = landingDict[locale].houseSection
  const still = usePrefersReducedMotion()
  const panelRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({ target: panelRef, offset: ['start end', 'end end'] })
  const panelScale = useTransform(scrollYProgress, [0, 1], [0.86, 1])
  const panelY = useTransform(scrollYProgress, [0, 1], [70, 0])

  return (
    <section
      id="model-bangunan"
      aria-labelledby="model-bangunan-title"
      className="scroll-mt-20 overflow-hidden border-t border-border bg-white"
    >
      <div className="relative mx-auto max-w-6xl border-x border-border">
        <div className="px-4 pb-14 pt-24 text-center sm:px-10 sm:pt-32">
          <SectionHeading
            id="model-bangunan-title"
            eyebrow={dict.eyebrow}
            title={dict.title}
            description={dict.description}
            align="center"
          />
        </div>

        <div className="border-t border-border px-4 pb-14 pt-8 sm:px-10 sm:pb-16">
          <motion.div
            ref={panelRef}
            style={still ? undefined : { scale: panelScale, y: panelY }}
            className="relative mx-auto max-w-5xl"
          >
            <HouseViewerLazy />
          </motion.div>

          <p className="mx-auto mt-8 max-w-xl text-balance text-center text-xs leading-relaxed text-muted-foreground">
            {dict.note}
          </p>
        </div>
      </div>
    </section>
  )
}

export default HouseSection
