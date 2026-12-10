/**
 * Tanggal lokal untuk formulir tanggal masuk dan survei.
 *
 * Pengganti dua cara lama yang keduanya keliru di zona waktu positif:
 *
 * - `new Date(Date.now() + 86400000).toISOString().slice(0, 10)` untuk
 *   "besok" membaca tanggal UTC, yang pada dini hari WIB masih hari
 *   sebelumnya — sehingga hari ini lolos sebagai tanggal minimum.
 * - `new Date(`${tanggal}T00:00:00`).toISOString()` memang menghasilkan
 *   tengah malam lokal, tetapi tersimpan sebagai hari sebelumnya dalam UTC;
 *   pembaca di zona waktu lain melihat tanggal yang bergeser sehari.
 *
 * Helper di sini membangun tanggal dari bagian lokalnya sendiri, dan
 * mengirim instante di mana tengah malam/jam yang dimaksud benar-benar
 * terjadi di waktu peramban pengguna.
 */

/** Tanggal satu `Date` dalam bentuk `yyyy-mm-dd` menurut waktu lokalnya. */
export const tanggalLokal = (date: Date): string => {
  const tahun = date.getFullYear()
  const bulan = String(date.getMonth() + 1).padStart(2, '0')
  const hari = String(date.getDate()).padStart(2, '0')
  return `${tahun}-${bulan}-${hari}`
}

/** Besok menurut tanggal lokal, untuk atribut `min` pada isian tanggal. */
export const besokLokal = (): string => {
  const besok = new Date()
  besok.setDate(besok.getDate() + 1)
  return tanggalLokal(besok)
}

const bagianTanggal = (tanggal: string): [number, number, number] => {
  const [tahun, bulan, hari] = tanggal.split('-').map(Number)
  return [tahun, bulan, hari]
}

/** Tengah malam lokal pada tanggal `yyyy-mm-dd`, sebagai ISO 8601. */
export const awalHariLokalISO = (tanggal: string): string => {
  const [tahun, bulan, hari] = bagianTanggal(tanggal)
  return new Date(tahun, bulan - 1, hari).toISOString()
}

/** Jam tertentu pada tanggal `yyyy-mm-dd` waktu lokal, sebagai ISO 8601. */
export const jamLokalISO = (tanggal: string, jam: number): string => {
  const [tahun, bulan, hari] = bagianTanggal(tanggal)
  return new Date(tahun, bulan - 1, hari, jam).toISOString()
}
