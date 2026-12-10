'use client'

import Link from 'next/link'
import {
  Bell,
  Bookmark,
  Building2,
  CalendarCheck,
  ClipboardCheck,
  CreditCard,
  FileText,
  Home,
  LayoutDashboard,
  MessageSquare,
  Receipt,
  Scale,
  ShieldCheck,
  Star,
  UserRound,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import { useSession } from '@/components/session/session-provider'
import { useLanguage } from '@/components/language/language-provider'
import { fill } from '@/lib/i18n'
import { publicDict } from '@/lib/i18n-public'
import { JudulHalaman, MataSeksi, Seksi, TOMBOL_UTAMA } from '@/components/site/kerangka'

interface Tautan {
  href: string
  icon: LucideIcon
}

interface Kelompok {
  tautan: Tautan[]
}

/**
 * Isi halaman "Saya", dikelompokkan menurut kapan dipakai.
 *
 * Sebelumnya ketiga belas tautan ini berjejal di satu panel menu turun, dan
 * yang paling sering dicari, tagihan dan pesan, berada di antara yang paling
 * jarang disentuh. Di sini urutannya mengikuti saat dipakai: yang sedang
 * berjalan lebih dulu, lalu yang dibuka sesekali, lalu pengaturan.
 *
 * Yang tampil sama untuk semua peran; halaman tujuannya sendiri yang menyaring
 * peran dan menampilkan penjelasan bila sebuah halaman bukan untuk peran itu.
 * Menyembunyikan tautannya di sini akan membuat pemilik kos mengira fiturnya
 * hilang.
 */
const KELOMPOK: Kelompok[] = [
  {
    tautan: [
      { href: '/tagihan', icon: Receipt },
      { href: '/pesan', icon: MessageSquare },
      { href: '/perbaikan', icon: Wrench },
      { href: '/kontrak', icon: FileText },
    ],
  },
  {
    tautan: [
      { href: '/pencarian-tersimpan', icon: Bookmark },
      { href: '/bandingkan', icon: Scale },
      { href: '/booking', icon: CalendarCheck },
      { href: '/kunjungan', icon: Home },
    ],
  },
  {
    tautan: [
      { href: '/kondisi-kamar', icon: ClipboardCheck },
      { href: '/ulasan', icon: Star },
      { href: '/notifikasi', icon: Bell },
    ],
  },
  {
    tautan: [
      { href: '/properti', icon: Building2 },
      { href: '/keuangan', icon: CreditCard },
      { href: '/verifikasi', icon: ShieldCheck },
    ],
  },
  {
    tautan: [
      { href: '/profil', icon: UserRound },
      { href: '/dashboard', icon: LayoutDashboard },
    ],
  },
]

/**
 * Halaman "Saya".
 *
 * Satu halaman untuk seluruh tautan milik akun, menggantikan panel menu turun
 * yang isinya tiga belas tautan tanpa keterangan. Tiap tautan di sini membawa
 * satu baris penjelasan, sehingga pengunjung baru tidak perlu menebak apa isi
 * "Room Passport" atau "Kondisi kamar" sebelum membukanya.
 */
export default function SayaPage() {
  const { locale } = useLanguage()
  const t = publicDict[locale].saya
  const { user, status } = useSession()
  const namaDepan = user?.full_name?.split(/\s+/)[0]

  return (
    <>
      <Seksi garis={false}>
        <JudulHalaman
          eyebrow={t.eyebrow}
          title={namaDepan ? fill(t.greeting, { name: namaDepan }) : t.fallbackTitle}
          description={
            status === 'memuat'
              ? t.loadingsDesc
              : user
                ? t.userDesc
                : t.guestDesc
          }
          aksi={
            !user && (
              <Link href="/masuk" className={TOMBOL_UTAMA}>
                {t.signIn}
              </Link>
            )
          }
        />
      </Seksi>

      {KELOMPOK.map((kelompok, kelompokIndex) => {
        const teksKelompok = t.groups[kelompokIndex]

        return (
        <Seksi key={teksKelompok.judul}>
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:justify-between">
            <h2 className="font-heading text-[clamp(1.25rem,2.4vw,1.6rem)] font-semibold tracking-[-0.03em]">
              {teksKelompok.judul}
            </h2>
            <p className="text-sm text-muted-foreground sm:text-right">{teksKelompok.ringkas}</p>
          </div>

          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {kelompok.tautan.map((tautan, tautanIndex) => {
              const teks = teksKelompok.tautan[tautanIndex]
              const Icon = tautan.icon

              return (
                <li key={tautan.href}>
                  <Link
                    href={tautan.href}
                    className="group flex h-full items-start gap-3.5 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-accent/40"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
                      <Icon className="size-[18px]" aria-hidden="true" />
                    </span>

                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-foreground">
                        {teks.label}
                      </span>
                      <span className="mt-0.5 block text-[13px] leading-relaxed text-muted-foreground">
                        {teks.keterangan}
                      </span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </Seksi>
        )
      })}

      <Seksi nada="gelap">
        <div className="max-w-3xl">
          <MataSeksi tone="dark">{t.securityEyebrow}</MataSeksi>

          <h2 className="mt-3 text-balance font-heading text-[clamp(1.5rem,3vw,2.1rem)] font-semibold leading-[1.1] tracking-[-0.03em]">
            {t.securityTitle}
          </h2>

          <p className="mt-4 text-[15px] leading-[1.8] text-primary-foreground/80">
            {t.securityText}
          </p>
        </div>
      </Seksi>
    </>
  )
}
