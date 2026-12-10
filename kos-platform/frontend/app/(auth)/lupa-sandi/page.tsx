import type { Metadata } from 'next'

import { AuthShell } from '@/components/auth/auth-shell'
import { ForgotPasswordForm } from '@/components/auth/forgot-password-form'
import { authDict } from '@/lib/i18n-auth'
import { getLocale } from '@/lib/i18n-server'

export async function generateMetadata(): Promise<Metadata> {
  const t = authDict[await getLocale()]

  return {
    title: t.metadata.forgotTitle,
    description: t.metadata.forgotDescription,
  }
}

/**
 * Halaman lupa sandi.
 *
 * Memakai kerangka yang sama dengan masuk dan daftar supaya berpindah antar
 * halaman akun tidak terasa seperti berpindah aplikasi. Fotonya sengaja
 * berbeda dari dua halaman itu, sebagai penanda halus bahwa pengunjung sedang
 * di langkah lain.
 */
export default async function LupaSandiPage() {
  const t = authDict[await getLocale()]

  return (
    <AuthShell
      image={{
        src: '/images/auth-lupa-sandi.jpg',
        alt: t.pages.forgotImageAlt,
      }}
    >
      <ForgotPasswordForm />
    </AuthShell>
  )
}
