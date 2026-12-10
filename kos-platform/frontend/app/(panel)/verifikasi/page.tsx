'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ImageIcon, Loader2, Trash2, Upload } from 'lucide-react'
import { useSession } from '@/components/session/session-provider'
import { EmptyRow, Panel, StatusBadge } from '@/components/dashboard/kit'
import {
  JENIS_DOKUMEN,
  fetchVerifikasiSaya,
  hapusDokumen,
  kirimPengajuanVerifikasi,
  unggahDokumen,
  type DokumenVerifikasi,
  type JenisDokumen,
  type VerifikasiPemilik,
} from '@/lib/owner-verification'
import { formatTanggal } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/components/language/language-provider'
import { fill } from '@/lib/i18n'
import { panelDict } from '@/lib/i18n-panel'

/**
 * Verifikasi pemilik kos.
 *
 * Pemilik mengunggah dokumen satu per satu, dan setiap unggahan langsung
 * tersimpan. Tidak ada tombol "simpan" tersendiri: berkas yang sudah terunggah
 * tetap ada walau halamannya ditutup, dan itu memang yang diharapkan orang
 * yang mengunggah lima dokumen berurutan.
 *
 * Tombol pengajuan baru aktif ketika dokumen wajib sudah lengkap. Server tetap
 * memeriksa kelengkapannya, jadi aturan ini ditegakkan di dua tempat dengan
 * sengaja: di sini supaya pemilik tahu sebelum menekan, di sana supaya tidak
 * bisa dilewati.
 *
 * Saat pengajuan sedang ditinjau, unggahan dan penghapusan dimatikan. Mengganti
 * dokumen di tengah peninjauan membuat admin memeriksa berkas yang sudah tidak
 * berlaku lagi.
 */
export default function VerifikasiPage() {
  const { user, status } = useSession()
  const { locale } = useLanguage()
  const t = panelDict[locale].verifikasi
  const [data, setData] = useState<VerifikasiPemilik | null>(null)
  const [siap, setSiap] = useState(false)
  const [sibuk, setSibuk] = useState<string | null>(null)
  const [pesan, setPesan] = useState<{ nada: 'sukses' | 'bahaya'; teks: string } | null>(null)

  const muat = useCallback(async (): Promise<void> => {
    setData(await fetchVerifikasiSaya())
  }, [])

  useEffect(() => {
    let aktif = true

    if (status === 'memuat') return

    if (status === 'tamu' || !user) {
      setSiap(true)
      return
    }

    void fetchVerifikasiSaya().then((hasil) => {
      if (!aktif) return
      setData(hasil)
      setSiap(true)
    })

    return () => {
      aktif = false
    }
  }, [status, user])

  const jalankan = async (kunci: string, aksi: () => Promise<unknown>, sukses: string) => {
    setSibuk(kunci)
    setPesan(null)

    try {
      await aksi()
      await muat()
      setPesan({ nada: 'sukses', teks: sukses })
    } catch (error) {
      setPesan({
        nada: 'bahaya',
        teks: error instanceof Error ? error.message : t.changeNotSaved,
      })
    } finally {
      setSibuk(null)
    }
  }

  if (status === 'memuat' || !siap) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="h-8 w-56 animate-pulse rounded bg-muted" />
        <div className="mt-6 h-80 animate-pulse rounded-2xl bg-muted" />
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

  if (user.role !== 'OWNER') {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="text-balance font-heading text-2xl font-semibold tracking-[-0.03em]">{t.ownerOnlyTitle}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.ownerOnlyText}</p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex h-11 items-center rounded-xl border border-border px-6 text-sm font-medium transition-colors hover:bg-muted"
        >
          {t.backToDashboard}
        </Link>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyRow>{t.loadError}</EmptyRow>
      </div>
    )
  }

  const terkunci = data.status === 'UNDER_REVIEW' || data.status === 'VERIFIED'
  const sudahAda = new Set(data.documents.map((doc) => doc.documentType))
  const kurang = JENIS_DOKUMEN.filter((jenis) => jenis.wajib && !sudahAda.has(jenis.value))
  const bolehKirim = data.status !== 'UNDER_REVIEW' && data.status !== 'VERIFIED'

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-balance font-heading font-semibold leading-[1.08] tracking-[-0.035em] text-[clamp(1.75rem,3.6vw,2.6rem)]">{t.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.desc}</p>
        </div>

        <StatusBadge status={data.status} jenis="pemilik" locale={locale} />
      </header>

      {data.status === 'VERIFIED' && (
        <p className="mt-5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm leading-relaxed text-emerald-800 ring-1 ring-emerald-200">
          {fill(t.verifiedNotice, { date: formatTanggal(data.verifiedAt, locale) })}
        </p>
      )}

      {data.status === 'UNDER_REVIEW' && (
        <p className="mt-5 rounded-2xl bg-sky-50 px-4 py-3 text-sm leading-relaxed text-sky-800 ring-1 ring-sky-200">
          {t.underReviewNotice}
        </p>
      )}

      {data.status === 'REJECTED' && data.rejectionReason && (
        <div className="mt-5 rounded-2xl bg-rose-50 px-4 py-3 ring-1 ring-rose-200">
          <p className="text-sm font-semibold text-rose-800">{t.rejectedTitle}</p>
          <p className="mt-1 text-sm leading-relaxed text-rose-700">{data.rejectionReason}</p>
          <p className="mt-2 text-xs leading-relaxed text-rose-700/80">{t.rejectedHint}</p>
        </div>
      )}

      {pesan && (
        <p
          role="status"
          className={cn(
            'mt-5 rounded-xl px-4 py-2.5 text-sm ring-1',
            pesan.nada === 'sukses'
              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
              : 'bg-rose-50 text-rose-700 ring-rose-200',
          )}
        >
          {pesan.teks}
        </p>
      )}

      <div className="mt-6">
        <Panel title={t.documentsTitle} description={t.documentsDesc}>
          <ul className="divide-y divide-border">
            {JENIS_DOKUMEN.map((jenis) => {
              const dokumen = data.documents.find((doc) => doc.documentType === jenis.value)

              return (
                <li key={jenis.value} className="py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">
                        {t.docTypes[jenis.value].label}
                        {jenis.wajib ? (
                          <span className="ml-2 text-[11px] font-medium uppercase tracking-[0.1em] text-rose-600">
                            {t.required}
                          </span>
                        ) : (
                          <span className="ml-2 text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
                            {t.optional}
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 max-w-prose text-xs leading-relaxed text-muted-foreground">
                        {t.docTypes[jenis.value].hint}
                      </p>
                      {dokumen?.createdAt && (
                        <p className="mt-1 text-xs text-muted-foreground/80">
                          {fill(t.uploadedOn, { date: formatTanggal(dokumen.createdAt, locale) })}
                          {dokumen.rejectionReason
                            ? fill(t.rejectedReasonSuffix, { reason: dokumen.rejectionReason })
                            : ''}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {dokumen ? (
                        <StatusBadge status={dokumen.verificationStatus} jenis="dokumen" locale={locale} />
                      ) : (
                        <span className="text-xs text-muted-foreground">{t.notYet}</span>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {dokumen?.signedUrl && (
                      <a
                        href={dokumen.signedUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-medium transition-colors hover:bg-muted"
                      >
                        <ImageIcon className="size-3.5" aria-hidden="true" />
                        {t.viewDocument}
                      </a>
                    )}

                    {!terkunci && (
                      <UnggahBerkas
                        jenis={jenis.value as JenisDokumen}
                        label={dokumen ? t.replaceFile : t.uploadFile}
                        sibuk={sibuk === `unggah-${jenis.value}`}
                        onPilih={(file) =>
                          jalankan(
                            `unggah-${jenis.value}`,
                            () => unggahDokumen(jenis.value as JenisDokumen, file),
                            fill(t.documentSaved, { label: t.docTypes[jenis.value].label }),
                          )
                        }
                      />
                    )}

                    {dokumen && !terkunci && (
                      <button
                        type="button"
                        onClick={() =>
                          jalankan(
                            `hapus-${jenis.value}`,
                            () => hapusDokumen(dokumen.id),
                            fill(t.documentDeleted, { label: t.docTypes[jenis.value].label }),
                          )
                        }
                        disabled={sibuk !== null}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-50 disabled:opacity-60"
                      >
                        {sibuk === `hapus-${jenis.value}` ? (
                          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        )}
                        {t.deleteLabel}
                      </button>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        </Panel>
      </div>

      {bolehKirim && (
        <section className="mt-6 rounded-2xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold tracking-tight">{t.submitTitle}</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {kurang.length === 0
              ? t.submitReady
              : fill(t.submitMissing, {
                  list: kurang.map((jenis) => t.docTypes[jenis.value].label).join(', '),
                })}
          </p>

          <button
            type="button"
            onClick={() =>
              jalankan(
                'kirim',
                kirimPengajuanVerifikasi,
                t.submittedSuccess,
              )
            }
            disabled={kurang.length > 0 || sibuk !== null}
            className="mt-4 inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong disabled:opacity-60"
          >
            {sibuk === 'kirim' && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            {sibuk === 'kirim' ? t.sending : t.submitForReview}
          </button>
        </section>
      )}

      <p className="mt-6 text-xs leading-relaxed text-muted-foreground">{t.footer}</p>
    </div>
  )
}

/**
 * Tombol pilih berkas.
 *
 * Isian berkasnya asli tetapi disembunyikan, dan yang terlihat adalah tombol
 * bergaya sama dengan tombol lain di halaman ini. Isian berkas bawaan peramban
 * berbeda bentuk di setiap sistem, dan perbedaan itu yang membuat formulir
 * terlihat tidak selesai.
 */
function UnggahBerkas({
  jenis,
  label,
  sibuk,
  onPilih,
}: {
  jenis: JenisDokumen
  label: string
  sibuk: boolean
  onPilih: (file: File) => void
}) {
  const { locale } = useLanguage()
  const t = panelDict[locale].verifikasi
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0]
          // Nilainya dikosongkan lagi supaya memilih berkas yang sama setelah
          // gagal tetap memicu perubahan, bukan diam tanpa reaksi.
          event.target.value = ''
          if (file) onPilih(file)
        }}
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={sibuk}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-60"
      >
        {sibuk ? (
          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <Upload className="size-3.5" aria-hidden="true" />
        )}
        {sibuk ? t.uploading : label}
        <span className="sr-only">{fill(t.srDocumentType, { type: jenis })}</span>
      </button>
    </>
  )
}
