import type { LucideIcon } from 'lucide-react'
import { BadgeCheck, Calculator, MapPin, LockKeyhole, ShieldCheck, Wallet } from 'lucide-react'

import { LOCATIONS } from './constants'
import { landingDict } from './i18n-landing'

/**
 * Teks landing untuk keperluan yang masih membaca berkas ini (mis. tautan
 * penutup yang sudah memakai kamus inti) diambil dari kamus landing
 * (`lib/i18n-landing.ts`) supaya salinan Indonesianya hanya ada di satu
 * tempat; bahasa Inggrisnya hidup di kamus yang sama.
 */
const landingId = landingDict.id

/**
 * Teks khusus landing page.
 *
 * Halaman lain memakai `lib/constants.ts`; berkas ini hanya berisi copy yang
 * tidak dipakai di tempat lain, supaya halaman /kos dan /masuk tidak ikut
 * berubah ketika teks landing diperbarui.
 */

export interface LandingNavLink {
  label: string
  href: string
}

export const LANDING_NAV: LandingNavLink[] = [
  { label: 'Produk', href: '/#produk' },
  { label: 'Cara Kerja', href: '/#cara-kerja' },
  { label: 'Lokasi', href: '/#lokasi' },
  { label: 'Testimoni', href: '/#testimoni' },
  { label: 'Tanya Jawab', href: '/#tanya-jawab' },
]

/**
 * Ajakan utama landing.
 *
 * Mengarah langsung ke /kos: pencarian publik terbuka tanpa akun, dan
 * memaksa masuk lebih dulu hanya menambah satu langkah sebelum pengunjung
 * melihat kos pertamanya.
 */
export const LANDING_CTA = { label: 'Cari Kos', href: '/kos' }

export interface LandingFooterColumn {
  title: string
  links: LandingNavLink[]
}

export const LANDING_FOOTER_COLUMNS: LandingFooterColumn[] = [
  {
    title: 'Pencari Kos',
    links: [
      { label: 'Cari Kos', href: '/masuk' },
      { label: 'KosMatch', href: '/#kosmatch' },
      { label: 'Simulasi Biaya', href: '/#truecost' },
      { label: 'Cara Kerja', href: '/#cara-kerja' },
    ],
  },
  {
    title: 'Pemilik Kos',
    links: [
      { label: 'Daftar Sebagai Pemilik', href: '/masuk' },
      { label: 'Manfaat', href: '/#manfaat' },
      { label: 'Masuk Dashboard', href: '/masuk' },
    ],
  },
  {
    title: 'Lainnya',
    links: [
      { label: 'Tanya Jawab', href: '/#tanya-jawab' },
      { label: 'Masuk', href: '/masuk' },
    ],
  },
]

export type HeroSceneId = 'pagi' | 'malam'

export interface HeroScene {
  label: string
  caption: string
  image: string
  imageAlt: string
}

export const HERO = {
  badge: 'Transparansi biaya, kecocokan kebutuhan',
  scenes: {
    pagi: {
      label: 'Pagi',
      caption: 'Bangunan yang Anda lihat',
      image: '/images/hero-kos-pagi.jpg',
      imageAlt: 'Rumah kos berlantai satu dengan panel surya di atap, dilihat dari halaman depan pada pagi hari',
    },
    malam: {
      label: 'Malam',
      caption: 'Saat penghuninya pulang',
      image: '/images/hero-kos-malam.jpg',
      imageAlt: 'Rumah kos yang sama pada malam hari, jendelanya menyala hangat di tengah kabut',
    },
  } satisfies Record<HeroSceneId, HeroScene>,
}

/**
 * Pilihan kota pada formulir hero: labelnya nama kawasan yang dikenal
 * pengunjung, nilainya nama kota pada data kos. Keduanya berbeda untuk
 * Yogyakarta — kos di kawasan itu tercatat di kota Sleman — dan memakai
 * label sebagai nilai pencarian akan membuka halaman kosong.
 */
export const HERO_CITIES = LOCATIONS.map((location) => ({
  label: location.city,
  city:
    new URLSearchParams(location.href.split('?')[1] ?? '').get('city') ?? location.city,
}))

export interface AreaLink {
  name: string
  href: string
  icon: LucideIcon
}

/**
 * Kawasan yang tampil di marquee bawah hero.
 *
 * Ikonnya sengaja seragam: ikon variatif biasanya dipakai untuk logo mitra,
 * sedangkan di sini yang ditampilkan nama tempat. Ikon Wi-Fi atau kunci di
 * sebelah nama kota akan terbaca sebagai klaim fasilitas yang tidak pernah
 * kita maksud.
 *
 * Semuanya menuju pencarian kos di kota itu: halaman pencariannya terbuka
 * tanpa akun, jadi marquee ini langsung berguna, bukan sekadar hiasan yang
 * berujung di formulir masuk.
 */
export const AREA_LINKS: AreaLink[] = [
  { name: 'Jakarta Selatan', href: '/kos?city=Jakarta%20Selatan', icon: MapPin },
  { name: 'Bandung', href: '/kos?city=Bandung', icon: MapPin },
  { name: 'Sleman', href: '/kos?city=Sleman', icon: MapPin },
  { name: 'Surabaya', href: '/kos?city=Surabaya', icon: MapPin },
  { name: 'Malang', href: '/kos?city=Malang', icon: MapPin },
  { name: 'Depok', href: '/kos?city=Depok', icon: MapPin },
]

interface LocationDetail {
  image: string
  color: string
}

/**
 * Warna latar kartu hanya memakai hijau dan putih, dari hijau pinus sampai
 * hijau daun, berselang-seling dengan kartu putih. Tidak ada permukaan hitam;
 * teks pada kartu hijau memakai putih, sedangkan kartu putih memakai hijau
 * tua agar kontrasnya tetap aman.
 */
const LOCATION_DETAILS: Record<string, LocationDetail> = {
  'Jakarta Selatan': { image: '/images/kos-4.jpg', color: '#0f5132' },
  Bandung: { image: '/images/kos-3.jpg', color: '#ffffff' },
  Yogyakarta: { image: '/images/kos-6.jpg', color: '#176c2d' },
  Surabaya: { image: '/images/kos-1.jpg', color: '#ffffff' },
  Malang: { image: '/images/kos-2.jpg', color: '#0f5132' },
  Depok: { image: '/images/kos-5.jpg', color: '#ffffff' },
}

export type LocationShowcase = (typeof LOCATIONS)[number] &
  LocationDetail & { description: string; imageAlt: string; wide: boolean; tone: 'green' | 'white' }

/**
 * Kartu lokasi memakai pola 7/5/5/7/7/5 kolom di layar lebar. Dua baris
 * pertama berselang-seling lebar-sempit, lalu baris terakhir dibuka lagi
 * dengan kartu lebar supaya ritmenya tidak monoton dan setiap baris tetap
 * terisi penuh. Warna kartu bergantian hijau dan putih.
 */
export const LOCATION_SHOWCASE: LocationShowcase[] = LOCATIONS.map((location, index) => ({
  ...location,
  ...LOCATION_DETAILS[location.city],
  area: landingId.locations[index].area,
  description: landingId.locations[index].description,
  imageAlt: landingId.locations[index].imageAlt,
  wide: index === 0 || index === 3 || index === 4,
  tone: index % 2 === 0 ? 'green' : 'white',
}))

/** Kalimat manifesto yang menyala mengikuti scroll. `accent` menandai bagian penekanan. */
export interface ManifestoToken {
  word: string
  accent: boolean
  pill?: string
}

export const MANIFESTO: ManifestoToken[] = landingId.manifesto.tokens

export interface LandingStat {
  value: string
  label: string
  detail: string
}

export const LANDING_STATS: LandingStat[] = landingId.landingStats

export interface CostRow {
  label: string
  amount: number
  note: string
  confirmed: boolean
}

/**
 * Rincian biaya contoh untuk panel TrueCost di landing.
 *
 * Angka ini ilustrasi tampilan, bukan properti sungguhan, sama seperti data
 * demo di halaman /kos. Label keterangannya sengaja ditulis seperti di produk.
 */
export const COST_DEMO = landingId.costDemo

export interface MatchFactor {
  label: string
  weight: number
  score: number
}

export const MATCH_DEMO: MatchFactor[] = landingId.matchDemo

export interface RouteStop {
  label: string
  distance: string
  time: string
}

export const ROUTE_DEMO: RouteStop[] = landingId.routeDemo

export type SolutionTheme = 'forest' | 'green' | 'moss'

export interface SolutionStage {
  index: string
  id: string
  label: string
  title: string
  text: string
  bullets: string[]
  theme: SolutionTheme
}

const SOLUTION_STAGE_STRUCTURE: { index: string; id: string; theme: SolutionTheme }[] = [
  { index: '01', id: 'kosmatch', theme: 'forest' },
  { index: '02', id: 'truecost', theme: 'green' },
  { index: '03', id: 'campusroute', theme: 'moss' },
]

export const SOLUTION_STAGES: SolutionStage[] = SOLUTION_STAGE_STRUCTURE.map((structure, index) => ({
  ...structure,
  ...landingId.solutionStages[index],
}))

export interface PlatformCapability {
  icon: LucideIcon
  title: string
  text: string
}

/** Tiga hal yang membuat panel Simulasi Biaya bisa dipercaya apa adanya. */
const PLATFORM_CAPABILITY_ICONS: LucideIcon[] = [BadgeCheck, Calculator, LockKeyhole]

export const PLATFORM_CAPABILITIES: PlatformCapability[] = landingId.platformCapabilities.map((capability, index) => ({
  icon: PLATFORM_CAPABILITY_ICONS[index],
  ...capability,
}))

export interface PreviewResult {
  name: string
  area: string
  price: number
  match: number
  confidence: 'Biaya lengkap' | 'Biaya sebagian' | 'Perlu konfirmasi'
  available: string
  facilities: string[]
}

/** Contoh layar pencarian untuk pratinjau platform, angka ilustrasi tampilan. */
export const SEARCH_PREVIEW = {
  keywords: landingId.searchPreview.keywords,
  city: landingId.searchPreview.city,
  total: landingId.searchPreview.total,
  results: landingId.searchPreview.results.map((result) => ({
    name: result.name,
    area: result.area,
    price: result.price,
    match: result.match,
    confidence: result.confidenceLabel as PreviewResult['confidence'],
    available: result.available,
    facilities: result.facilities,
  })),
}

export interface SolutionUnderneath {
  icon: LucideIcon
  title: string
  text: string
}

/** Hal-hal yang berlaku di semua alat, bukan di salah satu saja. */
const SOLUTION_UNDERNEATH_ICONS: LucideIcon[] = [BadgeCheck, ShieldCheck, Wallet]

export const SOLUTION_UNDERNEATH: SolutionUnderneath[] = landingId.underneath.map((item, index) => ({
  icon: SOLUTION_UNDERNEATH_ICONS[index],
  ...item,
}))

export const BENEFITS = landingId.benefits

export const LANDING_STEPS = landingId.steps

export const LANDING_TRUST = landingId.trustPoints

export const LANDING_FAQS = landingId.faqs

export interface Testimonial {
  quote: string
  author: string
  role: string
  company: string
}

/**
 * Kutipan yang tampil di bagian testimoni.
 *
 * Semuanya contoh dari data demo platform, bukan ulasan pengguna sungguhan:
 * platform ini belum punya cukup penghuni untuk dikutip, dan mengarang
 * testimoni atas nama orang nyata bukan sesuatu yang boleh dilakukan meski
 * tampilannya jadi lebih meyakinkan. Nama serta pekerjaannya pun fiktif, dan
 * keterangan itu ikut tampil di bagian ini supaya pembaca tahu apa yang
 * sedang dibacanya.
 */
export const TESTIMONIALS: Testimonial[] = landingId.testimonials
