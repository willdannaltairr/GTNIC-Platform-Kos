import { query, queryOne } from './_shared/db.ts'
import { HttpError } from './_shared/http.ts'
import type { AuthUser } from './_shared/auth.ts'
import type {
  CreateAvailabilityConfirmationInput,
  ListAvailabilityConfirmationsQuery,
  ModerateAvailabilityConfirmationInput,
} from './availability-confirmations.validator.ts'

/**
 * Konfirmasi ketersediaan oleh komunitas.
 *
 * Melengkapi label `isAvailabilityStale` milik pemilik: pengunjung yang masuk
 * bisa menyatakan apakah kos yang ia lihat masih tersedia atau sudah penuh.
 * Ringkasan publik hanya menghitung konfirmasi bulan berjalan yang berstatus
 * tampil, supaya satu orang yang menekan berulang kali tidak membuat suaranya
 * terdengar lebih banyak dan keputusan lama tidak terus membayangi bulan baru.
 *
 * Konfirmasi ulang di periode yang sama memperbarui baris yang sama, termasuk
 * mengembalikannya ke status tampil bila sebelumnya disembunyikan admin:
 * keadaannya baru ia lihat, dan yang ia konfirmasi hanyalah dua pilihan biner
 * tanpa teks bebas. Admin tetap bisa menyembunyikannya lagi.
 */

interface KonfirmasiRow {
  id: string
  property_id: string
  user_id: string
  confirmation_status: string
  period_key: string
  moderation_status: string
  moderation_notes: string | null
  moderated_by_name: string | null
  moderated_at: Date | null
  created_at: Date
  updated_at: Date
}

interface KonfirmasiAdminRow extends KonfirmasiRow {
  property_name: string
  property_slug: string
  user_name: string
  user_email: string
}

const KOLOM_ADMIN = `
  c.id, c.property_id, c.user_id, c.confirmation_status, c.period_key,
  c.moderation_status, c.moderation_notes,
  m.full_name AS moderated_by_name, c.moderated_at,
  c.created_at, c.updated_at,
  p.name AS property_name, p.slug AS property_slug,
  u.full_name AS user_name, u.email AS user_email
`

const JOIN = `
  JOIN properties p ON p.id = c.property_id
  JOIN users u ON u.id = c.user_id
  LEFT JOIN users m ON m.id = c.moderated_by
`

const DARI = `FROM availability_confirmations c ${JOIN}`
const DARI_DIUBAH = `FROM diubah c ${JOIN}`

/** Periode konfirmasi: bulan kalender menurut waktu Jakarta. */
const PERIODE = `to_char(now() AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM')`

const tanggal = (nilai: Date | null): string | null =>
  nilai === null
    ? null
    : nilai instanceof Date
      ? nilai.toISOString()
      : new Date(String(nilai)).toISOString()

const hariSejak = (nilai: Date | null): number | null => {
  if (!nilai) return null
  const waktu = nilai instanceof Date ? nilai.getTime() : new Date(String(nilai)).getTime()
  return Math.floor((Date.now() - waktu) / (1000 * 60 * 60 * 24))
}

const keBentukSaya = (row: KonfirmasiRow) => ({
  id: row.id,
  status: row.confirmation_status,
  period: row.period_key,
  moderationStatus: row.moderation_status,
  createdAt: tanggal(row.created_at),
  updatedAt: tanggal(row.updated_at),
})

const keBentukAdmin = (row: KonfirmasiAdminRow) => ({
  id: row.id,
  propertyId: row.property_id,
  propertyName: row.property_name,
  propertySlug: row.property_slug,
  userId: row.user_id,
  userName: row.user_name,
  userEmail: row.user_email,
  status: row.confirmation_status,
  period: row.period_key,
  moderationStatus: row.moderation_status,
  moderationNotes: row.moderation_notes,
  moderatedByName: row.moderated_by_name,
  moderatedAt: tanggal(row.moderated_at),
  createdAt: tanggal(row.created_at),
  updatedAt: tanggal(row.updated_at),
})

/** Properti yang boleh dikonfirmasi: publik, terverifikasi, belum dihapus. */
const propertiPublik = async (slug: string): Promise<string> => {
  const properti = await queryOne<{ id: string }>(
    `SELECT id FROM properties
     WHERE slug = $1
       AND deleted_at IS NULL
       AND publication_status = 'PUBLISHED'
       AND verification_status = 'VERIFIED'`,
    [slug],
  )

  if (!properti) throw new HttpError(404, 'Properti tidak ditemukan')

  return properti.id
}

const ambilKonfirmasi = async (id: string): Promise<KonfirmasiRow> => {
  const row = await queryOne<KonfirmasiRow>(
    `SELECT c.id, c.property_id, c.user_id, c.confirmation_status, c.period_key,
            c.moderation_status, c.moderation_notes, c.moderated_by,
            NULL::text AS moderated_by_name, c.moderated_at,
            c.created_at, c.updated_at
     FROM availability_confirmations c
     WHERE c.id = $1`,
    [id],
  )

  if (!row) throw new HttpError(404, 'Konfirmasi tidak ditemukan')

  return row
}

export const availabilityConfirmationsService = {
  /**
   * Ringkasan konfirmasi untuk satu properti.
   *
   * Terbuka untuk tamu: yang tampil hanya hitungan, bukan siapa yang
   * mengonfirmasi. Bila pengunjung masuk, konfirmasinya sendiri periode ini
   * ikut dikirim supaya halaman bisa menampilkan keadaannya, termasuk bila
   * sedang disembunyikan admin.
   */
  async summary(slug: string, user: AuthUser | null) {
    const propertyId = await propertiPublik(slug)

    const [hitung, milikSaya] = await Promise.all([
      queryOne<{
        available: number
        full: number
        period: string
        last_confirmed_at: Date | null
      }>(
        `SELECT
           count(*) FILTER (
             WHERE moderation_status = 'VISIBLE' AND period_key = ${PERIODE}
               AND confirmation_status = 'AVAILABLE'
           )::int AS available,
           count(*) FILTER (
             WHERE moderation_status = 'VISIBLE' AND period_key = ${PERIODE}
               AND confirmation_status = 'FULL'
           )::int AS full,
           ${PERIODE} AS period,
           max(created_at) FILTER (WHERE moderation_status = 'VISIBLE') AS last_confirmed_at
         FROM availability_confirmations
         WHERE property_id = $1`,
        [propertyId],
      ),
      user
        ? queryOne<KonfirmasiRow>(
            `SELECT c.id, c.property_id, c.user_id, c.confirmation_status, c.period_key,
                    c.moderation_status, c.moderation_notes, c.moderated_by,
                    NULL::text AS moderated_by_name, c.moderated_at,
                    c.created_at, c.updated_at
             FROM availability_confirmations c
             WHERE c.property_id = $1
               AND c.user_id = $2
               AND c.period_key = ${PERIODE}`,
            [propertyId, user.userId],
          )
        : Promise.resolve(null),
    ])

    const jumlahTersedia = hitung?.available ?? 0
    const jumlahPenuh = hitung?.full ?? 0

    return {
      period: hitung?.period ?? '',
      available: jumlahTersedia,
      full: jumlahPenuh,
      total: jumlahTersedia + jumlahPenuh,
      lastConfirmedAt: tanggal(hitung?.last_confirmed_at ?? null),
      lastConfirmedDaysAgo: hariSejak(hitung?.last_confirmed_at ?? null),
      myConfirmation: milikSaya ? keBentukSaya(milikSaya) : null,
    }
  },

  /**
   * Konfirmasi atau perbarui konfirmasi pengguna untuk properti ini.
   *
   * Satu baris per pengguna per properti per periode; konfirmasi kedua di
   * bulan yang sama memperbarui baris yang ada dan menyegarkan waktunya.
   */
  async create(user: AuthUser, slug: string, input: CreateAvailabilityConfirmationInput) {
    const propertyId = await propertiPublik(slug)

    const row = await queryOne<KonfirmasiRow>(
      `WITH baru AS (
         INSERT INTO availability_confirmations (property_id, user_id, confirmation_status)
         VALUES ($1, $2, $3)
         ON CONFLICT (property_id, user_id, period_key) DO UPDATE SET
           confirmation_status = EXCLUDED.confirmation_status,
           moderation_status = 'VISIBLE',
           moderation_notes = NULL,
           moderated_by = NULL,
           moderated_at = NULL,
           created_at = now(),
           updated_at = now()
         RETURNING *
       )
       SELECT c.id, c.property_id, c.user_id, c.confirmation_status, c.period_key,
              c.moderation_status, c.moderation_notes, c.moderated_by,
              NULL::text AS moderated_by_name, c.moderated_at,
              c.created_at, c.updated_at
       FROM baru c`,
      [propertyId, user.userId, input.status],
    )

    if (!row) throw new HttpError(500, 'Konfirmasi gagal disimpan')

    return keBentukSaya(row)
  },

  /** Daftar konfirmasi untuk moderasi admin, terbaru lebih dulu. */
  async listAdmin(params: ListAvailabilityConfirmationsQuery) {
    const conditions: string[] = []
    const values: unknown[] = []

    if (params.status) {
      values.push(params.status)
      conditions.push(`c.moderation_status = $${values.length}`)
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    const hitung = await queryOne<{ total: number }>(
      `SELECT count(*)::int AS total FROM availability_confirmations c ${where}`,
      values,
    )

    const offset = (params.page - 1) * params.limit
    const nilaiHalaman = [...values, params.limit, offset]

    const rows = await query<KonfirmasiAdminRow>(
      `SELECT ${KOLOM_ADMIN} ${DARI} ${where}
       ORDER BY c.created_at DESC
       LIMIT $${nilaiHalaman.length - 1} OFFSET $${nilaiHalaman.length}`,
      nilaiHalaman,
    )

    const total = hitung?.total ?? 0

    return {
      items: rows.map(keBentukAdmin),
      meta: {
        page: params.page,
        limit: params.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / params.limit)),
      },
    }
  },

  /**
   * Tampilkan lagi atau sembunyikan satu konfirmasi.
   *
   * Penyembunyian wajib beralasan dan alasannya disimpan; yang disembunyikan
   * tetap ada di daftar admin, hanya tidak ikut dihitung di ringkasan publik.
   */
  async moderate(user: AuthUser, id: string, input: ModerateAvailabilityConfirmationInput) {
    const konfirmasi = await ambilKonfirmasi(id)

    if (konfirmasi.moderation_status === input.status) {
      throw new HttpError(
        409,
        input.status === 'HIDDEN'
          ? 'Konfirmasi ini sudah disembunyikan, tidak ada yang berubah.'
          : 'Konfirmasi ini sudah tampil, tidak ada yang berubah.',
      )
    }

    const row = await queryOne<KonfirmasiAdminRow>(
      `WITH diubah AS (
         UPDATE availability_confirmations SET
           moderation_status = $2,
           moderation_notes = $3,
           moderated_by = $4,
           moderated_at = now(),
           updated_at = now()
         WHERE id = $1
         RETURNING *
       )
       SELECT ${KOLOM_ADMIN} ${DARI_DIUBAH}`,
      [id, input.status, input.notes ?? null, user.userId],
    )

    if (!row) throw new HttpError(500, 'Keputusan moderasi gagal disimpan')

    return keBentukAdmin(row)
  },
}
