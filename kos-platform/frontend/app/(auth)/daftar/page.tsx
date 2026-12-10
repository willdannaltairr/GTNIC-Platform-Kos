import type { Metadata } from 'next'

import Link from 'next/link'
import { AuthShell } from '@/components/auth/auth-shell'
import { RegisterForm } from '@/components/auth/register-form'
import { authDict } from '@/lib/i18n-auth'
import { getLocale } from '@/lib/i18n-server'

export async function generateMetadata(): Promise<Metadata> {
  const t = authDict[await getLocale()]

  return {
    title: t.metadata.registerTitle,
    description: t.metadata.registerDescription,
  }
}

/**
 * Halaman daftar: dua kolom penuh, formulir di kiri dan foto di kanan.
 *
 * Bentuknya sengaja disamakan dengan halaman masuk supaya berpindah antara
 * masuk dan daftar tidak terasa seperti berpindah aplikasi. Yang berbeda hanya
 * fotonya, kutipannya, lebar kolom formulirnya yang sedikit lebih besar
 * (pilihan peran dan tiga isian tidak nyaman dibaca pada ukuran kolom formulir
 * masuk), dan catatan tentang akun administrator di kaki kolom.
 *
 * Kutipan yang dipilih di sini suara pemilik kos, bukan penghuni: halaman ini
 * satu-satunya tempat kedua peran bertemu, dan pendaftar yang memilih jalan itu
 * perlu melihat bahwa platform ini bekerja untuknya juga.
 */
export default async function DaftarPage() {
  const t = authDict[await getLocale()]

  return (
    <AuthShell
      image={{
        src: '/images/auth-daftar.jpg',
        alt: t.pages.registerImageAlt,
      }}
      quote={{
        text: t.pages.registerQuoteText,
        author: 'Hendra Wijaya',
        role: t.pages.registerQuoteRole,
        note: t.pages.demoQuoteNote,
      }}
      formWidth="max-w-md"
      footer={
        <>
          <span>
            {t.pages.alreadyHaveAccount}{' '}
            <Link href="/masuk" className="font-semibold text-primary hover:text-primary-strong">
              {t.common.signInHere}
            </Link>
          </span>
          <span className="text-muted-foreground/80">{t.pages.adminNote}</span>
        </>
      }
    >
      <RegisterForm />
    </AuthShell>
  )
}
