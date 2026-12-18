import type { Metadata } from 'next'
import { LanguageProvider } from '@/components/language/language-provider'
import { PencatatNavigasi } from '@/components/navigation/pencatat-navigasi'
import { SessionProvider } from '@/components/session/session-provider'
import { getLocale } from '@/lib/i18n-server'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'HuniKos, Cari & Sewa Kos dengan Biaya Transparan',
    template: '%s · HuniKos',
  },
  description:
    'Platform pencarian dan pengelolaan kos yang berfokus pada transparansi biaya, kecocokan kebutuhan, dan kepercayaan antara calon penghuni dengan pemilik kos.',
}

/**
 * Shell dokumen bersama untuk seluruh rute.
 *
 * Hanya memuat <html> dan <body>. Header serta footer dipasang per
 * route group, landing punya chrome sendiri, sementara halaman lain memakai
 * header dan footer situs yang sudah ada.
 */
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Locale dibaca di sini, sekali: layout akar adalah satu-satunya tempat
  // yang membungkus semua grup rute, jadi nilai awal provider dan atribut
  // `lang` dokumen selalu sama, dan komponen server di bawahnya bisa membaca
  // bahasa yang sama lewat `getLocale()` tanpa mengoper parameter manual.
  const locale = await getLocale()

  return (
    <html lang={locale}>
      {/* Font di-host sendiri lewat @font-face di globals.css (public/fonts),
          jadi tidak ada stylesheet Google Fonts yang memblokir render dan
          build tidak membutuhkan jaringan. Plus Jakarta Sans untuk halaman
          situs; DM Sans, Space Grotesk, dan JetBrains Mono untuk landing
          page (lihat .landing-scope di globals.css). */}
      <body className="flex min-h-screen flex-col">
        {/* Provider dipasang di akar, bukan per route group, supaya landing,
            halaman situs, dan halaman auth membaca sesi yang sama, dan
            perpanjangan token hanya berjalan sekali, bukan sekali per group.
            LanguageProvider di luarnya dengan alasan yang sama: pilihan bahasa
            tidak boleh ter-reset hanya karena pengguna berpindah grup rute. */}
        <LanguageProvider initialLocale={locale}>
          <PencatatNavigasi />
          <SessionProvider>{children}</SessionProvider>
        </LanguageProvider>
      </body>
    </html>
  )
}
