/**
 * Sistem dwi-bahasa (Indonesia–Inggris) untuk HuniKos.
 *
 * Kenapa cookie, bukan segmen URL `/en`:
 * seluruh rute aplikasi (`/kos`, `/dashboard`, `/masuk`, …) sudah terdaftar
 * dan saling menaut tanpa awalan bahasa. Memasang awalan URL berarti menulis
 * ulang setiap tautan dan setiap redirect gerbang sesi. Cookie `hunikos_locale`
 * dibaca server di layout akar (`lib/i18n-server.ts`) dan ditulis toggle di
 * klien (`components/language/language-provider.tsx`), sehingga komponen
 * server dan klien membaca bahasa yang sama tanpa mengubah alamat halaman.
 *
 * Bahasa bawaan adalah Indonesia, bahasa aplikasi selama ini. Kunci yang belum
 * diterjemahkan untuk EN sengaja tidak ada di sini: tipe `Dictionary` diturunkan
 * dari kamus Indonesia, jadi kunci yang hilang dari kamus Inggris gagal di
 * type-check, bukan diam-diam tampil campur bahasa.
 *
 * Cakupan tahap fondasi: chrome (navbar, header dan footer landing, footer
 * situs), hero landing, dan perjalanan pencarian kos (`/kos` beserta filter
 * dan kartunya). Halaman panel, auth, detail kos, dan seksi landing lain
 * menyusul memakai kamus yang sama — pusatnya sudah di satu berkas supaya
 * rollout tinggal menambah kunci, bukan membangun sistem baru.
 */

export type Locale = 'id' | 'en'

export const DEFAULT_LOCALE: Locale = 'id'

export const LOCALES: Locale[] = ['id', 'en']

/** Nama cookie locale. Dibaca server dan ditulis toggle; satu nama di satu tempat. */
export const LOCALE_COOKIE = 'hunikos_locale'

export const isLocale = (value: string | null | undefined): value is Locale =>
  value === 'id' || value === 'en'

/** Locale untuk Intl: en-US untuk teks Inggris, id-ID untuk Indonesia. */
export const intlLocale = (locale: Locale): string => (locale === 'en' ? 'en-US' : 'id-ID')

const id = {
  nav: {
    main: 'Navigasi utama',
    home: 'Beranda',
    searchKos: 'Cari Kos',
    areas: 'Kawasan',
    tools: 'Alat',
    dashboard: 'Dashboard',
    adminPanel: 'Panel admin',
    openMenu: 'Buka menu',
    closeMenu: 'Tutup menu',
    homeAria: 'HuniKos, beranda',
  },
  account: {
    signIn: 'Masuk',
    signOut: 'Keluar',
    signOutAria: 'Keluar dari akun',
  },
  language: {
    label: 'Bahasa',
    switchToEnglish: 'Switch to English',
    switchToIndonesian: 'Ganti ke Bahasa Indonesia',
  },
  landing: {
    cta: 'Cari Kos',
    nav: [
      { label: 'Produk', href: '/#produk' },
      { label: 'Cara Kerja', href: '/#cara-kerja' },
      { label: 'Lokasi', href: '/#lokasi' },
      { label: 'Testimoni', href: '/#testimoni' },
      { label: 'Tanya Jawab', href: '/#tanya-jawab' },
    ],
    footerDescription:
      'Platform pencarian dan pengelolaan kos yang mengutamakan transparansi biaya, ' +
      'kecocokan kebutuhan, dan kepercayaan antara penghuni dengan pemilik kos.',
    footerCopyright: '© 2026 HuniKos. Seluruh hak cipta dilindungi.',
    footerDemoNote: 'Properti dan akun demo berisi data fiktif untuk demonstrasi.',
    footerColumns: [
      {
        title: 'Pencari Kos',
        links: [
          { label: 'Cari Kos', href: '/kos' },
          { label: 'KosMatch', href: '/kosmatch' },
          { label: 'Simulasi Biaya', href: '/simulasi-biaya' },
          { label: 'Cara Kerja', href: '/#cara-kerja' },
        ],
      },
      {
        title: 'Pemilik Kos',
        links: [
          { label: 'Daftar Sebagai Pemilik', href: '/daftar' },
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
    ],
  },
  hero: {
    badge: 'Transparansi biaya, kecocokan kebutuhan',
    titleTop: 'Biaya terang.',
    titleBottom: 'Kosnya tenang.',
    closingLine: 'Semua biaya, sejak awal.',
    sceneGroup: 'Suasana kamar',
    scenes: {
      pagi: {
        label: 'Pagi',
        caption: 'Bangunan yang Anda lihat',
        imageAlt:
          'Rumah kos berlantai satu dengan panel surya di atap, dilihat dari halaman depan pada pagi hari',
      },
      malam: {
        label: 'Malam',
        caption: 'Saat penghuninya pulang',
        imageAlt: 'Rumah kos yang sama pada malam hari, jendelanya menyala hangat di tengah kabut',
      },
    },
    keywordLabel: 'Kata kunci',
    keywordPlaceholder: 'Nama kos, kampus, atau wilayah...',
    cityLabel: 'Kota',
    allCities: 'Semua kota',
    searchButton: 'Cari Kos',
  },
  footer: {
    description:
      'Platform pencarian dan pengelolaan kos yang mengutamakan transparansi biaya, ' +
      'kecocokan kebutuhan, dan kepercayaan antara penghuni dengan pemilik kos.',
    homeAria: 'HuniKos',
    demoNote:
      'HuniKos adalah proyek pengembangan platform kos. Seluruh properti dan akun demo ' +
      'berisi data fiktif untuk keperluan demonstrasi. Pembayaran pada mode demo diproses ' +
      'melalui sandbox penyedia pembayaran dan tidak melibatkan uang sungguhan.',
    columns: [
      {
        title: 'Jelajahi',
        links: [
          { href: '/beranda', label: 'Beranda' },
          { href: '/kos', label: 'Cari Kos' },
          { href: '/kawasan', label: 'Kawasan' },
          { href: '/alat', label: 'Alat' },
        ],
      },
      {
        title: 'Alat',
        links: [
          { href: '/simulasi-biaya', label: 'Simulasi biaya' },
          { href: '/bandingkan', label: 'Bandingkan kos' },
          { href: '/beranda#rute', label: 'Rute dan sekitar' },
          { href: '/kondisi-kamar', label: 'Kondisi kamar' },
        ],
      },
      {
        title: 'Akun',
        links: [
          { href: '/saya', label: 'Semua milik saya' },
          { href: '/dashboard', label: 'Dashboard' },
          { href: '/profil', label: 'Profil' },
          { href: '/daftar', label: 'Buat akun' },
        ],
      },
    ],
  },
  kosSearch: {
    eyebrow: 'Pencarian',
    title: 'Cari kos',
    description:
      'Saring menurut kota, kecamatan, rentang harga, tipe kamar, dan fasilitas. ' +
      'Pilihan Anda ditulis kembali ke alamat halaman, jadi hasil yang sama bisa ' +
      'dibagikan atau dibuka lagi nanti.',
    loadErrorTitle: 'Daftar kos belum dapat dimuat.',
    loadErrorText:
      'Server API tidak merespons saat halaman ini dirender. Periksa koneksi ke ' +
      'layanan API lalu muat ulang halaman ini.',
    emptyTitle: 'Tidak ada kos yang cocok dengan filter Anda.',
    emptyText:
      'Coba longgarkan rentang harga, hapus beberapa fasilitas, atau ubah kata ' +
      'kunci pencarian.',
    showing: 'Menampilkan {shown} dari {total} kos terverifikasi.',
    map: {
      title: 'Peta kos',
      plotted: '{count} kos bertitik di peta.',
      noCoordinates: 'Koordinat belum tersedia untuk hasil di halaman ini.',
      viewDetail: 'Lihat detail kos',
    },
  },
  filters: {
    aria: 'Filter pencarian',
    keyword: 'Kata kunci',
    keywordPlaceholder: 'Nama kos, wilayah, atau alamat',
    city: 'Kota',
    cityPlaceholder: 'Contoh: Bandung',
    district: 'Kecamatan',
    districtPlaceholder: 'Contoh: Coblong',
    type: 'Tipe kos',
    allTypes: 'Semua tipe',
    bathroom: 'Kamar mandi',
    all: 'Semua',
    minPrice: 'Harga minimum',
    maxPrice: 'Harga maksimum',
    facilities: 'Fasilitas',
    sort: 'Urutkan',
    apply: 'Terapkan Filter',
    clearAll: 'Hapus semua filter',
    types: {
      KOS_PUTRA: 'Kos Putra',
      KOS_PUTRI: 'Kos Putri',
      KOS_CAMPUR: 'Kos Campur',
    } as Record<string, string>,
    bathrooms: {
      private: 'Kamar mandi dalam',
      shared: 'Kamar mandi luar',
    } as Record<string, string>,
    sorts: {
      newest: 'Terbaru',
      price_asc: 'Harga terendah',
      price_desc: 'Harga tertinggi',
      distance: 'Jarak terdekat',
    } as Record<string, string>,
    facilityLabels: {
      wifi: 'Wi-Fi',
      ac: 'AC',
      'kamar-mandi-dalam': 'Kamar mandi dalam',
      kasur: 'Kasur',
      lemari: 'Lemari',
      'meja-belajar': 'Meja belajar',
      'parkir-motor': 'Parkir motor',
      'parkir-mobil': 'Parkir mobil',
      dapur: 'Dapur bersama',
      laundry: 'Laundry',
      cctv: 'CCTV',
      'penjaga-kos': 'Penjaga kos',
    } as Record<string, string>,
  },
  property: {
    photoUnavailable: 'Foto belum tersedia',
    bathroomPrivate: 'KM dalam',
    bathroomShared: 'KM luar',
    bathroomBoth: 'KM dalam & luar',
    bathroomUnset: 'KM belum diisi',
    roomsAvailable: '{available} dari {total} kamar tersedia',
    facilitiesUnset: 'Fasilitas belum diisi',
    moreFacilities: '+{count} lagi',
    perMonth: '/bulan',
    staleNotice: 'Ketersediaan perlu dikonfirmasi ulang ke pemilik.',
    fromReference: '{distance} dari {reference}',
    fromOrigin: '{distance} dari titik asal',
    originReference: 'titik asal',
    propertyTypes: {
      KOS_PUTRA: 'Kos Putra',
      KOS_PUTRI: 'Kos Putri',
      KOS_CAMPUR: 'Kos Campur',
    } as Record<string, string>,
    costConfidence: {
      COMPLETE: 'Biaya lengkap',
      PARTIAL: 'Biaya sebagian',
      NEEDS_CONFIRMATION: 'Perlu konfirmasi biaya',
    } as Record<string, string>,
    roomStatus: {
      AVAILABLE: 'Tersedia',
      RESERVED: 'Dipesan',
      OCCUPIED: 'Terisi',
      MAINTENANCE: 'Perawatan',
      INACTIVE: 'Nonaktif',
    } as Record<string, string>,
    noPrice: 'Belum ada harga',
  },
  recommended: {
    badge: 'Kos terverifikasi',
    title: 'Kos terbaru di platform.',
    description:
      'Properti yang sudah lolos verifikasi admin. Status ketersediaan mengikuti konfirmasi ' +
      'terakhir dari pemilik, termasuk kamar yang perlu dikonfirmasi ulang.',
    viewAll: 'Lihat semua kos',
    showing: 'Menampilkan {shown} dari {total} properti terverifikasi.',
    loadErrorTitle: 'Daftar properti belum dapat dimuat.',
    emptyTitle: 'Belum ada properti terverifikasi yang dipublikasikan.',
    loadErrorText:
      'Server API tidak merespons saat halaman ini dirender. Periksa koneksi ke layanan API ' +
      'lalu muat ulang halaman.',
    emptyText: 'Properti akan tampil di sini setelah pemilik melengkapi data dan admin memverifikasinya.',
  },
  kosDetail: {
    breadcrumbSearch: 'Cari Kos',
    verifiedByAdmin: 'Terverifikasi admin',
    aboutTitle: 'Tentang kos ini',
    facilitiesTitle: 'Fasilitas',
    facilitiesEmpty: 'Pemilik belum mencantumkan fasilitas.',
    roomsTitle: 'Kamar ({count})',
    roomColumn: 'Kamar',
    priceColumn: 'Harga',
    bathroomColumn: 'Kamar mandi',
    areaColumn: 'Luas',
    statusColumn: 'Status',
    mandatory: 'Wajib',
    rulesTitle: 'Aturan kos',
    reviewsTitle: 'Ulasan penghuni',
    reviewsCount: '{count} ulasan',
    outOfFive: '{rating} dari 5',
    aspectCleanliness: 'Kebersihan',
    aspectLocation: 'Lokasi',
    aspectFacilities: 'Fasilitas',
    aspectOwnerService: 'Layanan pemilik',
    reviewsLoadError: 'Ulasan belum bisa dimuat saat ini.',
    reviewsEmpty:
      'Belum ada ulasan untuk kos ini. Ulasan ditulis penghuni yang pernah menempati ' +
      'kamarnya, dan tayang setelah ditinjau admin.',
    costTitle: 'Simulasi Biaya',
    rentLabel: 'Sewa bulanan',
    monthlyBreakdownTitle: 'Rincian biaya per bulan',
    monthlyBreakdownAria:
      'Komposisi biaya bulanan: sewa {rent}, biaya tetap {fixed}, biaya variabel {variable}',
    variableNote: 'Perkiraan yang mengikuti pemakaian',
    fixedMonthly: 'Biaya tetap bulanan',
    variableMonthly: 'Biaya variabel (estimasi)',
    estimatedMonthly: 'Estimasi per bulan',
    minimumMonthly: 'Total minimum per bulan',
    minimumNote:
      'Minimum = sewa + biaya tetap. Estimasi menambahkan biaya variabel yang belum tentu terpakai sebesar itu.',
    upfrontTitle: 'Biaya awal masuk',
    upfrontBreakdownTitle: 'Rincian biaya awal masuk',
    upfrontBreakdownAria:
      'Komposisi biaya awal: sewa bulan pertama {rent}, deposit {deposit}, biaya sekali bayar lain {other}',
    firstMonthRent: 'Sewa bulan pertama',
    depositLabel: 'Deposit',
    depositNote: 'Kembali saat keluar, bukan biaya hangus',
    otherOneTime: 'Biaya sekali bayar lain',
    nonRefundableNote: 'Tidak dikembalikan',
    upfrontNote:
      'Sewa bulan pertama {rent} + deposit {deposit}{other}. Deposit bukan biaya ' +
      'bulanan dan dikembalikan sesuai kesepakatan.',
    otherCosts: ' + biaya lain {amount}',
    projectionsTitle: 'Proyeksi total biaya',
    projectionsAria: 'Proyeksi total biaya untuk beberapa lama tinggal',
    months: '{months} bulan',
    unknownsTitle: 'Pertanyaan wajib saat survei',
    unknownsSuffix:
      'Selama komponen di atas belum dipastikan pemiliknya, angka di halaman ini ' +
      'adalah estimasi, bukan tagihan pasti.',
    availabilityTitle: 'Ketersediaan',
    roomsAvailableStatus: '{available} dari {total} kamar berstatus tersedia',
    staleNotice:
      'Informasi ketersediaan ini sudah lama tidak diperbarui, jadi statusnya belum ' +
      'bisa dianggap pasti. Konfirmasi dulu ke pemilik sebelum memesan.',
    communityTitle: 'Konfirmasi komunitas',
    communityLoading: 'Memuat konfirmasi komunitas...',
    communityLoadError: 'Konfirmasi komunitas belum bisa dimuat.',
    communityCounts: '{available} menyatakan masih tersedia, {full} menyatakan sudah penuh bulan ini.',
    communityEmpty: 'Belum ada konfirmasi komunitas bulan ini.',
    communityPrompt: 'Anda melihat langsung keadaan kos ini?',
    communityHint:
      'Pilih keadaan yang Anda lihat sendiri. Satu konfirmasi per akun per bulan, dan bisa diubah bila keadaannya berubah.',
    communityAvailable: 'Masih tersedia',
    communityFull: 'Sudah penuh',
    communitySignIn: 'Masuk untuk mengonfirmasi',
    communityMine: 'Konfirmasi Anda: {status} ({date}).',
    communitySaved: 'Terima kasih, konfirmasi Anda tersimpan.',
    communityError: 'Konfirmasi gagal dikirim. Coba lagi.',
    communityHidden:
      'Konfirmasi Anda disembunyikan admin, jadi tidak dihitung untuk pengunjung lain.',
    ownerTitle: 'Pemilik',
    ownerVerified: 'Identitas terverifikasi',
    ownerVerificationPending: 'Verifikasi identitas dalam proses',
    ownerContactNote:
      'Kontak pemilik ditampilkan setelah Anda masuk dan mengajukan permintaan sewa, ' +
      'agar data pribadi tidak tersebar bebas.',
    similarTitle: 'Kos lain yang mirip',
    similarDescription:
      'Dipilih dari kecamatan, kota, atau provinsi yang sama, lalu diurutkan menurut ' +
      'jenis kos, penghuni yang diterima, dan harga yang tidak jauh berbeda. Alasan ' +
      'tiap kos ditulis di kartunya.',
    viewAllIn: 'Lihat semua di {city}',
    metadataDescription: 'Detail kos {name} di {district}, {city}.',
  },
  booking: {
    title: 'Ajukan sewa atau survei',
    signInPrompt: 'Masuk dulu untuk memilih kamar, mengajukan sewa, atau menjadwalkan kunjungan.',
    signInContinue: 'Masuk untuk melanjutkan',
    rentTab: 'Ajukan sewa',
    surveyTab: 'Jadwalkan survei',
    roomLabel: 'Kamar',
    optional: '(opsional)',
    undecidedRoom: 'Belum menentukan kamar',
    roomOption: 'Kamar {number}, {price} per bulan',
    moveInDate: 'Tanggal masuk',
    surveyDate: 'Tanggal survei',
    surveyTimeNote: 'Survei dijadwalkan pukul 10.00. Ubah waktunya dengan pemilik lewat catatan.',
    leaseDuration: 'Durasi sewa',
    months: '{months} bulan',
    noteLabel: 'Catatan untuk pemilik',
    notePlaceholderRent: 'Mis. butuh kamar lantai bawah, rencana masuk awal bulan',
    notePlaceholderSurvey: 'Mis. ingin melihat kamar dan area parkir',
    estimatePrefix: 'Perkiraan sewa {months} bulan:',
    estimateSuffix:
      '. Deposit dan biaya lain ditambahkan pemilik saat pengajuan ditinjau, jadi angka ' +
      'ini belum termasuk keduanya.',
    chooseRoomError: 'Pilih kamar yang ingin diajukan',
    sentRentSuccess: 'Pengajuan terkirim. Membuka daftar booking...',
    sentSurveySuccess: 'Jadwal survei tersimpan. Membuka daftar kunjungan...',
    saveErrorFallback: 'Permintaan tidak tersimpan',
    noAvailableRooms:
      'Belum ada kamar yang berstatus tersedia di kos ini. Coba jadwalkan survei dulu, ' +
      'atau hubungi pemilik lewat catatan.',
  },
  contactOwner: {
    signInToAsk: 'Masuk untuk bertanya',
    askOwner: 'Tanya pemilik',
    askHint:
      'Pertanyaan tentang kamar, biaya tambahan, atau jadwal survei dijawab di halaman pesan.',
    questionFor: 'Pertanyaan untuk {name}',
    placeholder: 'Mis. kamar masih kosong untuk bulan depan?',
    send: 'Kirim pertanyaan',
    cancel: 'Batal',
    sendErrorFallback: 'Pertanyaan tidak terkirim',
  },
  compare: {
    removeFromCompare: 'Hapus dari perbandingan',
    fullList: 'Perbandingan penuh, maksimal {max} kos',
    addToCompare: 'Tambahkan ke perbandingan',
    inListButton: 'Masuk daftar perbandingan',
    compareButton: 'Bandingkan kos ini',
    inListNote: 'Kos ini ada di daftar perbandingan Anda.',
    openCompare: 'Buka perbandingan',
    fullNote:
      'Daftar perbandingan sudah berisi {max} kos. Lepas salah satu dulu untuk ' +
      'menambahkan yang ini.',
  },
  format: {
    neverConfirmed: 'Belum pernah dikonfirmasi pemilik',
    confirmedToday: 'Dikonfirmasi hari ini',
    confirmedYesterday: 'Dikonfirmasi kemarin',
    confirmedDaysAgo: 'Dikonfirmasi {days} hari lalu',
  },
}

/** Bentuk kamus; kamus Inggris wajib melengkapi setiap kunci di sini. */
export type Dictionary = typeof id

const en: Dictionary = {
  nav: {
    main: 'Main navigation',
    home: 'Home',
    searchKos: 'Search Kos',
    areas: 'Areas',
    tools: 'Tools',
    dashboard: 'Dashboard',
    adminPanel: 'Admin panel',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    homeAria: 'HuniKos, home',
  },
  account: {
    signIn: 'Sign in',
    signOut: 'Sign out',
    signOutAria: 'Sign out of account',
  },
  language: {
    label: 'Language',
    switchToEnglish: 'Switch to English',
    switchToIndonesian: 'Ganti ke Bahasa Indonesia',
  },
  landing: {
    cta: 'Search Kos',
    nav: [
      { label: 'Product', href: '/#produk' },
      { label: 'How It Works', href: '/#cara-kerja' },
      { label: 'Locations', href: '/#lokasi' },
      { label: 'Testimonials', href: '/#testimoni' },
      { label: 'FAQ', href: '/#tanya-jawab' },
    ],
    footerDescription:
      'A kos search and management platform that puts cost transparency, fit, ' +
      'and trust between tenants and owners first.',
    footerCopyright: '© 2026 HuniKos. All rights reserved.',
    footerDemoNote: 'Demo properties and accounts contain fictional data for demonstration.',
    footerColumns: [
      {
        title: 'For Tenants',
        links: [
          { label: 'Search Kos', href: '/kos' },
          { label: 'KosMatch', href: '/kosmatch' },
          { label: 'Cost Simulator', href: '/simulasi-biaya' },
          { label: 'How It Works', href: '/#cara-kerja' },
        ],
      },
      {
        title: 'For Owners',
        links: [
          { label: 'Register as an Owner', href: '/daftar' },
          { label: 'Benefits', href: '/#manfaat' },
          { label: 'Open Dashboard', href: '/masuk' },
        ],
      },
      {
        title: 'More',
        links: [
          { label: 'FAQ', href: '/#tanya-jawab' },
          { label: 'Sign in', href: '/masuk' },
        ],
      },
    ],
  },
  hero: {
    badge: 'Cost transparency, needs-based matching',
    titleTop: 'Costs in the open.',
    titleBottom: 'A calmer kos.',
    closingLine: 'Every cost, upfront.',
    sceneGroup: 'Room atmosphere',
    scenes: {
      pagi: {
        label: 'Morning',
        caption: 'The building you see',
        imageAlt:
          'A one-storey kos house with rooftop solar panels, seen from the front yard in the morning',
      },
      malam: {
        label: 'Evening',
        caption: 'When its tenants come home',
        imageAlt: 'The same kos house at night, windows glowing warmly through the fog',
      },
    },
    keywordLabel: 'Keyword',
    keywordPlaceholder: 'Kos name, campus, or area...',
    cityLabel: 'City',
    allCities: 'All cities',
    searchButton: 'Search Kos',
  },
  footer: {
    description:
      'A kos search and management platform that puts cost transparency, fit, ' +
      'and trust between tenants and owners first.',
    homeAria: 'HuniKos',
    demoNote:
      'HuniKos is a kos platform in development. All properties and demo accounts ' +
      'contain fictional data for demonstration. In demo mode, payments are ' +
      'processed through the payment provider sandbox and involve no real money.',
    columns: [
      {
        title: 'Explore',
        links: [
          { href: '/beranda', label: 'Home' },
          { href: '/kos', label: 'Search Kos' },
          { href: '/kawasan', label: 'Areas' },
          { href: '/alat', label: 'Tools' },
        ],
      },
      {
        title: 'Tools',
        links: [
          { href: '/simulasi-biaya', label: 'Cost simulator' },
          { href: '/bandingkan', label: 'Compare kos' },
          { href: '/beranda#rute', label: 'Routes & surroundings' },
          { href: '/kondisi-kamar', label: 'Room condition notes' },
        ],
      },
      {
        title: 'Account',
        links: [
          { href: '/saya', label: 'Everything of mine' },
          { href: '/dashboard', label: 'Dashboard' },
          { href: '/profil', label: 'Profile' },
          { href: '/daftar', label: 'Create account' },
        ],
      },
    ],
  },
  kosSearch: {
    eyebrow: 'Search',
    title: 'Find your kos',
    description:
      'Filter by city, district, price range, room type, and facilities. Your choices ' +
      'are written back to the page address, so the same results can be shared or ' +
      'reopened later.',
    loadErrorTitle: 'Listings could not be loaded yet.',
    loadErrorText:
      'The API server did not respond while this page was being rendered. Check your ' +
      'connection to the API service, then reload this page.',
    emptyTitle: 'No kos matches your filters.',
    emptyText:
      'Try widening the price range, removing some facilities, or changing your search keyword.',
    showing: 'Showing {shown} of {total} verified kos.',
    map: {
      title: 'Kos map',
      plotted: '{count} kos plotted on the map.',
      noCoordinates: 'Coordinates are not available for the results on this page.',
      viewDetail: 'View kos details',
    },
  },
  filters: {
    aria: 'Search filters',
    keyword: 'Keyword',
    keywordPlaceholder: 'Kos name, area, or address',
    city: 'City',
    cityPlaceholder: 'Example: Bandung',
    district: 'District',
    districtPlaceholder: 'Example: Coblong',
    type: 'Kos type',
    allTypes: 'All types',
    bathroom: 'Bathroom',
    all: 'All',
    minPrice: 'Minimum price',
    maxPrice: 'Maximum price',
    facilities: 'Facilities',
    sort: 'Sort by',
    apply: 'Apply Filters',
    clearAll: 'Clear all filters',
    types: {
      KOS_PUTRA: 'Male-only kos (Kos Putra)',
      KOS_PUTRI: 'Female-only kos (Kos Putri)',
      KOS_CAMPUR: 'Mixed kos (Kos Campur)',
    },
    bathrooms: {
      private: 'En-suite bathroom',
      shared: 'Shared bathroom',
    },
    sorts: {
      newest: 'Newest',
      price_asc: 'Price: low to high',
      price_desc: 'Price: high to low',
      distance: 'Nearest first',
    },
    facilityLabels: {
      wifi: 'Wi-Fi',
      ac: 'AC',
      'kamar-mandi-dalam': 'En-suite bathroom',
      kasur: 'Mattress',
      lemari: 'Wardrobe',
      'meja-belajar': 'Study desk',
      'parkir-motor': 'Motorcycle parking',
      'parkir-mobil': 'Car parking',
      dapur: 'Shared kitchen',
      laundry: 'Laundry',
      cctv: 'CCTV',
      'penjaga-kos': 'Kos caretaker',
    },
  },
  property: {
    photoUnavailable: 'No photo yet',
    bathroomPrivate: 'En-suite',
    bathroomShared: 'Shared bath',
    bathroomBoth: 'En-suite & shared',
    bathroomUnset: 'Bathroom not set',
    roomsAvailable: '{available} of {total} rooms available',
    facilitiesUnset: 'Facilities not listed',
    moreFacilities: '+{count} more',
    perMonth: '/month',
    staleNotice: 'Availability should be re-confirmed with the owner.',
    fromReference: '{distance} from {reference}',
    fromOrigin: '{distance} from origin',
    originReference: 'origin',
    propertyTypes: {
      KOS_PUTRA: 'Male-only kos (Kos Putra)',
      KOS_PUTRI: 'Female-only kos (Kos Putri)',
      KOS_CAMPUR: 'Mixed kos (Kos Campur)',
    },
    costConfidence: {
      COMPLETE: 'Full costs',
      PARTIAL: 'Partial costs',
      NEEDS_CONFIRMATION: 'Costs need confirmation',
    },
    roomStatus: {
      AVAILABLE: 'Available',
      RESERVED: 'Reserved',
      OCCUPIED: 'Occupied',
      MAINTENANCE: 'Maintenance',
      INACTIVE: 'Inactive',
    },
    noPrice: 'No price yet',
  },
  recommended: {
    badge: 'Verified kos',
    title: 'Latest kos on the platform.',
    description:
      'Properties that have passed admin verification. Availability status follows the ' +
      'owner’s latest confirmation, including rooms that need re-confirmation.',
    viewAll: 'View all kos',
    showing: 'Showing {shown} of {total} verified properties.',
    loadErrorTitle: 'Property list could not be loaded yet.',
    emptyTitle: 'No verified properties are published yet.',
    loadErrorText:
      'The API server did not respond while this page was being rendered. Check your ' +
      'connection to the API service, then reload the page.',
    emptyText: 'Properties will appear here once owners complete their data and admins verify them.',
  },
  kosDetail: {
    breadcrumbSearch: 'Search Kos',
    verifiedByAdmin: 'Verified by admin',
    aboutTitle: 'About this kos',
    facilitiesTitle: 'Facilities',
    facilitiesEmpty: 'The owner has not listed any facilities.',
    roomsTitle: 'Rooms ({count})',
    roomColumn: 'Room',
    priceColumn: 'Price',
    bathroomColumn: 'Bathroom',
    areaColumn: 'Area',
    statusColumn: 'Status',
    mandatory: 'Required',
    rulesTitle: 'Kos rules',
    reviewsTitle: 'Tenant reviews',
    reviewsCount: '{count} reviews',
    outOfFive: '{rating} out of 5',
    aspectCleanliness: 'Cleanliness',
    aspectLocation: 'Location',
    aspectFacilities: 'Facilities',
    aspectOwnerService: 'Owner service',
    reviewsLoadError: 'Reviews could not be loaded right now.',
    reviewsEmpty:
      'No reviews for this kos yet. Reviews are written by tenants who have lived ' +
      'here and appear after admin moderation.',
    costTitle: 'Cost Simulator',
    rentLabel: 'Monthly rent',
    monthlyBreakdownTitle: 'Monthly cost breakdown',
    monthlyBreakdownAria:
      'Monthly cost composition: rent {rent}, fixed costs {fixed}, variable costs {variable}',
    variableNote: 'An estimate that follows usage',
    fixedMonthly: 'Fixed monthly costs',
    variableMonthly: 'Variable costs (estimate)',
    estimatedMonthly: 'Estimated per month',
    minimumMonthly: 'Minimum total per month',
    minimumNote:
      'Minimum = rent + fixed costs. The estimate adds variable costs that may not reach that amount.',
    upfrontTitle: 'Upfront move-in cost',
    upfrontBreakdownTitle: 'Upfront move-in cost breakdown',
    upfrontBreakdownAria:
      'Upfront cost composition: first month rent {rent}, deposit {deposit}, other one-time costs {other}',
    firstMonthRent: 'First month rent',
    depositLabel: 'Deposit',
    depositNote: 'Returned when you leave, not money spent',
    otherOneTime: 'Other one-time costs',
    nonRefundableNote: 'Not returned',
    upfrontNote:
      'First month rent {rent} + deposit {deposit}{other}. The deposit is not a ' +
      'monthly cost and is returned as agreed.',
    otherCosts: ' + other costs {amount}',
    projectionsTitle: 'Total cost projections',
    projectionsAria: 'Total cost projections for several lengths of stay',
    months: '{months} months',
    unknownsTitle: 'Must-ask questions during your visit',
    unknownsSuffix:
      'While the components above are unconfirmed by the owner, the figures on this ' +
      'page are estimates, not a final bill.',
    availabilityTitle: 'Availability',
    roomsAvailableStatus: '{available} of {total} rooms are available',
    staleNotice:
      'This availability information has not been updated for a long time, so it cannot ' +
      'be treated as certain. Confirm with the owner before booking.',
    communityTitle: 'Community confirmation',
    communityLoading: 'Loading community confirmations...',
    communityLoadError: 'Community confirmations could not be loaded yet.',
    communityCounts: '{available} say still available, {full} say already full this month.',
    communityEmpty: 'No community confirmations yet this month.',
    communityPrompt: 'Did you see this kos in person?',
    communityHint:
      'Pick the state you saw yourself. One confirmation per account per month, and you can change it if the situation changes.',
    communityAvailable: 'Still available',
    communityFull: 'Already full',
    communitySignIn: 'Sign in to confirm',
    communityMine: 'Your confirmation: {status} ({date}).',
    communitySaved: 'Thank you, your confirmation is saved.',
    communityError: 'Confirmation could not be sent. Please try again.',
    communityHidden:
      'Your confirmation was hidden by an admin, so it is not counted for other visitors.',
    ownerTitle: 'Owner',
    ownerVerified: 'Identity verified',
    ownerVerificationPending: 'Identity verification in progress',
    ownerContactNote:
      'Owner contact details are shown after you sign in and submit a rental request, ' +
      'so personal data is not spread publicly.',
    similarTitle: 'Similar kos',
    similarDescription:
      'Chosen from the same district, city, or province, then ranked by kos type, ' +
      'who can stay, and a similar price. The reason for each suggestion is written ' +
      'on its card.',
    viewAllIn: 'View all in {city}',
    metadataDescription: '{name} kos details in {district}, {city}.',
  },
  booking: {
    title: 'Apply to rent or schedule a visit',
    signInPrompt: 'Sign in first to choose a room, apply to rent, or schedule a visit.',
    signInContinue: 'Sign in to continue',
    rentTab: 'Apply to rent',
    surveyTab: 'Schedule a visit',
    roomLabel: 'Room',
    optional: '(optional)',
    undecidedRoom: 'Not sure yet',
    roomOption: 'Room {number}, {price} per month',
    moveInDate: 'Move-in date',
    surveyDate: 'Visit date',
    surveyTimeNote: 'Visits are scheduled at 10:00. Arrange a different time with the owner in the notes.',
    leaseDuration: 'Lease duration',
    months: '{months} months',
    noteLabel: 'Notes for the owner',
    notePlaceholderRent: 'E.g. needs a ground-floor room, planning to move in at the start of the month',
    notePlaceholderSurvey: 'E.g. want to see the room and parking area',
    estimatePrefix: 'Estimated rent for {months} months:',
    estimateSuffix:
      '. Deposit and other costs are added by the owner when your application is reviewed, ' +
      'so this figure does not include them yet.',
    chooseRoomError: 'Choose the room you want to apply for',
    sentRentSuccess: 'Application sent. Opening your bookings...',
    sentSurveySuccess: 'Visit scheduled. Opening your visits...',
    saveErrorFallback: 'Your request could not be saved',
    noAvailableRooms:
      'No rooms are currently marked available at this kos. Try scheduling a visit ' +
      'first, or contact the owner via the notes.',
  },
  contactOwner: {
    signInToAsk: 'Sign in to ask',
    askOwner: 'Ask the owner',
    askHint: 'Questions about rooms, extra costs, or visit schedules are answered on the messages page.',
    questionFor: 'Question for {name}',
    placeholder: 'E.g. is a room still free next month?',
    send: 'Send question',
    cancel: 'Cancel',
    sendErrorFallback: 'Your question could not be sent',
  },
  compare: {
    removeFromCompare: 'Remove from comparison',
    fullList: 'Comparison is full, maximum {max} kos',
    addToCompare: 'Add to comparison',
    inListButton: 'In your comparison list',
    compareButton: 'Compare this kos',
    inListNote: 'This kos is in your comparison list.',
    openCompare: 'Open comparison',
    fullNote:
      'Your comparison list already has {max} kos. Remove one first to add this one.',
  },
  format: {
    neverConfirmed: 'Not yet confirmed by owner',
    confirmedToday: 'Confirmed today',
    confirmedYesterday: 'Confirmed yesterday',
    confirmedDaysAgo: 'Confirmed {days} days ago',
  },
}

export const dictionaries: Record<Locale, Dictionary> = { id, en }

/**
 * Isi templat `{kunci}` pada teks kamus, mis. "{shown} dari {total}".
 *
 * Penggantinya fungsi, bukan string: pada `replaceAll` string, pola `$&`
 * dan `$$` pada nilai diperlakukan sebagai pola khusus pengganti, sehingga
 * nilai berisi `$` (mis. nama pemilik) akan mengkorupsi hasilnya.
 */
export const fill = (
  template: string,
  values: Record<string, string | number>,
): string =>
  Object.entries(values).reduce(
    (teks, [kunci, nilai]) => teks.replaceAll(`{${kunci}}`, () => String(nilai)),
    template,
  )

/** Label tipe properti, sudah dilokalkan; nilai asing dibiarkan apa adanya. */
export const propertyTypeLabel = (type: string, locale: Locale): string =>
  dictionaries[locale].property.propertyTypes[type] ?? type

/** Label keyakinan biaya untuk kartu dan detail. */
export const costConfidenceLabel = (level: string, locale: Locale): string =>
  dictionaries[locale].property.costConfidence[level] ?? level

/** Label status kamar untuk daftar dan panel yang sudah memakai kamus ini. */
export const roomStatusLabel = (status: string, locale: Locale): string =>
  dictionaries[locale].property.roomStatus[status] ?? status
