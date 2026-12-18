-- Konfirmasi ketersediaan oleh komunitas (Fase 3).
--
-- Kenapa perlu:
--
-- Pemilik sudah punya `last_availability_confirmation_at` di tabel properties,
-- dan label `isAvailabilityStale` menandai kos yang lama tidak dikonfirmasi.
-- Label itu tidak bisa membedakan "pemiliknya belum sempat memperbarui" dari
-- "kamarnya memang sudah penuh". Pengguna yang masuk bisa membantu pengunjung
-- lain dengan menyatakan keadaan yang mereka lihat sendiri: masih tersedia atau
-- sudah penuh.
--
-- Kenapa satu baris per pengguna per properti per periode:
--
-- Periode ditulis sebagai `YYYY-MM` menurut waktu Jakarta, dihitung database.
-- Satu orang tidak perlu menekan berulang kali untuk kos yang sama dalam satu
-- bulan; konfirmasi kedua di periode yang sama memperbarui baris yang ada,
-- bukan menumpuk baris yang membuat hitungan tampak ramai. Konfirmasi yang
-- diubah juga dianggap baru lagi sehingga waktu tanda tangannya mengikuti
-- keadaan terakhir yang ia lihat.
--
-- Moderasi admin lewat `moderation_status`: yang HIDDEN tidak ikut dihitung di
-- ringkasan publik, tetapi barisnya tetap ada beserta alasannya, sama seperti
-- ulasan yang disembunyikan.
--
-- RLS dinyalakan tanpa policy: tabel ini hanya diakses lewat Edge Function yang
-- memakai koneksi database langsung. Tanpa RLS, isinya terbuka bagi siapa pun
-- yang memegang kunci publik proyek lewat PostgREST.

BEGIN;

CREATE TABLE IF NOT EXISTS "availability_confirmations" (
    "id" uuid NOT NULL DEFAULT gen_random_uuid(),
    "property_id" uuid NOT NULL,
    "user_id" uuid NOT NULL,
    "confirmation_status" TEXT NOT NULL,
    "period_key" TEXT NOT NULL DEFAULT to_char(now() AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM'),
    "moderation_status" TEXT NOT NULL DEFAULT 'VISIBLE',
    "moderation_notes" TEXT,
    "moderated_by" uuid,
    "moderated_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT now(),
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT now(),

    CONSTRAINT "availability_confirmations_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "availability_confirmations_status_check"
      CHECK ("confirmation_status" IN ('AVAILABLE', 'FULL')),
    CONSTRAINT "availability_confirmations_moderation_check"
      CHECK ("moderation_status" IN ('VISIBLE', 'HIDDEN'))
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'availability_confirmations_property_fkey'
  ) THEN
    ALTER TABLE "availability_confirmations"
      ADD CONSTRAINT "availability_confirmations_property_fkey"
      FOREIGN KEY ("property_id") REFERENCES "properties"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'availability_confirmations_user_fkey'
  ) THEN
    ALTER TABLE "availability_confirmations"
      ADD CONSTRAINT "availability_confirmations_user_fkey"
      FOREIGN KEY ("user_id") REFERENCES "users"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'availability_confirmations_moderated_by_fkey'
  ) THEN
    ALTER TABLE "availability_confirmations"
      ADD CONSTRAINT "availability_confirmations_moderated_by_fkey"
      FOREIGN KEY ("moderated_by") REFERENCES "users"("id")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

-- Satu konfirmasi per pengguna per properti per periode; konfirmasi ulang
-- memperbarui baris ini.
CREATE UNIQUE INDEX IF NOT EXISTS "availability_confirmations_period_key"
  ON "availability_confirmations"("property_id", "user_id", "period_key");

-- Ringkasan publik dan halaman detail membaca konfirmasi tampil milik satu
-- properti, diurutkan dari yang terbaru.
CREATE INDEX IF NOT EXISTS "availability_confirmations_property_idx"
  ON "availability_confirmations"("property_id", "moderation_status", "created_at" DESC);

-- Antrean moderasi admin, juga untuk daftar terbaru tanpa saringan status.
CREATE INDEX IF NOT EXISTS "availability_confirmations_moderation_idx"
  ON "availability_confirmations"("moderation_status", "created_at" DESC);

ALTER TABLE "availability_confirmations" ENABLE ROW LEVEL SECURITY;

COMMIT;
