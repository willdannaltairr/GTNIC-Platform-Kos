'use client'

import { useCallback, useState } from 'react'
import Link from 'next/link'
import { Calculator, Info, Loader2, LocateFixed, Search } from 'lucide-react'
import { KartuKecocokan } from '@/components/kosmatch/kartu-kecocokan'
import { EmptyRow, Panel } from '@/components/dashboard/kit'
import { FACILITY_FILTERS, LOCATIONS, TYPE_OPTIONS } from '@/lib/constants'
import { fetchKosMatch, type HasilPencarianKosMatch, type PreferensiInput } from '@/lib/kosmatch'
import { useLanguage } from '@/components/language/language-provider'
import { dictionaries, fill, propertyTypeLabel, type Locale } from '@/lib/i18n'
import { publicDict } from '@/lib/i18n-public'
import { cn } from '@/lib/utils'

/**
 * KosMatch: kos yang paling cocok menurut preferensi yang diisi pengunjung.
 *
 * Halaman ini sengaja menampilkan rumusnya di atas hasil, bukan menyembunyikan
 * cara kerjanya di balik satu angka. Skor kecocokan hanya berguna kalau
 * penggunanya bisa memeriksa dari mana angkanya datang, dan seluruh kalimat
 * penjelasannya dikirim server apa adanya supaya yang tampil di layar tidak
 * pernah bisa berbeda dari yang benar-benar dihitung.
 *
 * Pengisian preferensinya tidak dipecah menjadi beberapa langkah. Formulirnya
 * pendek, dan memecahnya justru menyembunyikan hubungan antar pilihan: anggaran
 * yang diisi sambil melihat fasilitasnya membuat penggunanya tahu mana yang
 * harus ia relakan.
 */

type Keadaan =
  | { tahap: 'diam' }
  | { tahap: 'memuat' }
  | { tahap: 'siap'; hasil: HasilPencarianKosMatch }
  | { tahap: 'gagal' }

/** Pilihan kapasitas kamar yang ditawarkan; server membatasi 1 sampai 10. */
const KAPASITAS = [1, 2, 3, 4]

const pesanGalat = (error: GeolocationPositionError, locale: Locale): string => {
  const t = publicDict[locale].kosmatch
  if (error.code === error.PERMISSION_DENIED) {
    return t.locDenied
  }
  if (error.code === error.POSITION_UNAVAILABLE) {
    return t.locUnavailable
  }
  return t.locTimeout
}

export default function KosMatchPage() {
  const { locale } = useLanguage()
  const t = publicDict[locale].kosmatch
  const facilityLabels = dictionaries[locale].filters.facilityLabels
  const [anggaran, setAnggaran] = useState('')
  const [kota, setKota] = useState('')
  const [titik, setTitik] = useState<{ lat: number; lng: number } | null>(null)
  const [mencariLokasi, setMencariLokasi] = useState(false)
  const [pesanLokasi, setPesanLokasi] = useState<string | null>(null)
  const [fasilitas, setFasilitas] = useState<string[]>([])
  const [kamarMandi, setKamarMandi] = useState('')
  const [kapasitas, setKapasitas] = useState('')
  const [jenisKelamin, setJenisKelamin] = useState('')
  const [keadaan, setKeadaan] = useState<Keadaan>({ tahap: 'diam' })

  const pakaiLokasi = useCallback((): void => {
    if (!('geolocation' in navigator)) {
      setPesanLokasi(t.browserNoLocation)
      return
    }

    setMencariLokasi(true)
    setPesanLokasi(null)

    navigator.geolocation.getCurrentPosition(
      (posisi) => {
        setTitik({ lat: posisi.coords.latitude, lng: posisi.coords.longitude })
        setMencariLokasi(false)
      },
      (error) => {
        setPesanLokasi(pesanGalat(error, locale))
        setMencariLokasi(false)
      },
      // Akurasi tinggi tidak diminta: untuk mengukur jarak kos dalam kilometer,
      // perkiraan dari jaringan sudah memadai dan jauh lebih cepat selesai.
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 },
    )
  }, [locale, t.browserNoLocation])

  const cari = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    setKeadaan({ tahap: 'memuat' })

    const input: PreferensiInput = {
      facilities: fasilitas,
      limit: 12,
    }

    const angka = Number(anggaran)
    if (anggaran.trim() !== '' && Number.isFinite(angka) && angka > 0) input.maxPrice = angka
    if (kota.trim() !== '') input.city = kota.trim()
    if (titik) {
      input.nearLat = titik.lat
      input.nearLng = titik.lng
    }
    if (kamarMandi === 'private' || kamarMandi === 'shared') input.bathroomType = kamarMandi
    if (kapasitas !== '') input.minOccupants = Number(kapasitas)
    if (jenisKelamin === 'putra' || jenisKelamin === 'putri' || jenisKelamin === 'campur') {
      input.genderPolicy = jenisKelamin
    }

    const hasil = await fetchKosMatch(input)
    setKeadaan(hasil === null ? { tahap: 'gagal' } : { tahap: 'siap', hasil })
  }

  const adaPreferensi =
    anggaran.trim() !== '' ||
    kota.trim() !== '' ||
    titik !== null ||
    fasilitas.length > 0 ||
    kamarMandi !== '' ||
    kapasitas !== '' ||
    jenisKelamin !== ''

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <header className="max-w-3xl">
        <p className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-accent-foreground">
          <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
          {t.badge}
        </p>
        <h1 className="mt-4 text-balance font-heading font-semibold leading-[1.08] tracking-[-0.035em] text-[clamp(1.75rem,3.6vw,2.6rem)]">
          {t.title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {t.intro}
        </p>
      </header>

      <form
        onSubmit={cari}
        aria-label={t.formAria}
        className="mt-6 rounded-2xl border border-border bg-card p-5 sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="match-anggaran" className="text-sm font-semibold text-foreground">
              {t.budget}
            </label>
            <input
              id="match-anggaran"
              type="number"
              min={0}
              step={50000}
              inputMode="numeric"
              value={anggaran}
              onChange={(event) => setAnggaran(event.target.value)}
              placeholder={t.budgetPlaceholder}
              className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
            />
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
              {t.budgetNote}
            </p>
          </div>

          <div>
            <label htmlFor="match-kota" className="text-sm font-semibold text-foreground">
              {t.city}
            </label>
            <input
              id="match-kota"
              list="match-kota-pilihan"
              value={kota}
              onChange={(event) => setKota(event.target.value)}
              placeholder={t.cityPlaceholder}
              className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
            />
            <datalist id="match-kota-pilihan">
              {LOCATIONS.map((lokasi) => (
                <option key={lokasi.city} value={lokasi.city} />
              ))}
            </datalist>
          </div>

          <div>
            <span className="text-sm font-semibold text-foreground">{t.referencePoint}</span>
            <div className="mt-2">
              <button
                type="button"
                onClick={pakaiLokasi}
                disabled={mencariLokasi}
                className={cn(
                  'inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors disabled:opacity-60',
                  titik
                    ? 'border-primary bg-secondary text-accent-foreground'
                    : 'border-border hover:bg-muted',
                )}
              >
                {mencariLokasi ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <LocateFixed className="h-4 w-4" aria-hidden="true" />
                )}
                {titik ? t.locationSet : t.useMyLocation}
              </button>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
              {pesanLokasi ??
                (titik
                  ? t.locationNoteSet
                  : t.locationNoteUnset)}
            </p>
          </div>

          <div>
            <label htmlFor="match-kamar-mandi" className="text-sm font-semibold text-foreground">
              {t.bathroom}
            </label>
            <select
              id="match-kamar-mandi"
              value={kamarMandi}
              onChange={(event) => setKamarMandi(event.target.value)}
              className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none"
            >
              <option value="">{t.notSelected}</option>
              <option value="private">{t.bathroomPrivate}</option>
              <option value="shared">{t.bathroomShared}</option>
            </select>
          </div>

          <div>
            <label htmlFor="match-kapasitas" className="text-sm font-semibold text-foreground">
              {t.enoughFor}
            </label>
            <select
              id="match-kapasitas"
              value={kapasitas}
              onChange={(event) => setKapasitas(event.target.value)}
              className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none"
            >
              <option value="">{t.notSelected}</option>
              {KAPASITAS.map((orang) => (
                <option key={orang} value={orang}>
                  {fill(t.people, { count: orang })}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="match-jenis" className="text-sm font-semibold text-foreground">
              {t.kosType}
            </label>
            <select
              id="match-jenis"
              value={jenisKelamin}
              onChange={(event) => setJenisKelamin(event.target.value)}
              className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none"
            >
              <option value="">{t.notSelected}</option>
              {TYPE_OPTIONS.map((opsi) => (
                <option
                  key={opsi.value}
                  value={
                    opsi.value === 'KOS_PUTRA'
                      ? 'putra'
                      : opsi.value === 'KOS_PUTRI'
                        ? 'putri'
                        : 'campur'
                  }
                >
                  {propertyTypeLabel(opsi.value, locale)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <fieldset className="mt-5 border-t border-border pt-5">
          <legend className="text-sm font-semibold text-foreground">{t.facilitiesLegend}</legend>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2.5">
            {FACILITY_FILTERS.map((item) => (
              <label
                key={item.slug}
                className="flex items-center gap-2.5 text-sm text-muted-foreground"
              >
                <input
                  type="checkbox"
                  value={item.slug}
                  checked={fasilitas.includes(item.slug)}
                  onChange={(event) =>
                    setFasilitas((lama) =>
                      event.target.checked
                        ? [...lama, item.slug]
                        : lama.filter((slug) => slug !== item.slug),
                    )
                  }
                  className="h-4 w-4 rounded border-input accent-[var(--primary)]"
                />
                {facilityLabels[item.slug] ?? item.label}
              </label>
            ))}
          </div>
          <p className="mt-2.5 text-[11px] leading-relaxed text-muted-foreground">
            {t.facilitiesNote}
          </p>
        </fieldset>

        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-border pt-5">
          <button
            type="submit"
            disabled={keadaan.tahap === 'memuat'}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong disabled:opacity-70"
          >
            {keadaan.tahap === 'memuat' ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Search className="h-4 w-4" aria-hidden="true" />
            )}
            {keadaan.tahap === 'memuat' ? t.calculating : t.findMatch}
          </button>

          {adaPreferensi && (
            <button
              type="button"
              onClick={() => {
                setAnggaran('')
                setKota('')
                setTitik(null)
                setPesanLokasi(null)
                setFasilitas([])
                setKamarMandi('')
                setKapasitas('')
                setJenisKelamin('')
                setKeadaan({ tahap: 'diam' })
              }}
              className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {t.clear}
            </button>
          )}
        </div>
      </form>

      <div className="mt-8">
        {keadaan.tahap === 'diam' && (
          <EmptyRow>
            {t.idleEmpty}
          </EmptyRow>
        )}

        {keadaan.tahap === 'memuat' && (
          <div className="grid gap-4" aria-live="polite">
            <div className="h-56 animate-pulse rounded-2xl bg-muted" />
            <div className="h-56 animate-pulse rounded-2xl bg-muted" />
          </div>
        )}

        {keadaan.tahap === 'gagal' && (
          <EmptyRow>
            {t.failEmpty}
          </EmptyRow>
        )}

        {keadaan.tahap === 'siap' && (
          <div className="grid gap-5">
            <Panel
              title={t.howCalculatedTitle}
              description={t.howCalculatedDesc}
            >
              <div className="grid gap-3 px-1 py-1">
                <p className="flex gap-2.5 text-xs leading-relaxed text-muted-foreground">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {keadaan.hasil.meta.rumus}
                </p>

                <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs">
                  {Object.entries(keadaan.hasil.meta.bobot).map(([id, bobot]) => {
                    const dipakai = keadaan.hasil.meta.faktorTidakDiminta.every(
                      (faktor) => faktor.id !== id,
                    )

                    return (
                      <li
                        key={id}
                        className={cn(
                          'inline-flex items-center gap-1.5',
                          dipakai ? 'text-foreground' : 'text-muted-foreground line-through',
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            'size-2 rounded-full',
                            dipakai ? 'bg-primary' : 'bg-muted-foreground/30',
                          )}
                        />
                        {id} {bobot}
                      </li>
                    )
                  })}
                </ul>

                {keadaan.hasil.meta.faktorTidakDiminta.length > 0 && (
                  <ul className="grid gap-1.5 rounded-xl bg-muted px-3.5 py-3">
                    {keadaan.hasil.meta.faktorTidakDiminta.map((faktor) => (
                      <li key={faktor.id} className="text-[11px] leading-relaxed text-muted-foreground">
                        <span className="font-medium text-foreground">{faktor.label}:</span>{' '}
                        {faktor.sebab}
                      </li>
                    ))}
                  </ul>
                )}

                {keadaan.hasil.meta.batasAnggaran && (
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    {keadaan.hasil.meta.batasAnggaran}
                  </p>
                )}

                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  {t.scoreNote}
                </p>
              </div>
            </Panel>

            <p className="text-sm text-muted-foreground">
              {keadaan.hasil.items.length === 0
                ? t.noResults
                : fill(t.resultsSummary, {
                    total: keadaan.hasil.meta.total,
                    shown: keadaan.hasil.meta.ditampilkan,
                  })}
            </p>

            {keadaan.hasil.items.length === 0 ? (
              <EmptyRow>
                {t.emptyResults}
              </EmptyRow>
            ) : (
              <div className="grid gap-4">
                {keadaan.hasil.items.map((hasil, index) => (
                  <KartuKecocokan key={hasil.id} hasil={hasil} peringkat={index + 1} locale={locale} />
                ))}
              </div>
            )}

            <p className="text-xs leading-relaxed text-muted-foreground">
              {t.compareBefore}
              <Link href="/bandingkan" className="font-medium text-primary hover:underline">
                {t.compareLink}
              </Link>{t.compareAfter}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
