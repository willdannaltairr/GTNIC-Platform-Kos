/**
 * Klien data konfirmasi ketersediaan komunitas.
 *
 * Ringkasan boleh dibaca tanpa sesi, sedangkan menulis konfirmasi menuntut
 * pengguna masuk. Seperti klien lain, fungsi baca mengembalikan `null` bila API
 * tidak dapat dihubungi, dan fungsi tulis melempar pesan server karena
 * kegagalannya spesifik (belum masuk, properti tidak ada).
 */

// Alamat dasar dipilih menurut sisi tempat kodenya berjalan; penjelasannya ada
// di `api-alamat.ts`.
import { API_BASE } from './api-alamat'

export type KonfirmasiStatus = 'AVAILABLE' | 'FULL'
export type ModerasiKonfirmasi = 'VISIBLE' | 'HIDDEN'

export interface KonfirmasiSaya {
  id: string
  status: KonfirmasiStatus
  period: string
  moderationStatus: ModerasiKonfirmasi
  createdAt: string
  updatedAt: string
}

export interface RingkasanKonfirmasi {
  period: string
  available: number
  full: number
  total: number
  lastConfirmedAt: string | null
  lastConfirmedDaysAgo: number | null
  myConfirmation: KonfirmasiSaya | null
}

export interface KonfirmasiAdmin {
  id: string
  propertyId: string
  propertyName: string
  propertySlug: string
  userId: string
  userName: string
  userEmail: string
  status: KonfirmasiStatus
  period: string
  moderationStatus: ModerasiKonfirmasi
  moderationNotes: string | null
  moderatedByName: string | null
  moderatedAt: string | null
  createdAt: string
  updatedAt: string
}

const pesan = (payload: unknown, fallback: string): string => {
  if (payload && typeof payload === 'object') {
    const data = payload as { message?: string; errors?: { message?: string }[] }
    return data.errors?.[0]?.message ?? data.message ?? fallback
  }
  return fallback
}

async function kirim<T>(path: string, init: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}/api/v1${path}`, {
    credentials: 'include',
    ...init,
  })

  const payload = (await response.json().catch(() => null)) as { data?: T } | null

  if (!response.ok) {
    throw new Error(pesan(payload, 'Permintaan tidak berhasil'))
  }

  return payload?.data as T
}

/** Ringkasan konfirmasi satu properti; `null` bila API tidak dapat dihubungi. */
export async function fetchRingkasanKonfirmasi(slug: string): Promise<RingkasanKonfirmasi | null> {
  try {
    const response = await fetch(
      `${API_BASE}/api/v1/properties/${encodeURIComponent(slug)}/availability-confirmations`,
      { credentials: 'include', cache: 'no-store' },
    )

    if (!response.ok) return null

    const payload = (await response.json()) as { data: RingkasanKonfirmasi }
    return payload.data
  } catch {
    return null
  }
}

/** Kirim atau perbarui konfirmasi pengguna untuk periode berjalan. */
export async function kirimKonfirmasi(
  slug: string,
  status: KonfirmasiStatus,
): Promise<KonfirmasiSaya> {
  return kirim<KonfirmasiSaya>(
    `/properties/${encodeURIComponent(slug)}/availability-confirmations`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    },
  )
}

/** Daftar konfirmasi untuk moderasi admin. */
export async function fetchKonfirmasiAdmin(
  status?: ModerasiKonfirmasi,
): Promise<KonfirmasiAdmin[] | null> {
  try {
    const query = status ? `?status=${status}&limit=50` : '?limit=50'
    const response = await fetch(`${API_BASE}/api/v1/admin/konfirmasi-ketersediaan${query}`, {
      credentials: 'include',
      cache: 'no-store',
    })

    if (!response.ok) return null

    const payload = (await response.json()) as { data: KonfirmasiAdmin[] }
    return payload.data ?? []
  } catch {
    return null
  }
}

/** Tampilkan lagi atau sembunyikan satu konfirmasi; alasan wajib saat menyembunyikan. */
export async function moderasiKonfirmasi(
  id: string,
  keputusan: { status: ModerasiKonfirmasi; notes?: string },
): Promise<KonfirmasiAdmin> {
  return kirim<KonfirmasiAdmin>(
    `/admin/konfirmasi-ketersediaan/${encodeURIComponent(id)}/moderasi`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(keputusan),
    },
  )
}
