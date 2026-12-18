import { z } from 'npm:zod@3'

/**
 * Validasi untuk konfirmasi ketersediaan komunitas.
 *
 * Nilainya disalin dari batasan di migrasi, bukan dikarang di sini: nilai
 * status yang tidak dikenal akan lolos sebagai teks lalu ditolak PostgreSQL
 * sebagai galat 500, bukan sebagai permintaan yang salah bentuk.
 */

export const CONFIRMATION_STATUS = ['AVAILABLE', 'FULL'] as const

export const MODERATION_STATUS = ['VISIBLE', 'HIDDEN'] as const

export const createAvailabilityConfirmationSchema = z.object({
  /** Keadaan yang dilihat pengguna sendiri di lokasi. */
  status: z.enum(CONFIRMATION_STATUS, {
    message: 'Status konfirmasi harus AVAILABLE atau FULL',
  }),
})

/**
 * Keputusan moderasi admin.
 *
 * Penyembunyian wajib beralasan, seperti pada ulasan: pengguna yang
 * konfirmasinya hilang dari ringkasan harus bisa tahu mengapa, bukan sekadar
 * melihat tombolnya berubah tanpa penjelasan.
 */
export const moderateAvailabilityConfirmationSchema = z
  .object({
    status: z.enum(MODERATION_STATUS, {
      message: 'Status moderasi harus VISIBLE atau HIDDEN',
    }),
    notes: z.string().trim().max(1000).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.status === 'HIDDEN' && (!data.notes || data.notes.length < 10)) {
      ctx.addIssue({
        code: 'custom',
        path: ['notes'],
        message:
          'Alasan penyembunyian wajib diisi, minimal 10 karakter, supaya pengguna tahu apa yang perlu diperbaiki',
      })
    }
  })

export const listAvailabilityConfirmationsQuerySchema = z.object({
  status: z.enum(MODERATION_STATUS).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
})

export const availabilityConfirmationIdParam = (nilai: string): string =>
  z.string().uuid('ID konfirmasi tidak valid').parse(nilai)

export type CreateAvailabilityConfirmationInput = z.infer<
  typeof createAvailabilityConfirmationSchema
>
export type ModerateAvailabilityConfirmationInput = z.infer<
  typeof moderateAvailabilityConfirmationSchema
>
export type ListAvailabilityConfirmationsQuery = z.infer<
  typeof listAvailabilityConfirmationsQuerySchema
>
