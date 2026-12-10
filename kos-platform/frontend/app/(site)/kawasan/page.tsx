import type { Metadata } from 'next'
import { BarisAngka, JudulHalaman, Seksi, TOMBOL_UTAMA } from '@/components/site/kerangka'
import { PopularAreasSection } from '@/components/beranda/popular-areas-section'
import { CampusSection } from '@/components/beranda/campus-section'
import { fetchCampuses, fetchRegions } from '@/lib/api'
import Link from 'next/link'
import { getLocale } from '@/lib/i18n-server'
import { publicDict } from '@/lib/i18n-public'

export async function generateMetadata(): Promise<Metadata> {
  const t = publicDict[await getLocale()].kawasan

  return {
    title: t.metaTitle,
    description: t.metaDescription,
  }
}

/**
 * Halaman kawasan.
 *
 * Sebelumnya daftar kota dan kampus hanya muncul sebagai bagian di beranda,
 * sehingga pengunjung yang ingin berpindah kawasan harus menggulir beranda
 * sampai bawah setiap kali. Di sini keduanya menjadi satu halaman dengan
 * alamatnya sendiri, bisa ditandai, dan bisa dijadikan pintu masuk.
 *
 * Isinya memakai ulang bagian yang sudah ada di beranda alih-alih menyalin
 * tampilannya: satu daftar kawasan yang tampil di dua halaman tetap satu
 * komponen, jadi perubahan di kemudian hari tidak perlu dikerjakan dua kali.
 */
export default async function KawasanPage() {
  const locale = await getLocale()
  const t = publicDict[locale].kawasan

  const [regions, campuses] = await Promise.all([
    fetchRegions(24),
    fetchCampuses({ limit: 24 }),
  ])

  return (
    <>
      <Seksi garis={false}>
        <JudulHalaman
          eyebrow={t.eyebrow}
          title={t.title}
          description={t.description}
          aksi={
            <Link href="/kos" className={TOMBOL_UTAMA}>
              {t.searchAll}
            </Link>
          }
        />
      </Seksi>

      <PopularAreasSection regions={regions ?? []} locale={locale} />

      <CampusSection campuses={campuses ?? []} locale={locale} />

      {/* Bagian ini bukan hiasan: kawasan yang salah adalah kesalahan yang
          paling mahal saat mencari kos, karena ongkosnya baru terasa setelah
          sewa berjalan. Isinya sengaja berupa hal yang bisa diperiksa sendiri
          saat survei, bukan janji platform. */}
      <Seksi id="memilih">
        <div className="max-w-3xl">
          {t.steps.map((langkah, index) => (
            <BarisAngka
              key={langkah.judul}
              nomor={String(index + 1).padStart(2, '0')}
              judul={langkah.judul}
            >
              {langkah.teks}
            </BarisAngka>
          ))}
        </div>
      </Seksi>
    </>
  )
}
