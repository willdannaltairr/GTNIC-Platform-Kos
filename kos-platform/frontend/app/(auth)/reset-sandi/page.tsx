import type { Metadata } from 'next'

import { AuthShell } from '@/components/auth/auth-shell'
import { ResetPasswordForm } from '@/components/auth/reset-password-form'
import { authDict } from '@/lib/i18n-auth'
import { getLocale } from '@/lib/i18n-server'

export async function generateMetadata(): Promise<Metadata> {
  const t = authDict[await getLocale()]

  return {
    title: t.metadata.resetTitle,
    description: t.metadata.resetDescription,
  }
}

/**
 * Halaman pembuatan sandi baru.
 *
 * Tokennya dibaca dari query string di server, bukan di peramban, supaya
 * halaman ini tetap server component dan tidak perlu membungkus isinya dengan
 * Suspense hanya untuk membaca satu parameter.
 */
export default async function ResetSandiPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token } = await searchParams
  const t = authDict[await getLocale()]

  return (
    <AuthShell
      image={{
        src: '/images/auth-sandi-baru.jpg',
        alt: t.pages.resetImageAlt,
      }}
    >
      <ResetPasswordForm token={token ?? ''} />
    </AuthShell>
  )
}
