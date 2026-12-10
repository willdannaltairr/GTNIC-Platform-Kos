'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, Check, Loader2, Plus } from 'lucide-react'
import { useSession } from '@/components/session/session-provider'
import { EmptyRow, Panel, StatusBadge } from '@/components/dashboard/kit'
import {
  addVisitNote,
  fetchVisit,
  saveChecklist,
  toggleChecklistItem,
  type KunjunganDetail,
} from '@/lib/visits'
import { formatTanggal } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/components/language/language-provider'
import { fill } from '@/lib/i18n'
import { panelDict } from '@/lib/i18n-panel'

/**
 * Butir periksa baku untuk survei kos.
 *
 * Daftarnya tetap, bukan diisi bebas, karena tujuannya membandingkan beberapa
 * kos dengan ukuran yang sama. Butir yang diketik sendiri berbeda-beda tiap
 * kunjungan, dan hasilnya tidak bisa dibandingkan.
 *
 * Daftar ini baru disimpan setelah ditekan "Simpan daftar periksa". Menyimpan
 * tiap centang satu per satu berarti jaringan yang buruk memutus pengisian di
 * tengah jalan dengan separuh butir tersimpan.
 */

export default function KunjunganDetailPage() {
  const params = useParams<{ id: string }>()
  const { user, status } = useSession()
  const { locale } = useLanguage()
  const t = panelDict[locale].kunjunganDetail

  // Butir baku disimpan ke server selalu dalam teks kanonis Bahasa Indonesia:
  // teks itulah yang dibandingkan saat dedupe, jadi teks terlokalisasi yang
  // ikut terkirim akan menggandakan butir setiap kali pengguna berganti
  // bahasa. Pelokalan hanya untuk tampilan, lewat pemetaan indeks di bawah.
  const BUTIR_BAKU = panelDict.id.kunjunganDetail.standardItems
  const labelButir = (item: string): string => {
    const kanonis = panelDict.id.kunjunganDetail
    if (item === kanonis.otherNoteItem) return t.otherNoteItem
    const indeks = kanonis.standardItems.indexOf(item)
    return indeks >= 0 ? t.standardItems[indeks] : item
  }
  const [data, setData] = useState<KunjunganDetail | null>(null)
  const [siap, setSiap] = useState(false)
  const [centang, setCentang] = useState<Record<string, boolean>>({})
  const [catatanBaru, setCatatanBaru] = useState('')
  const [kategori, setKategori] = useState('harga')
  const [sibuk, setSibuk] = useState(false)
  const [pesan, setPesan] = useState<string | null>(null)

  const muat = useCallback(async (): Promise<void> => {
    const hasil = await fetchVisit(params.id)
    setData(hasil)

    if (hasil) {
      const keadaan: Record<string, boolean> = {}
      for (const butir of hasil.checklist) keadaan[butir.id] = butir.checked
      setCentang(keadaan)
    }
  }, [params.id])

  useEffect(() => {
    let aktif = true

    if (status === 'memuat') return

    if (status === 'tamu' || !user) {
      setSiap(true)
      return
    }

    void fetchVisit(params.id).then((hasil) => {
      if (!aktif) return
      setData(hasil)
      if (hasil) {
        const keadaan: Record<string, boolean> = {}
        for (const butir of hasil.checklist) keadaan[butir.id] = butir.checked
        setCentang(keadaan)
      }
      setSiap(true)
    })

    return () => {
      aktif = false
    }
  }, [status, user, params.id])

  const simpanButir = async (butir: string): Promise<void> => {
    setSibuk(true)
    setPesan(null)

    const hasil = await saveChecklist(params.id, [{ item: butir, checked: false }])

    if (hasil) {
      setData(hasil)
    } else {
      setPesan(t.itemNotSaved)
    }

    setSibuk(false)
  }

  const isiBaku = async (): Promise<void> => {
    setSibuk(true)
    setPesan(null)

    const sudahAda = new Set(data?.checklist.map((butir) => butir.item) ?? [])
    const belum = BUTIR_BAKU.filter((butir) => !sudahAda.has(butir))

    if (belum.length === 0) {
      setPesan(t.allStandardItemsExist)
      setSibuk(false)
      return
    }

    const hasil = await saveChecklist(
      params.id,
      belum.map((butir) => ({ item: butir, checked: false })),
    )

    if (hasil) {
      setData(hasil)
      const keadaan: Record<string, boolean> = {}
      for (const butir of hasil.checklist) keadaan[butir.id] = butir.checked
      setCentang(keadaan)
    } else {
      setPesan(t.checklistNotSaved)
    }

    setSibuk(false)
  }

  const ubahCentang = async (itemId: string): Promise<void> => {
    const tujuan = !centang[itemId]
    setCentang((nilai) => ({ ...nilai, [itemId]: tujuan }))

    const berhasil = await toggleChecklistItem(params.id, itemId, tujuan)

    // Dikembalikan ke keadaan server bila permintaannya gagal, supaya centang
    // yang tampil tidak pernah berbeda dari yang tersimpan.
    if (!berhasil) setCentang((nilai) => ({ ...nilai, [itemId]: !tujuan }))
  }

  const kirimCatatan = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()

    const isi = catatanBaru.trim()
    if (!isi) return

    setSibuk(true)
    const hasil = await addVisitNote(params.id, kategori, isi)

    if (hasil) {
      setCatatanBaru('')
      await muat()
    } else {
      setPesan(t.noteNotSaved)
    }

    setSibuk(false)
  }

  if (status === 'memuat' || !siap) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="h-8 w-56 animate-pulse rounded bg-muted" />
        <div className="mt-6 h-72 animate-pulse rounded-2xl bg-muted" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="text-balance font-heading text-2xl font-semibold tracking-[-0.03em]">{t.signInTitle}</h1>
        <Link
          href="/masuk"
          className="mt-6 inline-flex h-11 items-center rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
        >
          {panelDict[locale].common.signIn}
        </Link>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="text-balance font-heading text-2xl font-semibold tracking-[-0.03em]">{t.notFoundTitle}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.notFoundText}</p>
        <Link
          href="/kunjungan"
          className="mt-6 inline-flex h-11 items-center rounded-xl border border-border px-6 text-sm font-medium transition-colors hover:bg-muted"
        >
          {t.backToList}
        </Link>
      </div>
    )
  }

  const terisi = data.checklist.filter((butir) => centang[butir.id]).length

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <Link
        href="/kunjungan"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {t.backLink}
      </Link>

      <header className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-balance font-heading font-semibold leading-[1.08] tracking-[-0.035em] text-[clamp(1.75rem,3.6vw,2.6rem)]">{data.propertyName}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {formatTanggal(data.scheduledAt, locale)}
            {data.roomNumber ? fill(t.roomSuffix, { room: data.roomNumber }) : ''} · {data.tenantName}
          </p>
        </div>
        <StatusBadge status={data.status} jenis="kunjungan" locale={locale} />
      </header>

      {data.notes && (
        <p className="mt-4 rounded-xl bg-muted px-4 py-3 text-sm leading-relaxed text-muted-foreground">
          {data.notes}
        </p>
      )}

      {pesan && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-rose-50 px-4 py-2.5 text-sm text-rose-700 ring-1 ring-rose-200"
        >
          {pesan}
        </p>
      )}

      <div className="mt-6 space-y-6">
        <Panel
          title={t.checklistTitle}
          description={
            data.checklist.length > 0
              ? fill(t.checklistDescFilled, { checked: terisi, total: data.checklist.length })
              : t.checklistDescEmpty
          }
        >
          {data.checklist.length === 0 ? (
            <EmptyRow>{t.checklistEmpty}</EmptyRow>
          ) : (
            <ul className="space-y-1">
              {data.checklist.map((butir) => (
                <li key={butir.id}>
                  <label className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-muted">
                    <input
                      type="checkbox"
                      checked={centang[butir.id] ?? false}
                      onChange={() => ubahCentang(butir.id)}
                      className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]"
                    />
                    <span
                      className={cn(
                        'text-sm',
                        centang[butir.id] ? 'text-foreground' : 'text-muted-foreground',
                      )}
                    >
                      {labelButir(butir.item)}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
            <button
              type="button"
              onClick={isiBaku}
              disabled={sibuk}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-60"
            >
              {sibuk ? (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Plus className="size-3.5" aria-hidden="true" />
              )}
              {t.fillStandardItems}
            </button>

            <button
              type="button"
              onClick={() => simpanButir(panelDict.id.kunjunganDetail.otherNoteItem)}
              disabled={sibuk}
              className="inline-flex h-9 items-center rounded-lg border border-border px-3 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-60"
            >
              {t.addEmptyItem}
            </button>
          </div>
        </Panel>

        <Panel title={t.notesTitle} description={t.notesDesc}>
          <form onSubmit={kirimCatatan} className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row">
              <label className="grid gap-1.5 sm:w-48">
                <span className="text-xs font-medium">{t.category}</span>
                <select
                  value={kategori}
                  onChange={(event) => setKategori(event.target.value)}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="harga">{t.categories.harga}</option>
                  <option value="fasilitas">{t.categories.fasilitas}</option>
                  <option value="kebersihan">{t.categories.kebersihan}</option>
                  <option value="keamanan">{t.categories.keamanan}</option>
                  <option value="lingkungan">{t.categories.lingkungan}</option>
                  <option value="lainnya">{t.categories.lainnya}</option>
                </select>
              </label>

              <label className="grid flex-1 gap-1.5">
                <span className="text-xs font-medium">{t.noteLabel}</span>
                <input
                  value={catatanBaru}
                  onChange={(event) => setCatatanBaru(event.target.value)}
                  placeholder={t.notePlaceholder}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={sibuk || catatanBaru.trim().length === 0}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong disabled:opacity-60"
            >
              {sibuk ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Check className="size-4" aria-hidden="true" />
              )}
              {t.saveNote}
            </button>

            {data.catatan.length > 0 && (
              <ul className="divide-y divide-border border-t border-border pt-2">
                {data.catatan.map((catatan) => (
                  <li key={catatan.id} className="py-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      {t.categories[catatan.category] ?? catatan.category}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed">{catatan.content}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground/80">
                      {formatTanggal(catatan.createdAt, locale)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </form>
        </Panel>
      </div>
    </div>
  )
}
