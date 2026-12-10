import type { Metadata } from 'next'

import { AuthShell } from '@/components/auth/auth-shell'
import { VerifyEmailPanel } from '@/components/auth/verify-email-panel'
import { authDict } from '@/lib/i18n-auth'
import { getLocale } from '@/lib/i18n-server'

export async function generateMetadata(): Promise<Metadata> {
  const t = authDict[await getLocale()]

  return {
    title: t.metadata.verifyTitle,
    description: t.metadata.verifyDescription,
  }
}

/**
 * Halaman verifikasi email.
 *
 * Tokennya dibaca dari query string di server, sama seperti halaman sandi baru,
 * supaya halamannya tetap server component. Yang berbeda: verifikasinya
 * dijalankan komponen klien setelah halaman terbuka, karena kegagalannya perlu
 * ditampilkan sebagai keadaan halaman, bukan sebagai layar galat Next.js.
 *
 * Halaman ini juga jadi tujuan tombol "kirim ulang" di halaman profil saat
 * dibuka tanpa token.
 */
export default async function VerifikasiEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token } = await searchParams
  const t = authDict[await getLocale()]

  return (
    <AuthShell
      image={{
        src: '/images/auth-verifikasi.jpg',
        alt: t.pages.verifyImageAlt,
      }}
    >
      <VerifyEmailPanel token={token ?? ''} />
    </AuthShell>
  )
}
