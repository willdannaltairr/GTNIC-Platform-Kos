import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Calculator,
  ClipboardCheck,
  Navigation,
  Scale,
  type LucideIcon,
} from 'lucide-react'
import { JudulHalaman, MataSeksi, Seksi } from '@/components/site/kerangka'
import { getLocale } from '@/lib/i18n-server'
import { publicDict } from '@/lib/i18n-public'

export async function generateMetadata(): Promise<Metadata> {
  const t = publicDict[await getLocale()].alat

  return {
    title: t.metaTitle,
    description: t.metaDescription,
  }
}

interface Alat {
  href: string
  icon: LucideIcon
}

/**
 * Alat yang benar-benar bisa dipakai.
 *
 * Daftar ini sengaja hanya memuat yang sudah jadi. Alat yang belum selesai
 * tidak ditampilkan sebagai "segera hadir": menu yang menjanjikan halaman
 * kosong membuat pengunjung menebak-nebak mana yang nyata, dan yang paling
 * sering ia tebak salah adalah yang paling menggoda.
 */
const ALAT: Alat[] = [
  { href: '/simulasi-biaya', icon: Calculator },
  { href: '/bandingkan', icon: Scale },
  { href: '/beranda#rute', icon: Navigation },
  { href: '/kondisi-kamar', icon: ClipboardCheck },
]

/**
 * Halaman alat.
 *
 * Mengumpulkan alat bantu yang sebelumnya tersebar: perbandingan kos sudah
 * punya halamannya sendiri, sedangkan simulasi biaya dan rute hanya hidup di
 * dalam halaman lain dan tidak pernah dijelaskan di satu tempat. Di sini
 * keempatnya dijelaskan apa adanya, termasuk di mana harus membukanya.
 */
export default async function AlatPage() {
  const locale = await getLocale()
  const t = publicDict[locale].alat

  return (
    <>
      <Seksi garis={false}>
        <JudulHalaman
          eyebrow={t.eyebrow}
          title={t.title}
          description={t.description}
        />
      </Seksi>

      <Seksi>
        {/* Kartu terpisah dengan jarak, bukan satu kotak yang dibagi garis
            celah: jumlah alatnya empat, sehingga grid tiga kolom menyisakan dua
            sel kosong di baris kedua, dan sel kosong itu ikut terwarnai abu-abu
            sebagai sisa garis celahnya. */}
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ALAT.map((alat, index) => {
            const Icon = alat.icon
            const teks = t.items[index]

            return (
              <li key={alat.href}>
                <Link
                  href={alat.href}
                  className="group flex h-full flex-col rounded-3xl border border-border bg-card p-6 transition-colors hover:border-primary/40 hover:bg-accent/40 sm:p-7"
                >
                  <span className="grid size-11 place-items-center rounded-2xl bg-accent text-accent-foreground">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>

                  <span className="mt-5 block text-lg font-semibold tracking-tight">
                    {teks.label}
                  </span>

                  <span className="mt-1 block text-[13px] font-medium text-primary">
                    {teks.ringkas}
                  </span>

                  <span className="mt-3 block text-sm leading-[1.75] text-muted-foreground">
                    {teks.keterangan}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </Seksi>

      {/* Pita gelap: satu bagian yang sengaja berhenti dari halaman yang
          seluruhnya terang, dipakai untuk prinsip yang berlaku bagi keempat alat
          di atas. */}
      <Seksi nada="gelap">
        <div className="max-w-3xl">
          <MataSeksi tone="dark">{t.principleEyebrow}</MataSeksi>

          <h2 className="mt-3 text-balance font-heading text-[clamp(1.5rem,3vw,2.1rem)] font-semibold leading-[1.1] tracking-[-0.03em]">
            {t.principleTitle}
          </h2>

          <p className="mt-4 text-[15px] leading-[1.8] text-primary-foreground/80">
            {t.principleText}
          </p>
        </div>
      </Seksi>
    </>
  )
}
