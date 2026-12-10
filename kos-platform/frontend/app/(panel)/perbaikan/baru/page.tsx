'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Loader2, Send } from 'lucide-react'
import { useSession } from '@/components/session/session-provider'
import {
  createLaporan,
  KATEGORI_PERBAIKAN,
  type PerbaikanKategori,
  type PerbaikanPrioritas,
} from '@/lib/maintenance'
import { fetchKontrak, type Kontrak } from '@/lib/contracts'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/components/language/language-provider'
import { fill } from '@/lib/i18n'
import { panelDict } from '@/lib/i18n-panel'

/**
 * Formulir laporan perbaikan baru.
 *
 * Hanya penghuni, dan hanya untuk kamar yang sedang disewanya. Pilihannya
 * karena itu bukan daftar seluruh kos di platform, melainkan kontrak aktif
 * miliknya sendiri. Kontrak yang dipakai, bukan properti, karena satu properti
 * bisa disewa di lebih dari satu kamar, dan laporan harus menunjuk kamar yang
 * benar.
 *
 * Server tetap menolak laporan untuk kamar yang tidak disewa, jadi daftar ini
 * kemudahan, bukan batas keamanan.
 */

const PRIORITAS_NILAI: PerbaikanPrioritas[] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT']

export default function PerbaikanBaruPage() {
  const router = useRouter()
  const { user, status } = useSession()
  const { locale } = useLanguage()
  const t = panelDict[locale].perbaikanBaru
  const PRIORITAS = PRIORITAS_NILAI.map((nilai, index) => ({
    nilai,
    label: t.priorities[index].label,
    keterangan: t.priorities[index].keterangan,
  }))
  const [sewa, setSewa] = useState<Kontrak[]>([])
  const [kontrakId, setKontrakId] = useState('')
  const [siap, setSiap] = useState(false)

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<PerbaikanKategori>('ELEKTRIK')
  const [priority, setPriority] = useState<PerbaikanPrioritas>('MEDIUM')
  const [description, setDescription] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const [pesan, setPesan] = useState<string | null>(null)

  useEffect(() => {
    let aktif = true

    if (status === 'memuat') return

    if (status === 'tamu' || !user) {
      setSiap(true)
      return
    }

    // Hanya sewa yang benar-benar berjalan yang bisa dilaporkan: laporan untuk
    // sewa yang sudah berakhir tidak bisa ditangani siapa pun, karena pemilik
    // propertinya sudah tidak punya kewajiban atas kamar itu.
    void fetchKontrak('ACTIVE').then((hasil) => {
      if (!aktif) return
      const daftar = hasil ?? []
      setSewa(daftar)
      setKontrakId(daftar[0]?.id ?? '')
      setSiap(true)
    })

    return () => {
      aktif = false
    }
  }, [status, user])

  const kirim = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()

    const kontrak = sewa.find((item) => item.id === kontrakId)
    if (!kontrak) {
      setPesan(t.chooseLeaseFirst)
      return
    }

    setSibuk(true)
    setPesan(null)

    try {
      const hasil = await createLaporan({
        propertyId: kontrak.propertyId,
        roomId: kontrak.roomId,
        title: title.trim(),
        category,
        priority,
        description: description.trim() || undefined,
      })

      router.push(`/perbaikan/${hasil.id}`)
      router.refresh()
    } catch (error) {
      setPesan(error instanceof Error ? error.message : t.notSent)
      setSibuk(false)
    }
  }

  if (status === 'memuat' || !siap) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="h-8 w-56 animate-pulse rounded bg-muted" />
        <div className="mt-6 h-96 animate-pulse rounded-2xl bg-muted" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="text-balance font-heading text-2xl font-semibold tracking-[-0.03em]">{t.signInTitle}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.signInText}</p>
        <Link
          href="/masuk"
          className="mt-6 inline-flex h-11 items-center rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
        >
          {panelDict[locale].common.signIn}
        </Link>
      </div>
    )
  }

  if (user.role !== 'TENANT') {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="text-balance font-heading text-2xl font-semibold tracking-[-0.03em]">{t.tenantOnlyTitle}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.tenantOnlyText}</p>
        <Link
          href="/perbaikan"
          className="mt-6 inline-flex h-11 items-center rounded-xl border border-border px-6 text-sm font-medium transition-colors hover:bg-muted"
        >
          {t.openList}
        </Link>
      </div>
    )
  }

  if (sewa.length === 0) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="text-balance font-heading text-2xl font-semibold tracking-[-0.03em]">{t.noLeaseTitle}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.noLeaseText}</p>
        <Link
          href="/perbaikan"
          className="mt-6 inline-flex h-11 items-center rounded-xl border border-border px-6 text-sm font-medium transition-colors hover:bg-muted"
        >
          {t.back}
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <Link
        href="/perbaikan"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {t.backLink}
      </Link>

      <header className="mt-4">
        <h1 className="text-balance font-heading font-semibold leading-[1.08] tracking-[-0.035em] text-[clamp(1.75rem,3.6vw,2.6rem)]">{t.title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.desc}</p>
      </header>

      {pesan && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-rose-50 px-4 py-2.5 text-sm text-rose-700 ring-1 ring-rose-200"
        >
          {pesan}
        </p>
      )}

      <form
        onSubmit={kirim}
        className="mt-6 space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6"
      >
        <label className="grid gap-1.5">
          <span className="text-xs font-medium">{t.leaseLabel}</span>
          <select
            value={kontrakId}
            onChange={(event) => setKontrakId(event.target.value)}
            className="h-11 rounded-xl border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {sewa.map((item) => (
              <option key={item.id} value={item.id}>
                {fill(t.leaseOption, { property: item.propertyName, room: item.roomNumber })}
              </option>
            ))}
          </select>
          <span className="text-xs text-muted-foreground">{t.leaseHint}</span>
        </label>

        <label className="grid gap-1.5">
          <span className="text-xs font-medium">{t.titleLabel}</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            minLength={5}
            maxLength={150}
            placeholder={t.titlePlaceholder}
            className="h-11 rounded-xl border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <span className="text-xs text-muted-foreground">{t.titleHint}</span>
        </label>

        <fieldset className="grid gap-2">
          <legend className="text-xs font-medium">{t.categoryLabel}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {KATEGORI_PERBAIKAN.map((item) => (
              <label
                key={item.nilai}
                className={cn(
                  'flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition-colors',
                  category === item.nilai
                    ? 'border-primary bg-secondary font-medium'
                    : 'border-border hover:bg-muted',
                )}
              >
                <input
                  type="radio"
                  name="kategori"
                  value={item.nilai}
                  checked={category === item.nilai}
                  onChange={() => setCategory(item.nilai)}
                  className="size-4 accent-[var(--primary)]"
                />
                {t.categories[item.nilai]}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="grid gap-2">
          <legend className="text-xs font-medium">{t.urgencyLabel}</legend>
          <div className="grid gap-2">
            {PRIORITAS.map((item) => (
              <label
                key={item.nilai}
                className={cn(
                  'flex cursor-pointer items-start gap-2.5 rounded-xl border px-3 py-2.5 transition-colors',
                  priority === item.nilai
                    ? 'border-primary bg-secondary'
                    : 'border-border hover:bg-muted',
                )}
              >
                <input
                  type="radio"
                  name="prioritas"
                  value={item.nilai}
                  checked={priority === item.nilai}
                  onChange={() => setPriority(item.nilai)}
                  className="mt-0.5 size-4 accent-[var(--primary)]"
                />
                <span>
                  <span className="block text-sm font-medium">{item.label}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {item.keterangan}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="grid gap-1.5">
          <span className="text-xs font-medium">{t.descriptionLabel}</span>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={4}
            maxLength={2000}
            placeholder={t.descriptionPlaceholder}
            className="rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>

        <button
          type="submit"
          disabled={sibuk}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong disabled:opacity-60"
        >
          {sibuk ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="size-4" aria-hidden="true" />
          )}
          {t.submit}
        </button>
      </form>
    </div>
  )
}
