import type { Metadata } from 'next'

import Link from 'next/link'
import { AuthShell } from '@/components/auth/auth-shell'
import { LoginForm } from '@/components/auth/login-form'
import { authDict } from '@/lib/i18n-auth'
import { getLocale } from '@/lib/i18n-server'

export async function generateMetadata(): Promise<Metadata> {
  const t = authDict[await getLocale()]

  return {
    title: t.metadata.loginTitle,
    description: t.metadata.loginDescription,
  }
}

/**
 * Halaman masuk: dua kolom penuh, formulir di kiri dan foto di kanan.
 *
 * Halaman ini adalah pintu masuk seluruh situs, semua tautan yang meninggalkan
 * landing page mendarat di sini, jadi tata letaknya dibuat lapang dan hanya
 * berisi satu hal yang perlu dikerjakan.
 *
 * Fotonya sengaja bukan kamar kos: yang dibutuhkan halaman masuk adalah
 * bangunan yang tenang dan meyakinkan, bukan kamar yang belum tentu serupa
 * dengan kos yang sedang dicari pengunjung. Kutipan di kakinya berasal dari
 * data demo platform yang sama dengan bagian testimoni landing, lengkap dengan
 * penanda asalnya.
 */
export default async function MasukPage() {
  const t = authDict[await getLocale()]

  return (
    <AuthShell
      image={{
        src: '/images/auth-masuk.jpg',
        alt: t.pages.loginImageAlt,
      }}
      quote={{
        text: t.pages.loginQuoteText,
        author: 'Rani Prameswari',
        role: t.pages.loginQuoteRole,
        note: t.pages.demoQuoteNote,
      }}
      footer={
        <span>
          {t.pages.noAccountYet}{' '}
          <Link href="/daftar" className="font-semibold text-primary hover:text-primary-strong">
            {t.pages.registerNow}
          </Link>
        </span>
      }
    >
      <LoginForm />
    </AuthShell>
  )
}
