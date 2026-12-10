'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Loader2 } from 'lucide-react'
import { useSession } from '@/components/session/session-provider'
import { resendEmailVerification } from '@/lib/api'
import { fetchProfile, updateProfile, type SessionProfile } from '@/lib/session'
import { JudulHalaman, Seksi, Wadah, WadahPesan } from '@/components/site/kerangka'
import { formatTanggal } from '@/lib/format'
import { useLanguage } from '@/components/language/language-provider'
import { panelDict } from '@/lib/i18n-panel'

const initials = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || '?'

/**
 * Halaman profil pengguna.
 *
 * Satu halaman untuk kedua peran: yang berbeda antara pencari kos dan pemilik
 * hanya sebutan perannya. Data yang ditampilkan semuanya datang dari
 * `/auth/me`, jadi tidak ada yang bisa dipalsukan dari sisi klien.
 *
 * Nomor telepon hanya dikirim saat benar-benar diisi. Skema di backend menolak
 * nomor yang lebih pendek dari 8 karakter, sehingga mengirim string kosong
 * akan gagal padahal pengunjung hanya ingin mengubah namanya.
 */
export default function ProfilPage() {
  const { user, status } = useSession()
  const { locale } = useLanguage()
  const t = panelDict[locale].profil
  const [profil, setProfil] = useState<SessionProfile | null>(null)
  const [siap, setSiap] = useState(false)
  const [nama, setNama] = useState('')
  const [telepon, setTelepon] = useState('')
  const [simpan, setSimpan] = useState(false)
  const [pesan, setPesan] = useState<{ nada: 'sukses' | 'bahaya'; teks: string } | null>(null)
  const [mengirimVerifikasi, setMengirimVerifikasi] = useState(false)
  const [pesanVerifikasi, setPesanVerifikasi] = useState<string | null>(null)

  useEffect(() => {
    let aktif = true

    if (status === 'memuat') return

    if (status === 'tamu' || !user) {
      setSiap(true)
      return
    }

    void fetchProfile().then((hasil) => {
      if (!aktif) return
      setProfil(hasil)
      if (hasil) {
        setNama(hasil.full_name)
        setTelepon(hasil.phone_number ?? '')
      }
      setSiap(true)
    })

    return () => {
      aktif = false
    }
  }, [status, user])

  const kirim = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    setSimpan(true)
    setPesan(null)

    try {
      const isian: { fullName: string; phoneNumber?: string } = { fullName: nama.trim() }
      const nomor = telepon.trim()
      if (nomor) isian.phoneNumber = nomor

      const hasil = await updateProfile(isian)
      setProfil(hasil)
      setNama(hasil.full_name)
      setTelepon(hasil.phone_number ?? '')
      setPesan({
        nada: 'sukses',
        teks: t.savedSuccess,
      })
    } catch (error) {
      setPesan({
        nada: 'bahaya',
        teks: error instanceof Error ? error.message : t.saveFailed,
      })
    } finally {
      setSimpan(false)
    }
  }

  /**
   * Kirim ulang tautan verifikasi email ke alamat akun yang sedang masuk.
   *
   * Alamatnya tidak ikut dikirim dari sini: server mengambilnya dari sesi, jadi
   * tidak ada cara memakai tombol ini untuk mengirim email ke orang lain.
   */
  const kirimVerifikasi = async (): Promise<void> => {
    setMengirimVerifikasi(true)
    setPesanVerifikasi(null)

    try {
      await resendEmailVerification()
      setPesanVerifikasi(t.verificationSent)
    } catch (error) {
      setPesanVerifikasi(error instanceof Error ? error.message : t.verificationFailed)
    } finally {
      setMengirimVerifikasi(false)
    }
  }

  if (status === 'memuat' || !siap) {
    return (
      <Wadah lebar="sempit">
        <div className="h-8 w-40 animate-pulse rounded bg-muted" />
        <div className="mt-6 h-64 animate-pulse rounded-2xl bg-muted" />
      </Wadah>
    )
  }

  if (!user || !profil) {
    return (
      <WadahPesan>
        <h1 className="text-balance font-heading text-2xl font-semibold tracking-[-0.03em]">{t.signInTitle}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.signInText}</p>
        <Link
          href="/masuk"
          className="mt-6 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
        >
          {panelDict[locale].common.signIn}
        </Link>
      </WadahPesan>
    )
  }

  return (
    <>
      <Seksi garis={false} lebar="sempit">
        <JudulHalaman eyebrow={t.eyebrow} title={t.title} description={t.description} />
      </Seksi>

      <Seksi lebar="sempit">
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center gap-4">
            <span
              aria-hidden="true"
              className="grid size-14 shrink-0 place-items-center rounded-full bg-primary text-lg font-bold text-primary-foreground"
            >
              {initials(profil.full_name)}
            </span>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-base font-semibold">{profil.full_name}</p>

                {/* Lencana peran dan status verifikasi: dua hal yang paling
                    sering ditanyakan pemilik akun, dan keduanya sudah ada di
                    data sesi. Menaruhnya di sebelah nama membuat jawabannya
                    terbaca sebelum halaman digulir. */}
                <span className="shrink-0 rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-accent-foreground ring-1 ring-primary/15">
                  {t.roles[profil.role] ?? profil.role}
                </span>

                {profil.email_verified_at ? (
                  <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                    {t.verified}
                  </span>
                ) : (
                  <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200">
                    {t.notVerified}
                  </span>
                )}
              </div>

              <p className="mt-1 truncate text-sm text-muted-foreground">{profil.email}</p>
            </div>
          </div>

          <dl className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {t.labels.role}
              </dt>
              <dd className="mt-1 text-sm">{t.roles[profil.role] ?? profil.role}</dd>
            </div>

            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {t.labels.accountStatus}
              </dt>
              <dd className="mt-1 text-sm">
                {t.accountStatuses[profil.account_status] ?? profil.account_status}
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {t.labels.registered}
              </dt>
              <dd className="mt-1 text-sm">{formatTanggal(profil.created_at, locale)}</dd>
            </div>

            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {t.labels.lastLogin}
              </dt>
              <dd className="mt-1 text-sm">{formatTanggal(profil.last_login_at, locale)}</dd>
            </div>

            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {t.labels.emailVerified}
              </dt>
              <dd className="mt-1 text-sm">
                {profil.email_verified_at
                  ? formatTanggal(profil.email_verified_at, locale)
                  : t.labels.emailNotVerified}
              </dd>
            </div>
          </dl>

          {/* Tautan verifikasi hanya masuk akal selama emailnya belum dipastikan,
              jadi tombolnya tidak ditampilkan sama sekali setelah terverifikasi.
              Alamatnya ditentukan server dari sesi, bukan dari isian di sini. */}
          {!profil.email_verified_at && (
            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-border pt-5">
              <button
                type="button"
                onClick={kirimVerifikasi}
                disabled={mengirimVerifikasi}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-semibold transition-colors hover:border-primary/40 disabled:opacity-70"
              >
                {mengirimVerifikasi && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                {mengirimVerifikasi ? t.sendingVerification : t.sendVerificationLink}
              </button>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {pesanVerifikasi ?? t.verificationLinkHint}
              </p>
            </div>
          )}
        </div>
      </Seksi>

      <Seksi lebar="sempit">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-base font-semibold tracking-tight">{t.editTitle}</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{t.editDesc}</p>

          <form onSubmit={kirim} className="mt-4 grid gap-4">
            <label className="grid gap-1.5">
              <span className="text-xs font-medium text-foreground">{t.fullName}</span>
              <input
                value={nama}
                onChange={(event) => setNama(event.target.value)}
                required
                minLength={2}
                className="h-11 rounded-xl border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>

            <label className="grid gap-1.5">
              <span className="text-xs font-medium text-foreground">{t.phone}</span>
              <input
                value={telepon}
                onChange={(event) => setTelepon(event.target.value)}
                inputMode="tel"
                placeholder="08xxxxxxxxxx"
                className="h-11 rounded-xl border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <span className="text-[11px] text-muted-foreground">{t.phoneHint}</span>
            </label>

            {pesan && (
              <p
                role="status"
                className={
                  pesan.nada === 'sukses'
                    ? 'rounded-xl bg-emerald-50 px-3 py-2.5 text-sm text-emerald-700 ring-1 ring-emerald-200'
                    : 'rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-700 ring-1 ring-rose-200'
                }
              >
                {pesan.teks}
              </p>
            )}

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={simpan}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong disabled:opacity-70"
              >
                {simpan && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                {simpan ? t.saving : t.saveChanges}
              </button>
            </div>
          </form>
        </div>
      </Seksi>
    </>
  )
}
