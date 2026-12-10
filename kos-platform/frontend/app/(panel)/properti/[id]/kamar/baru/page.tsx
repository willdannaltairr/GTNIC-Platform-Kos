'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { useSession } from '@/components/session/session-provider'
import { KamarForm } from '@/components/owner/kamar-form'
import { fetchMyProperty, type PropertiKelolaDetail } from '@/lib/my-properties'
import { createRoom, type KamarInput } from '@/lib/rooms'
import { useLanguage } from '@/components/language/language-provider'
import { panelDict } from '@/lib/i18n-panel'

/**
 * Penambahan kamar pada satu properti.
 *
 * Judulnya menyebut nama propertinya, bukan sekadar "Tambah kamar": pemilik
 * yang mengelola beberapa kos sering berpindah-pindah, dan tanpa nama properti
 * di layar tidak ada cara memastikan kamar ini masuk ke kos yang benar sebelum
 * menekan simpan.
 */
export default function KamarBaruPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { user, status } = useSession()
  const { locale } = useLanguage()
  const t = panelDict[locale].kamarBaru
  const [properti, setProperti] = useState<PropertiKelolaDetail | null>(null)
  const [siap, setSiap] = useState(false)

  const muat = useCallback(async (): Promise<void> => {
    setProperti(await fetchMyProperty(params.id))
  }, [params.id])

  useEffect(() => {
    let aktif = true

    if (status === 'memuat') return

    if (status === 'tamu' || !user) {
      setSiap(true)
      return
    }

    void fetchMyProperty(params.id).then((hasil) => {
      if (!aktif) return
      setProperti(hasil)
      setSiap(true)
    })

    return () => {
      aktif = false
    }
  }, [status, user, params.id])

  const simpan = async (input: KamarInput | Partial<KamarInput>): Promise<void> => {
    const hasil = await createRoom(input as KamarInput)
    router.push(`/properti/${params.id}/kamar/${hasil.id}`)
    router.refresh()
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
        <Link
          href="/masuk"
          className="mt-6 inline-flex h-11 items-center rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
        >
          {panelDict[locale].common.signIn}
        </Link>
      </div>
    )
  }

  if (!properti) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="text-balance font-heading text-2xl font-semibold tracking-[-0.03em]">{t.notFoundTitle}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.notFoundText}</p>
        <Link
          href="/properti"
          className="mt-6 inline-flex h-11 items-center rounded-xl border border-border px-6 text-sm font-medium transition-colors hover:bg-muted"
        >
          {t.backToList}
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <Link
        href={`/properti/${properti.id}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {properti.name}
      </Link>

      <header className="mt-4">
        <h1 className="text-balance font-heading font-semibold leading-[1.08] tracking-[-0.035em] text-[clamp(1.75rem,3.6vw,2.6rem)]">{t.title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {t.descPrefix}
          <span className="font-medium text-foreground">{properti.name}</span>
          {t.descSuffix}
        </p>
      </header>

      <div className="mt-6 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <KamarForm propertyId={properti.id} labelKirim={t.submitLabel} onKirim={simpan} />
      </div>
    </div>
  )
}
