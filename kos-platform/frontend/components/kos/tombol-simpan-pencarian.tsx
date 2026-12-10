'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BellRing, BookmarkPlus, Check, Loader2 } from 'lucide-react'
import { useSession } from '@/components/session/session-provider'
import { useLanguage } from '@/components/language/language-provider'
import { fill } from '@/lib/i18n'
import { publicDict } from '@/lib/i18n-public'
import { simpanPencarian } from '@/lib/saved-searches'

/**
 * Tombol simpan pencarian di halaman cari kos.
 *
 * Diletakkan menempel pada penyaringnya, bukan di halaman terpisah: yang
 * disimpan adalah penyaring yang sedang dipakai, dan memindahkan tombolnya ke
 * halaman lain memaksa pengunjung menyusun ulang penyaringnya di sana.
 *
 * Nama pencariannya diminta lewat isian pendek, bukan diambil otomatis dari
 * penyaringnya. Nama otomatis seperti "Bandung, 2 fasilitas" terdengar rapi
 * sampai ada tiga pencarian Bandung yang berbeda, dan saat itu pemiliknya tidak
 * punya cara membedakannya.
 *
 * Tamu melihat tombolnya tapi diarahkan masuk lebih dulu, bukan disembunyikan:
 * menyembunyikannya membuat fitur ini tidak pernah diketahui orang yang justru
 * paling membutuhkannya.
 */
export function TombolSimpanPencarian({
  filters,
  adaIsi,
}: {
  /** Penyaring yang sedang dipakai, bentuknya sama dengan kueri di alamat halaman. */
  filters: Record<string, string | number | undefined>
  /** Apakah ada setidaknya satu penyaring yang terisi. */
  adaIsi: boolean
}) {
  const { locale } = useLanguage()
  const t = publicDict[locale].simpanPencarian
  const { user, status } = useSession()
  const [terbuka, setTerbuka] = useState(false)
  const [nama, setNama] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const [pesan, setPesan] = useState<{ nada: 'sukses' | 'bahaya'; teks: string } | null>(null)
  const [tujuanMasuk, setTujuanMasuk] = useState('/masuk')

  // Tautan masuk tamu membawa alamat halaman pencarian yang sedang berlaku
  // (termasuk filternya), supaya sesudah masuk pengunjung kembali ke hasil
  // yang sama, bukan ke beranda kosong. Dibaca dari window setelah mount:
  // memakai useSearchParams di sini akan menyeret halaman /kos menjadi
  // dirender saat permintaan.
  useEffect(() => {
    const tujuan = `${window.location.pathname}${window.location.search}`
    setTujuanMasuk(`/masuk?lanjut=${encodeURIComponent(tujuan)}`)
  }, [])

  const simpan = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()

    const bersih = nama.trim()
    if (bersih.length < 2) return

    setSibuk(true)
    setPesan(null)

    try {
      await simpanPencarian(bersih, filters)
      setTerbuka(false)
      setNama('')
      setPesan({ nada: 'sukses', teks: fill(t.savedSuccess, { name: bersih }) })
    } catch (error) {
      setPesan({ nada: 'bahaya', teks: (error as Error).message })
    } finally {
      setSibuk(false)
    }
  }

  // Tanpa penyaring apa pun, yang disimpan adalah "seluruh kos di platform" dan
  // pemberitahuannya akan berbunyi untuk setiap kos baru. Itu bukan pencarian,
  // itu langganan, dan tidak ada yang menginginkannya tanpa sadar.
  if (!adaIsi) {
    return (
      <p className="text-xs leading-relaxed text-muted-foreground">
        {t.noFilterNote}
      </p>
    )
  }

  if (status === 'memuat') {
    return <div className="h-9 w-44 animate-pulse rounded-full bg-muted" />
  }

  if (!user) {
    return (
      <Link
        href={tujuanMasuk}
        className="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-accent/40"
      >
        <BellRing className="size-4" aria-hidden="true" />
        {t.signInToSave}
      </Link>
    )
  }

  // Pencarian tersimpan milik pencari kos, bukan pemilik. Bagi pemilik,
  // pemberitahuan "ada kos baru yang cocok" adalah derau: yang ia pantau
  // adalah kamar dan penyewanya sendiri, bukan kos orang lain.
  if (user.role !== 'TENANT') return null

  return (
    <div className="flex flex-col gap-2">
      {terbuka ? (
        <form onSubmit={simpan} className="flex flex-wrap items-center gap-2">
          <label className="min-w-0 flex-1">
            <span className="sr-only">{t.searchNameLabel}</span>
            <input
              type="text"
              value={nama}
              onChange={(event) => setNama(event.target.value)}
              placeholder={t.searchNamePlaceholder}
              autoFocus
              maxLength={80}
              className="h-9 w-full rounded-full border border-input bg-background px-4 text-sm outline-none focus:border-primary"
            />
          </label>

          <button
            type="submit"
            disabled={sibuk || nama.trim().length < 2}
            className="inline-flex h-9 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong disabled:opacity-60"
          >
            {sibuk && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            {t.save}
          </button>

          <button
            type="button"
            onClick={() => {
              setTerbuka(false)
              setPesan(null)
            }}
            className="inline-flex h-9 items-center rounded-full border border-border px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted"
          >
            {t.cancel}
          </button>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setTerbuka(true)}
          className="inline-flex h-9 w-fit items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-accent/40"
        >
          <BookmarkPlus className="size-4" aria-hidden="true" />
          {t.saveThisSearch}
        </button>
      )}

      {pesan && (
        <p
          role="status"
          className={
            pesan.nada === 'sukses'
              ? 'inline-flex items-center gap-2 text-xs text-emerald-700'
              : 'text-xs text-rose-600'
          }
        >
          {pesan.nada === 'sukses' && <Check className="size-3.5" aria-hidden="true" />}
          {pesan.teks}
          {pesan.nada === 'sukses' && (
            <Link href="/pencarian-tersimpan" className="font-medium underline">
              {t.viewList}
            </Link>
          )}
        </p>
      )}

      <p className="text-xs leading-relaxed text-muted-foreground">
        {t.notifyNote}
      </p>
    </div>
  )
}
