'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { AuthField } from '@/components/auth/auth-field'
import { resetPassword, type ApiError } from '@/lib/api'
import { useLanguage } from '@/components/language/language-provider'
import { authDict } from '@/lib/i18n-auth'

/**
 * Formulir sandi baru, dibuka dari tautan yang dikirim lewat email.
 *
 * Isian sandinya diulang dua kali. Salah ketik pada satu-satunya isian sandi
 * baru berarti akun terkunci di luar, dan pengunjung tidak punya cara lain
 * untuk masuk selain meminta tautan baru lagi.
 */
export function ResetPasswordForm({ token }: { token: string }) {
  const { locale } = useLanguage()
  const t = authDict[locale]
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)
  const [done, setDone] = useState(false)

  const mismatch = confirmation.length > 0 && confirmation !== password

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (password !== confirmation) {
      setError({ message: t.reset.mismatchError, fields: [] })
      return
    }

    setSubmitting(true)
    setError(null)

    try {
      await resetPassword({ token, password })
      setDone(true)
      router.push('/masuk')
    } catch (caught) {
      setError(caught as ApiError)
    } finally {
      setSubmitting(false)
    }
  }

  if (!token) {
    return (
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5 text-center">
          <h1 className="font-heading text-3xl font-bold tracking-tight">{t.reset.incompleteTitle}</h1>
          <p className="text-sm text-balance text-muted-foreground">{t.reset.incompleteDescription}</p>
        </div>

        <Link
          href="/lupa-sandi"
          className="inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-primary-foreground transition-colors hover:bg-primary-strong"
        >
          {t.reset.requestNewLink}
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5 text-center">
        <h1 className="font-heading text-3xl font-bold tracking-tight">{t.reset.title}</h1>
        <p className="text-sm text-balance text-muted-foreground">{t.reset.subtitle}</p>
      </div>

      <AuthField
        id="password"
        name="password"
        label={t.reset.newPasswordLabel}
        type="password"
        autoComplete="new-password"
        placeholder={t.common.passwordMin8Placeholder}
        required
        minLength={8}
        value={password}
        onChange={setPassword}
      />

      <AuthField
        id="konfirmasi"
        name="konfirmasi"
        label={t.reset.repeatPasswordLabel}
        type="password"
        autoComplete="new-password"
        placeholder={t.reset.repeatPasswordPlaceholder}
        required
        minLength={8}
        value={confirmation}
        onChange={setConfirmation}
      />

      {mismatch && (
        <p className="text-sm text-rose-700">{t.reset.passwordsMismatch}</p>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-700 ring-1 ring-rose-200"
        >
          {error.message}
        </p>
      )}

      {done && (
        <p className="rounded-xl bg-emerald-50 px-3 py-2.5 text-sm text-emerald-700 ring-1 ring-emerald-200">
          {t.reset.success}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting || mismatch}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-primary-foreground transition-colors hover:bg-primary-strong disabled:opacity-70"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {submitting ? t.reset.saving : t.reset.submit}
      </button>
    </form>
  )
}
