'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { MouseEvent, ReactNode } from 'react'
import { punyaRiwayatInternal } from '@/components/navigation/pencatat-navigasi'

const BERANDA = '/beranda'

interface TombolKembaliAuthProps {
  ariaLabel: string
  className?: string
  children: ReactNode
}

/**
 * Logo dan tombol tutup di halaman autentikasi.
 *
 * Mengembalikan pengunjung ke halaman terakhir yang dibuka lewat riwayat
 * peramban, bukan selalu ke landing page. Kalau halaman masuk/daftar dibuka
 * langsung tanpa riwayat sebelumnya, barulah mendarat di beranda aplikasi
 * supaya pengunjung tidak terjebak di halaman yang sama.
 *
 * `Link` tetap dipakai agar klik dengan tombol tengah atau tanpa JavaScript
 * berjalan sebagai tautan biasa ke beranda.
 */
export function TombolKembaliAuth({ ariaLabel, className, children }: TombolKembaliAuthProps) {
  const router = useRouter()

  const kembali = (event: MouseEvent<HTMLAnchorElement>): void => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }

    event.preventDefault()

    if (punyaRiwayatInternal()) {
      router.back()
      return
    }

    router.replace(BERANDA)
  }

  return (
    <Link href={BERANDA} aria-label={ariaLabel} className={className} onClick={kembali}>
      {children}
    </Link>
  )
}
