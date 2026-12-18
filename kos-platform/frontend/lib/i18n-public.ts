/**
 * Kamus dwi-bahasa untuk permukaan publik yang belum tercakup `lib/i18n.ts`
 * (beranda aplikasi, alat, bandingkan, KosMatch, kawasan, kampus, saya,
 * kamar publik, serta halaman galat).
 *
 * Polanya sama dengan `lib/i18n.ts`: kamus Inggris diturunkan dari bentuk
 * Indonesia (`typeof idPublic`), jadi kunci yang terlewat dari `en` gagal di
 * type-check. Teks yang lahir dari API/server (rumus KosMatch, alasan faktor,
 * nama komponen biaya pemilik, dsb.) sengaja TIDAK masuk kamus ini — ia
 * ditampilkan apa adanya dari server.
 */
import type { Locale } from './i18n'

const idPublic = {
  errors: {
    title: 'Terjadi kesalahan',
    retry: 'Coba lagi',
    notFoundTitle: 'Halaman tidak ditemukan',
    notFoundText: 'Kos yang Anda cari mungkin sudah tidak dipublikasikan, atau tautannya salah ketik.',
    notFoundSearch: 'Cari kos lain',
    notFoundHome: 'Kembali ke beranda',
  },
  beranda: {
    metaTitle: 'Beranda',
    metaDescription:
      'Rekomendasi kos berdasarkan lokasi Anda, pencarian dari lokasi ke lokasi, area terpopuler, dan kos di sekitar kampus di Indonesia.',
    eyebrow: 'Rekomendasi kos',
    title: 'Mau cari kos di mana?',
    description:
      'Mulai dari yang paling dekat dengan Anda, atau tentukan sendiri titik asal dan tujuannya. Setiap bagian di bawah menjawab satu cara menemukannya.',
    putraTitle: 'Kos putra',
    putraDescription: 'Kos khusus penghuni laki-laki, dari pemilik yang propertinya sudah diverifikasi admin.',
    putriTitle: 'Kos putri',
    putriDescription: 'Kos khusus penghuni perempuan, dengan status ketersediaan kamar yang diperbarui pemilik.',
  },
  berandaSearch: {
    label: 'Cari kos',
    placeholder: 'Cari kos, kampus, atau daerah, mis. dekat UI',
    button: 'Cari',
    note: 'Hasil lengkap beserta penyaring harga, fasilitas, dan tipe kos ada di halaman Cari Kos.',
  },
  nearby: {
    eyebrow: 'Terdekat dari Anda',
    title: 'Sekitar Anda',
    description: 'Kos terdekat dari lokasi perangkat, diurutkan dari yang paling dekat dalam radius {radius} km.',
    locating: 'Mencari lokasi…',
    useLocation: 'Gunakan lokasi saya',
    idleBefore: 'Tekan ',
    idleButton: 'Gunakan lokasi saya',
    idleAfter:
      ' dan peramban akan meminta izin lokasi. Izin ini dipakai sekali untuk menghitung jarak ke tiap kos, posisinya tidak disimpan di server maupun dibagikan ke pemilik kos.',
    deniedTitle: 'Izin lokasi ditolak.',
    deniedText:
      'Peramban memblokir permintaan lokasi untuk situs ini, jadi permintaan berikutnya tidak akan memunculkan kotak izin lagi. Untuk mengaktifkannya, buka setelan situs di ikon gembok pada bilah alamat, izinkan akses lokasi, lalu muat ulang halaman.',
    deniedBefore: 'Tanpa lokasi, Anda masih bisa mencari lewat ',
    deniedLink: 'halaman Cari Kos',
    deniedAfter: ' , kota dan kecamatan bisa diisi manual.',
    failTitle: 'Lokasi belum bisa dipakai.',
    locUnavailable: 'Lokasi perangkat tidak tersedia. Coba lagi di tempat dengan sinyal GPS lebih baik.',
    locTimeout: 'Pencarian lokasi memakan waktu terlalu lama. Coba lagi sebentar lagi.',
    listLoadError: 'Daftar kos belum dapat dimuat. Pastikan server API berjalan, lalu coba lagi.',
    emptyTitle: 'Belum ada kos dalam radius {radius} km dari lokasi Anda.',
    emptyBefore:
      'Data properti di platform ini masih terbatas pada beberapa kota, jadi kota Anda mungkin belum tercakup. Coba lihat ',
    emptyLink: 'seluruh kos yang tersedia',
    emptyAfter: '.',
    readyFooter: '{total} kos dalam radius {radius} km, diurutkan dari yang terdekat.',
  },
  rute: {
    eyebrow: 'Dari mana ke mana',
    title: 'Dari lokasi mana ke lokasi mana',
    description:
      'Pilih titik asal dan tujuan, misalnya dari rumah Anda sekarang ke kampus tujuan. Kos yang tampil adalah yang berada dalam radius {radius} km dari tujuan, dan tiap kartu menyebut jaraknya dari kedua titik.',
    fromLabel: 'Dari',
    toLabel: 'Ke',
    currentLocationOption: 'Lokasi saya saat ini (GPS)',
    currentLocationLabel: 'lokasi Anda saat ini',
    noDestination: 'Belum ada titik tujuan',
    searching: 'Menghitung…',
    searchButton: 'Cari kos di tujuan',
    pickDestinationFirst: 'Pilih lokasi tujuan lebih dulu.',
    originUnrecognized: 'Titik asal tidak dikenali.',
    browserNoLocation: 'Peramban ini tidak mendukung penentuan lokasi.',
    locationUnreadable:
      'Lokasi perangkat tidak bisa dibaca. Pilih titik asal dari daftar, atau izinkan akses lokasi lebih dulu.',
    listLoadError: 'Daftar kos belum dapat dimuat. Pastikan server API berjalan, lalu coba lagi.',
    emptyBefore: 'Belum ada kos dalam radius {radius} km dari ',
    emptyAfter: '. Data properti di platform ini masih terbatas pada beberapa kota.',
    summaryBefore: 'Dari ',
    summaryMid: ' ke ',
    summaryAfter: ' - {total} kos dalam radius {radius} km dari tujuan.',
  },
  typeSection: {
    eyebrow: 'Rekomendasi',
    viewAll: 'Lihat semua',
    loadError: 'Daftar kos belum dapat dimuat. Pastikan server API berjalan, lalu muat ulang halaman.',
    empty: 'Belum ada {title} terverifikasi yang dipublikasikan.',
  },
  popularAreas: {
    eyebrow: 'Daerah',
    title: 'Area kos terpopuler',
    description: 'Daerah dengan kos terverifikasi terbanyak di platform ini.',
    loadError: 'Data daerah belum dapat dimuat. Pastikan server API berjalan, lalu muat ulang halaman.',
    city: 'Kota',
    district: 'Kecamatan',
  },
  campusSection: {
    eyebrow: 'Kampus',
    title: 'Kos sekitar kampus',
    description: 'Kampus di Indonesia, beserta jumlah kos terverifikasi dalam radius beberapa kilometer.',
    loadError: 'Data kampus belum dapat dimuat. Pastikan server API berjalan, lalu muat ulang halaman.',
    around: '{count} kos di sekitar',
    noneAround: 'Belum ada kos di sekitar',
  },
  alat: {
    metaTitle: 'Alat',
    metaDescription:
      'Alat bantu memilih kos: simulasi biaya total, perbandingan kos, rute dan sekitar, serta catatan kondisi kamar.',
    eyebrow: 'Alat',
    title: 'Alat untuk memilih dengan angka, bukan firasat',
    description:
      'Keempat alat ini sudah bisa dipakai sekarang. Tidak ada yang masih berupa janji di daftar ini, dan tiap alat menyebut apa yang benar-benar dihitungnya.',
    items: [
      {
        label: 'Simulasi biaya total',
        ringkas: 'Bukan hanya harga sewa bulanan',
        keterangan:
          'Pilih kos, tentukan lama tinggal, lalu lihat seluruh komponen biayanya: sewa, listrik, air, internet, deposit, dan biaya sekali bayar lain, dipisahkan antara yang sudah pasti dan yang masih perkiraan.',
      },
      {
        label: 'Bandingkan kos',
        ringkas: 'Dua sampai empat kos berdampingan',
        keterangan:
          'Tandai kos dari halaman pencarian, lalu bandingkan harga, fasilitas, dan biaya totalnya dalam satu tabel. Daftar pilihannya tersimpan di peramban Anda sendiri.',
      },
      {
        label: 'Rute dan sekitar',
        ringkas: 'Dari lokasi Anda ke lokasi tujuan',
        keterangan:
          'Tentukan titik asal dan tujuan, misalnya dari rumah Anda sekarang ke kampus. Yang tampil adalah kos dalam radius jarak yang masuk akal ditempuh harian, beserta jaraknya dari kedua titik.',
      },
      {
        label: 'Catatan kondisi kamar',
        ringkas: 'Room Passport saat masuk dan keluar',
        keterangan:
          'Dokumentasikan keadaan kamar berisi foto dan butir periksa, lalu mintakan persetujuan pemilik. Catatan yang sama dipakai saat masuk dan saat keluar, sehingga tidak ada yang bergantung pada ingatan.',
      },
    ],
    principleEyebrow: 'Prinsip',
    principleTitle: 'Setiap angka bisa Anda telusuri asalnya.',
    principleText:
      'Simulasi Biaya memisahkan komponen yang sudah dikonfirmasi pemilik dari yang masih perkiraan, dan harga di seluruh platform datang dari data properti yang dikelola pemiliknya sendiri. Kalau sebuah angka tidak bisa dipertanggungjawabkan, angka itu tidak kami tampilkan.',
  },
  kawasan: {
    metaTitle: 'Kawasan',
    metaDescription:
      'Jelajahi kos per kota, kecamatan, dan kampus di Indonesia, lengkap dengan jumlah kos terverifikasi di tiap kawasan.',
    eyebrow: 'Kawasan',
    title: 'Pilih kawasan, lalu lihat kosnya',
    description:
      'Setiap kawasan di bawah membuka pencarian yang sudah tersaring ke kawasan itu. Angka di sampingnya adalah jumlah kos terverifikasi yang benar-benar ada di sana hari ini, bukan perkiraan.',
    searchAll: 'Cari semua kos',
    steps: [
      {
        judul: 'Ukur jarak ke tempat yang Anda tuju tiap hari',
        teks: 'Kampus, kantor, atau stasiun, bukan pusat kota. Jarak yang terlihat pendek di peta bisa berubah drastis saat jam berangkat.',
      },
      {
        judul: 'Periksa akses kendaraan dan angkutan umum',
        teks: 'Jalan masuk yang sempit atau tidak dilewati angkutan membuat biaya transportasi naik tanpa terlihat di harga sewa.',
      },
      {
        judul: 'Lihat keadaan lingkungan pada jam yang berbeda',
        teks: 'Pagi dan malam bisa terasa seperti dua tempat berbeda. Kalau memungkinkan, datangi kawasan itu lebih dari sekali sebelum memutuskan.',
      },
      {
        judul: 'Bandingkan kawasan dengan ukuran yang sama',
        teks: 'Dua kawasan berbeda kota tidak bisa dibandingkan hanya dari harga. Buka Bandingkan kos untuk menaruh pilihan Anda berdampingan.',
      },
    ],
  },
  kampus: {
    metaTitle: 'Kos dekat {name}',
    metaDescription:
      'Kos terverifikasi di sekitar {name}, {city}, diurutkan dari yang paling dekat dengan kampusnya.',
    breadcrumb: 'Kawasan',
    eyebrow: 'Kampus',
    title: 'Kos dekat {name}',
    description:
      '{name}, {city}, {province}. Jarak di halaman ini diukur dari kampusnya, bukan dari lokasi Anda, jadi urutannya sama untuk siapa pun dan bisa dibandingkan antar-kos.',
    allInCity: 'Semua kos di {city}',
    distanceFromCampus: 'Jarak dari kampus',
    emptyTitle: 'Belum ada kos terverifikasi dalam {radius} km dari {name}',
    emptyText:
      'Kos yang muncul di sini hanya yang sudah terbit dan lolos verifikasi admin, jadi daftarnya memang bisa kosong di kampus yang belum banyak pemiliknya. Coba perluas radiusnya, atau lihat seluruh kos di {city}.',
    expandTo: 'Perluas ke {radius} km',
    countTitle: '{count} kos dalam {radius} km',
    sortedText:
      'Diurutkan dari yang paling dekat dengan {name}. Angka di tiap kartu adalah jarak lurus propertinya ke kampus, bukan jarak tempuh lewat jalan.',
    darkEyebrow: 'Cara membaca jaraknya',
    darkTitle: 'Jarak lurus, bukan jarak tempuh.',
    darkText1:
      'Angka jarak di halaman ini dihitung dari koordinat kampus ke koordinat properti, jadi bentuknya garis lurus. Jarak yang benar-benar Anda tempuh bisa lebih jauh, tergantung jalan, belokan, dan angkutan yang dipakai. Pakai angka ini untuk menyaring pilihan, lalu periksa rutenya di peta sebelum berangkat survei.',
    darkText2:
      'Kos yang belum punya koordinat tidak ikut dihitung jaraknya, karena mengarang titik hanya akan menghasilkan angka yang tampak pasti padahal bukan. Kos seperti itu tetap bisa ditemukan lewat pencarian biasa.',
    peta: {
      eyebrow: 'Peta kampus',
      title: 'Peta kos dalam radius {radius} km',
      description:
        'Tanda gelap adalah kampus, lingkaran putus-putus adalah batas radius {radius} km, dan pin hijau adalah kos terverifikasi yang tampil di halaman ini. Pilih kos untuk melihat perkiraan rute jalan dari kampus atau dari lokasi Anda.',
      mapAria: 'Peta kos di sekitar {campus} dalam radius {radius} km',
      originLabel: 'Titik asal rute',
      originCampus: 'Dari kampus',
      originGps: 'Lokasi saya (GPS)',
      originGpsLabel: 'lokasi Anda saat ini',
      locating: 'Mencari lokasi…',
      destinationLabel: 'Kos yang dituju',
      noMappable: 'Belum ada kos berkoordinat',
      noMapPoints:
        'Belum ada kos berkoordinat di halaman ini, jadi peta hanya menampilkan titik kampus dan lingkaran radius.',
      gpsNoKos:
        'Lokasi Anda ditandai titik biru di peta. Belum ada kos berkoordinat di halaman ini, jadi rute belum bisa dihitung.',
      locationUnsupported:
        'Peramban ini tidak menyediakan lokasi. Rute tetap bisa dihitung dari kampus.',
      locationDenied: 'Izin lokasi ditolak. Rute tetap bisa dihitung dari kampus.',
      locationUnreadable:
        'Lokasi perangkat tidak bisa dibaca. Rute tetap bisa dihitung dari kampus.',
      routePrompt:
        'Pilih kos di peta atau daftar di atas untuk melihat perkiraan rute jalan dari titik asal.',
      routeLoading: 'Menghitung perkiraan rute jalan ke {destination}…',
      routeReady: 'Perkiraan rute kendaraan dari {origin} ke {destination}',
      routeMetrics:
        '{distance} lewat jalan, sekitar {minutes} menit dengan mobil; waktu tempuh motor biasanya lebih cepat.',
      routeNote:
        'Perkiraan memakai profil mobil dari data jalan OpenStreetMap, bukan jadwal angkutan umum atau waktu jalan kaki.',
      routeStraight: 'Jarak lurus dari {campus}: {distance}.',
      routeFailedTitle: 'Rute jalan dari {origin} ke {destination} belum bisa dihitung.',
      routeFailedText:
        'Layanan rute jalan sedang tidak tersedia. Garis putus-putus di peta hanya menghubungkan titik asal ke kos, bukan rute yang bisa diikuti.',
      viewDetail: 'Buka detail kos',
    },
  },
  simulasiPage: {
    metaTitle: 'Simulasi biaya total',
    metaDescription:
      'Hitung biaya tinggal di kos selama sekian bulan, lengkap dengan komponen bulanan, biaya sekali bayar, dan deposit yang dikembalikan.',
  },
  simulasi: {
    billing: {
      MONTHLY: 'Bulanan tetap',
      FIXED: 'Bulanan tetap',
      VARIABLE: 'Bulanan, mengikuti pemakaian',
      ONE_TIME: 'Sekali bayar',
    } as Record<string, string>,
    eyebrow: 'Alat',
    title: 'Simulasi biaya total',
    description:
      'Harga sewa bulanan jarang menjadi biaya sebenarnya. Pilih kos, tentukan lama tinggal, lalu lihat seluruh komponen biayanya: mana yang tetap, mana yang mengikuti pemakaian, dan mana yang hanya sekali bayar.',
    chooseTitle: 'Pilih kos yang dihitung',
    chooseText:
      'Cari berdasarkan nama atau daerahnya. Yang bisa dipilih hanya kos yang sudah terbit dan terverifikasi, karena hanya kos itu yang data biayanya lengkap.',
    keywordLabel: 'Kata kunci kos',
    keywordPlaceholder: 'Mis. Melati, atau Kebayoran',
    searchButton: 'Cari kos',
    searching: 'Mencari kos...',
    searchFail: 'Daftar kos tidak bisa dimuat sekarang. Coba lagi sebentar lagi.',
    searchEmpty: 'Tidak ada kos terverifikasi yang cocok dengan kata kunci itu. Coba nama daerah atau nama kos yang lain.',
    priceNotRecorded: 'Harga belum dicatat',
    perMonth: '/bulan',
    stayTitle: 'Lama tinggal',
    stayText: 'Perkiraan biaya berubah menurut lama tinggal, karena biaya sekali bayar hanya muncul di awal.',
    months: '{months} bulan',
    stayLabel: 'Lama tinggal',
    stayValue: '{months} bulan',
    rangeText: '{min} sampai {max} bulan',
    noneSelectedTitle: 'Belum ada kos yang dipilih',
    noneSelectedText:
      'Cari kos di atas, atau buka simulasi langsung dari halaman kos mana pun. Rincian biayanya juga bisa Anda tambahkan ke perbandingan lewat halaman Bandingkan kos.',
    searchFirstButton: 'Cari kos dulu',
    cannotOpenTitle: 'Kos ini tidak bisa dibuka',
    cannotOpenText:
      'Kemungkinan pemiliknya menariknya dari peredaran atau kosnya belum terverifikasi. Pilih kos lain dari hasil pencarian di atas.',
    monthlyBurnTitle: 'Biaya hangus per bulan',
    monthlyBurnNote: 'Rata-rata selama {months} bulan, tanpa deposit karena uang itu kembali saat keluar.',
    upfrontTitle: 'Biaya awal masuk',
    upfrontNoteBefore: 'Sewa bulan pertama, deposit ',
    upfrontOther: ', dan biaya lain ',
    upfrontNoteAfter: '.',
    totalSpentTitle: 'Total uang selama {months} bulan',
    totalNote:
      'Termasuk deposit {deposit} yang kembali saat keluar. Biaya hangusnya {spent}.',
    monthlyCompositionTitle: 'Komposisi biaya bulanan',
    monthlyCompositionAria:
      'Komposisi biaya bulanan: sewa {rent}, biaya tetap {fixed}, biaya variabel {variable}',
    rentLabel: 'Sewa bulanan',
    fixedLabel: 'Biaya tetap bulanan',
    variableLabel: 'Biaya variabel (estimasi)',
    variableNote: 'Perkiraan yang mengikuti pemakaian',
    minimumMonthly: 'Total minimum per bulan',
    estimatedMonthly: 'Estimasi per bulan',
    minimumNote:
      'Minimum = sewa + biaya tetap. Estimasi menambahkan biaya variabel yang belum tentu terpakai sebesar itu.',
    upfrontCompositionTitle: 'Komposisi biaya awal masuk',
    upfrontCompositionNote:
      'Dibayar di awal, tetapi deposit kembali saat keluar sehingga tidak dihitung sebagai biaya hangus.',
    upfrontCompositionAria:
      'Komposisi biaya awal: sewa bulan pertama {rent}, deposit {deposit}, biaya sekali bayar lain {other}',
    firstMonthRent: 'Sewa bulan pertama',
    depositLabel: 'Deposit',
    depositNote: 'Kembali saat keluar, bukan biaya hangus',
    otherOneTime: 'Biaya sekali bayar lain',
    nonRefundableNote: 'Tidak dikembalikan',
    projectionTitle: 'Proyeksi 3, 6, dan 12 bulan',
    projectionNote:
      'Mengikuti rumus dari server: sewa dan biaya bulanan dikali jumlah bulan, ditambah deposit dan biaya sekali bayar. Deposit tetap dikembalikan saat keluar.',
    projectionAria: 'Proyeksi total biaya 3, 6, dan 12 bulan',
    detailTitle: 'Rincian komponen biaya',
    detailText:
      'Seluruh baris di bawah dicatat oleh pemilik kosnya. Yang masih bertanda perkiraan berarti pemiliknya sendiri belum memastikan nominalnya, dan itu pertanyaan yang layak Anda ajukan saat survei.',
    noComponents:
      'Pemilik kos ini belum mencatat komponen biaya apa pun. Yang bisa dihitung hanya harga sewa kamarnya, yaitu {rent} per bulan.',
    monthlyHeading: 'Bulanan',
    noMonthly: 'Tidak ada biaya bulanan selain sewa.',
    rentPlusMonthly: 'Sewa + biaya bulanan',
    oneTimeHeading: 'Sekali bayar',
    noOneTime: 'Tidak ada biaya sekali bayar yang dicatat, termasuk deposit.',
    refundable: 'Dikembalikan saat keluar',
    nonRefundable: 'Tidak dikembalikan',
    upfrontTotalLabel: 'Total di muka',
    formulaTitle: 'Rumus yang dipakai',
    unknownsTitle: 'Pertanyaan wajib saat survei',
    unknownsSuffix:
      'Selama komponen di atas belum dipastikan pemiliknya, angka di halaman ini adalah perkiraan, bukan tagihan.',
    openPropertyButton: 'Buka halaman kosnya',
  },
  bandingkan: {
    title: 'Bandingkan kos',
    subtitleCount: '{count} dari maksimal {max} kos. Angka yang ditampilkan berasal dari data pemiliknya.',
    subtitleEmpty: 'Tandai kos dengan ikon timbangan di kartu atau halaman detailnya, lalu bandingkan di sini.',
    clear: 'Kosongkan',
    emptyText:
      'Belum ada kos yang ditandai untuk dibandingkan. Buka halaman Cari Kos, lalu tekan ikon timbangan pada kartu kos yang ingin Anda bandingkan.',
    searchButton: 'Cari kos',
    loadingText: 'Memuat data kos yang dibandingkan...',
    caption: 'Perbandingan {count} kos berdasarkan harga, biaya, fasilitas, dan ketersediaan.',
    kosColumn: 'Kos',
    unavailableTitle: 'Kos tidak tersedia lagi',
    unavailableText: 'Kos ini sudah tidak bisa dibuka. Kemungkinan pemiliknya menariknya dari peredaran.',
    remove: 'Lepas',
    photoUnavailable: 'Foto belum tersedia',
    unavailableCell: 'Tidak tersedia',
    lowestRentLabel: 'Sewa terendah',
    lowestRentDesc: 'Harga kamar termurah yang terdaftar',
    cheapestBadge: 'Termurah',
    noRooms: 'Belum ada kamar',
    perMonth: '/bulan',
    depositLabel: 'Deposit',
    depositDesc: 'Dikembalikan sesuai kesepakatan, bukan biaya bulanan',
    monthlyEstimateLabel: 'Perkiraan bulanan',
    monthlyEstimateDesc: 'Sewa ditambah biaya tetap dan estimasi biaya variabel',
    upfrontLabel: 'Biaya awal masuk',
    upfrontDesc: 'Sewa bulan pertama, deposit, dan biaya lain di muka',
    lowestBadge: 'Terendah',
    typeLabel: 'Tipe kos',
    bathroomLabel: 'Kamar mandi',
    roomsLabel: 'Kamar',
    roomsDesc: 'Tersedia dari seluruh kamar yang terdaftar',
    roomsAvailable: '{available} dari {total} tersedia',
    facilitiesLabel: 'Fasilitas',
    facilitiesEmpty: 'Belum dicantumkan',
    rulesLabel: 'Aturan wajib',
    noMandatoryRules: 'Tidak ada aturan wajib',
    verificationLabel: 'Verifikasi',
    verificationDesc: 'Properti diperiksa admin sebelum tayang',
    addressLabel: 'Alamat',
    ownerLabel: 'Pemilik',
    ownerVerified: 'Identitas terverifikasi',
    ownerVerificationPending: 'Verifikasi identitas dalam proses',
    addAnother: 'Tambah kos lain',
    canAddMore: 'Masih bisa menambahkan {count} kos lagi.',
    footnote:
      'Angka berlabel “perkiraan” berasal dari komponen biaya yang dicatat pemilik, dan yang belum dikonfirmasi ditandai apa adanya. Konfirmasi dulu ke pemilik sebelum memutuskan.',
  },
  kosmatch: {
    locDenied: 'Izin lokasi ditolak. Isi kota tujuan sebagai gantinya, atau buka setelan izin situs.',
    locUnavailable: 'Lokasi perangkat tidak tersedia. Isi kota tujuan sebagai gantinya.',
    locTimeout: 'Pencarian lokasi memakan waktu terlalu lama. Coba lagi sebentar lagi.',
    browserNoLocation: 'Peramban ini tidak menyediakan lokasi. Isi kota tujuan sebagai gantinya.',
    badge: 'KosMatch',
    title: 'Kos paling cocok, beserta alasan angkanya',
    intro:
      'Isi sebisanya. Faktor yang Anda kosongkan tidak dihitung dan tidak dianggap nol, jadi skornya selalu menggambarkan hal yang benar-benar Anda minta. Setiap hasil membawa rincian tiap faktornya, dan Anda bisa memeriksa sendiri dari mana persentasenya datang.',
    formAria: 'Preferensi KosMatch',
    budget: 'Anggaran bulanan',
    budgetPlaceholder: 'Contoh: 1500000',
    budgetNote:
      'Kos yang harganya sedikit di atas anggaran masih dipertimbangkan, tetapi nilainya turun dan alasannya ditulis di kartunya.',
    city: 'Kota tujuan',
    cityPlaceholder: 'Contoh: Sleman',
    referencePoint: 'Titik acuan jarak',
    locationSet: 'Lokasi saya terpasang',
    useMyLocation: 'Pakai lokasi saya',
    locationNoteSet: 'Jarak tiap kos diukur dari titik ini, dan titiknya tidak disimpan di server.',
    locationNoteUnset: 'Tanpa titik acuan, faktor lokasi tidak dihitung.',
    bathroom: 'Kamar mandi',
    notSelected: 'Tidak dipilih',
    bathroomPrivate: 'Kamar mandi dalam',
    bathroomShared: 'Kamar mandi luar',
    enoughFor: 'Cukup untuk',
    people: '{count} orang',
    kosType: 'Jenis kos',
    facilitiesLegend: 'Fasilitas yang dibutuhkan',
    facilitiesNote:
      'Skor fasilitasnya adalah bagian yang tersedia dari yang Anda centang. Fasilitas kamar maupun properti dihitung sama.',
    calculating: 'Menghitung…',
    findMatch: 'Cari yang cocok',
    clear: 'Kosongkan',
    idleEmpty:
      'Isi preferensi Anda lalu tekan Cari yang cocok. Yang sudah terisi tidak perlu lengkap: skornya menyesuaikan diri dengan yang Anda isi.',
    failEmpty:
      'Hasilnya belum bisa dihitung. Periksa koneksi ke layanan API, lalu tekan Cari yang cocok sekali lagi.',
    howCalculatedTitle: 'Cara angka ini dihitung',
    howCalculatedDesc: 'Ditampilkan apa adanya dari server yang menghitungnya.',
    scoreNote:
      'Skor adalah estimasi kecocokan dengan yang Anda minta, bukan penilaian mutu kosnya. Angka seperti harga dan ketersediaan tetap berasal dari data pemiliknya, dan yang terakhir dikonfirmasi bisa berubah.',
    noResults: 'Tidak ada kos yang lolos penyaring preferensi Anda.',
    resultsSummary: '{total} kos lolos penyaring, {shown} teratas ditampilkan di bawah.',
    emptyResults:
      'Coba longgarkan anggarannya, kurangi fasilitas yang diminta, atau ganti kotanya. Penyaring yang terlalu ketat memang menyisakan sedikit pilihan.',
    compareBefore: 'Ingin membandingkan beberapa pilihan sekaligus? ',
    compareLink: 'Buka halaman bandingkan',
    compareAfter: ' setelah menandai kosnya.',
  },
  kartuKecocokan: {
    weight: 'bobot {weight}',
    notScored: 'tidak dihitung',
    photoUnavailable: 'Foto belum tersedia',
    rank: 'Peringkat {rank}',
    matchLabel: 'kecocokan',
    cheapestPrice: 'Harga termurah',
    perMonth: ' /bulan',
    roomsAvailable: 'Kamar tersedia',
    distance: 'Jarak',
    notMeasured: 'Tidak diukur',
    type: 'Jenis',
    breakdownTitle: 'Dari mana angka ini',
  },
  saya: {
    eyebrow: 'Akun saya',
    greeting: 'Halo, {name}',
    fallbackTitle: 'Semua milik Anda, di satu tempat',
    loadingsDesc: 'Menyiapkan ringkasan akun Anda.',
    userDesc: 'Tautan di bawah menuju isi akun Anda. Halaman di dalamnya membaca data terbaru setiap kali dibuka.',
    guestDesc:
      'Sebagian halaman di bawah butuh akun: halaman itu akan meminta Anda masuk dulu, lalu kembali ke tempat semula.',
    signIn: 'Masuk',
    securityEyebrow: 'Keamanan akun',
    securityTitle: 'Sesi Anda berakhir sendiri saat tidak dipakai.',
    securityText:
      'Token masuk berumur pendek dan diperpanjang selama tabnya masih dibuka, jadi meninggalkan perangkat yang dipakai bersama tidak membuat akun Anda terbuka untuk orang berikutnya. Untuk keluar sepenuhnya, pakai tombol keluar di menu akun.',
    groups: [
      {
        judul: 'Sedang berjalan',
        ringkas: 'Hal yang menunggu tindakan Anda atau sedang berlangsung.',
        tautan: [
          { label: 'Tagihan', keterangan: 'Yang perlu dibayar' },
          { label: 'Pesan', keterangan: 'Percakapan dengan pemilik atau penghuni' },
          { label: 'Perbaikan', keterangan: 'Laporan kerusakan dan penanganannya' },
          { label: 'Kontrak sewa', keterangan: 'Kesepakatan yang sedang berlaku' },
        ],
      },
      {
        judul: 'Pilihan dan rencana',
        ringkas: 'Kos yang Anda simpan, bandingkan, atau rencanakan untuk disurvei.',
        tautan: [
          { label: 'Pencarian tersimpan', keterangan: 'Diberi tahu saat ada kos baru cocok' },
          { label: 'Bandingkan kos', keterangan: 'Dua sampai empat kos berdampingan' },
          { label: 'Booking', keterangan: 'Pengajuan sewa dan statusnya' },
          { label: 'Jadwal kunjungan', keterangan: 'Rencana survei kos' },
        ],
      },
      {
        judul: 'Catatan dan penilaian',
        ringkas: 'Yang tercatat selama Anda menempati sebuah kos.',
        tautan: [
          { label: 'Kondisi kamar', keterangan: 'Catatan masuk dan keluar' },
          { label: 'Ulasan', keterangan: 'Penilaian Anda atas kos yang pernah ditinggali' },
          { label: 'Notifikasi', keterangan: 'Pemberitahuan yang belum dibaca' },
        ],
      },
      {
        judul: 'Sebagai pemilik',
        ringkas: 'Kelola properti, kamar, dan keuangannya. Halaman ini terbuka untuk akun pemilik kos.',
        tautan: [
          { label: 'Properti saya', keterangan: 'Daftar kos beserta kamarnya' },
          { label: 'Keuangan', keterangan: 'Pemasukan dan biaya operasional' },
          { label: 'Verifikasi pemilik', keterangan: 'Dokumen identitas dan kepemilikan' },
        ],
      },
      {
        judul: 'Akun',
        ringkas: 'Data diri dan ringkasan aktivitas Anda.',
        tautan: [
          { label: 'Profil saya', keterangan: 'Nama, kontak, dan status akun' },
          { label: 'Dashboard', keterangan: 'Ringkasan sewa dan tagihan' },
        ],
      },
    ],
  },
  room: {
    metaNotFound: 'Kamar tidak ditemukan',
    metaTitle: 'Kamar {number}, {property}',
    metaDescription: 'Kamar {number} di {property}, {district}, {city}. {price} per bulan.',
    backHome: 'Kembali ke beranda',
    roomTitle: 'Kamar {number}',
    roomNameSuffix: ' · {name}',
    photoAlt: 'Kamar {number}',
    aboutTitle: 'Tentang kamar ini',
    areaLabel: 'Luas',
    areaUnrecorded: 'Belum dicatat pemilik',
    bathroomLabel: 'Kamar mandi',
    capacityLabel: 'Kapasitas',
    capacityValue: 'Maksimal {count} orang',
    floorLabel: 'Lantai',
    floorUnrecorded: 'Tidak dicatat',
    floorValue: 'Lantai {floor}',
    descriptionEmpty:
      'Pemilik belum menuliskan deskripsi kamar ini. Yang tercatat hanya luas, tipe kamar mandi, dan kapasitasnya.',
    facilitiesTitle: 'Fasilitas kamar',
    facilitiesEmpty:
      'Pemilik belum mencatat fasilitas khusus untuk kamar ini. Fasilitas bersama biasanya ada di halaman kosnya.',
    sharedFacilitiesTitle: 'Fasilitas bersama',
    otherRoomsTitle: 'Kamar lain yang tersedia',
    rentPerMonth: 'Sewa per bulan',
    depositNote:
      'Deposit dan biaya lain ditetapkan pemilik saat pengajuan ditinjau. Rincian lengkapnya ada di halaman kos.',
  },
  roomGallery: {
    emptyTitle: '{title}: Pemilik belum mengunggah foto.',
    emptyHint: 'Tambah foto kamar dari panel properti agar kamar ini lebih menarik.',
    photoUnavailable: 'Foto kamar ini belum tersedia.',
    showPhoto: 'Tampilkan foto {index} dari {total}',
    noneThumb: 'Tidak ada',
  },
  roomBooking: {
    unavailableNote:
      'Kamar {number} sedang tidak tersedia. Anda masih bisa menjadwalkan survei untuk melihatnya, atau memilih kamar lain di halaman kos.',
    viewAllRooms: 'Lihat semua kamar dan biaya di kos ini',
  },
  ulasanKamar: {
    eyebrow: 'Komentar & ulasan',
    title: 'Apa kata penghuni',
    reviewsCount: '{count} ulasan',
    fromGuestReviews: 'dari {count} ulasan tamu',
    emptyShort: 'Belum ada ulasan yang tayang untuk kos ini.',
    footerNote: 'Ulasan untuk kos ini, bukan per kamar.',
    allReviews: 'Semua ulasan',
  },
  simpanPencarian: {
    noFilterNote:
      'Isi minimal satu penyaring kalau ingin menyimpan pencarian ini dan diberi tahu saat ada kos baru yang cocok.',
    signInToSave: 'Masuk untuk menyimpan pencarian',
    searchNameLabel: 'Nama pencarian',
    searchNamePlaceholder: 'Nama pencarian, mis. Kos putri Bandung',
    save: 'Simpan',
    cancel: 'Batal',
    saveThisSearch: 'Simpan pencarian ini',
    savedSuccess: 'Pencarian "{name}" disimpan.',
    viewList: 'Lihat daftarnya',
    notifyNote: 'Kami akan memberi tahu Anda saat ada kos baru yang cocok dengan penyaring ini.',
  },
  pagination: {
    aria: 'Navigasi halaman',
    previous: '← Sebelumnya',
    next: 'Berikutnya →',
    pageOf: 'Halaman {page} dari {total}',
  },
  bintang: {
    outOfFive: '{value} dari 5',
    notRated: 'Belum dinilai',
  },
}

export type PublicDictionary = typeof idPublic

const enPublic: PublicDictionary = {
  errors: {
    title: 'Something went wrong',
    retry: 'Try again',
    notFoundTitle: 'Page not found',
    notFoundText: 'The kos you are looking for may no longer be published, or the link was mistyped.',
    notFoundSearch: 'Search for another kos',
    notFoundHome: 'Back to home',
  },
  beranda: {
    metaTitle: 'Home',
    metaDescription:
      'Kos recommendations based on your location, from-place-to-place search, popular areas, and kos around campuses in Indonesia.',
    eyebrow: 'Kos recommendations',
    title: 'Where do you want to find a kos?',
    description:
      'Start with what is closest to you, or set your own starting point and destination. Each section below answers one way of finding it.',
    putraTitle: 'Male-only kos',
    putraDescription: 'Kos exclusively for male tenants, from owners whose properties have been verified by admins.',
    putriTitle: 'Female-only kos',
    putriDescription: 'Kos exclusively for female tenants, with room availability status updated by the owner.',
  },
  berandaSearch: {
    label: 'Search kos',
    placeholder: 'Search kos, campus, or area, e.g. near UI',
    button: 'Search',
    note: 'Complete results with price, facilities, and kos-type filters are on the Search Kos page.',
  },
  nearby: {
    eyebrow: 'Closest to you',
    title: 'Around you',
    description: 'Kos closest to your device location, sorted nearest first within a {radius} km radius.',
    locating: 'Finding your location…',
    useLocation: 'Use my location',
    idleBefore: 'Press ',
    idleButton: 'Use my location',
    idleAfter:
      ' and your browser will ask for location permission. This permission is used once to calculate the distance to each kos; your position is not stored on the server or shared with kos owners.',
    deniedTitle: 'Location permission was denied.',
    deniedText:
      'Your browser blocked the location request for this site, so the next request will not show a permission prompt again. To enable it, open the site settings at the padlock icon in the address bar, allow location access, then reload the page.',
    deniedBefore: 'Without location, you can still search via ',
    deniedLink: 'the Search Kos page',
    deniedAfter: ', entering city and district manually.',
    failTitle: 'Location is not available yet.',
    locUnavailable: 'Device location is unavailable. Try again somewhere with a better GPS signal.',
    locTimeout: 'The location search took too long. Try again in a moment.',
    listLoadError: 'The kos list could not be loaded yet. Make sure the API server is running, then try again.',
    emptyTitle: 'No kos within a {radius} km radius of your location yet.',
    emptyBefore:
      'Property data on this platform is still limited to a few cities, so your city may not be covered yet. Try viewing ',
    emptyLink: 'all available kos',
    emptyAfter: '.',
    readyFooter: '{total} kos within a {radius} km radius, sorted nearest first.',
  },
  rute: {
    eyebrow: 'From where to where',
    title: 'From one place to another',
    description:
      'Choose a starting point and a destination, for example from your current home to your campus. The kos shown are within a {radius} km radius of the destination, and each card states its distance from both points.',
    fromLabel: 'From',
    toLabel: 'To',
    currentLocationOption: 'My current location (GPS)',
    currentLocationLabel: 'your current location',
    noDestination: 'No destination yet',
    searching: 'Calculating…',
    searchButton: 'Search kos at destination',
    pickDestinationFirst: 'Choose a destination first.',
    originUnrecognized: 'The starting point was not recognised.',
    browserNoLocation: 'This browser does not support location determination.',
    locationUnreadable:
      'Your device location could not be read. Choose a starting point from the list, or allow location access first.',
    listLoadError: 'The kos list could not be loaded yet. Make sure the API server is running, then try again.',
    emptyBefore: 'No kos within a {radius} km radius of ',
    emptyAfter: ' yet. Property data on this platform is still limited to a few cities.',
    summaryBefore: 'From ',
    summaryMid: ' to ',
    summaryAfter: ' - {total} kos within a {radius} km radius of the destination.',
  },
  typeSection: {
    eyebrow: 'Recommendations',
    viewAll: 'View all',
    loadError: 'The kos list could not be loaded yet. Make sure the API server is running, then reload the page.',
    empty: 'No verified {title} published yet.',
  },
  popularAreas: {
    eyebrow: 'Areas',
    title: 'Popular kos areas',
    description: 'Areas with the most verified kos on this platform.',
    loadError: 'Area data could not be loaded yet. Make sure the API server is running, then reload the page.',
    city: 'City',
    district: 'District',
  },
  campusSection: {
    eyebrow: 'Campuses',
    title: 'Kos around campuses',
    description: 'Campuses in Indonesia, with the number of verified kos within a radius of a few kilometres.',
    loadError: 'Campus data could not be loaded yet. Make sure the API server is running, then reload the page.',
    around: '{count} kos nearby',
    noneAround: 'No kos nearby yet',
  },
  alat: {
    metaTitle: 'Tools',
    metaDescription:
      'Tools to help you choose a kos: total cost simulation, kos comparison, routes and surroundings, and room condition notes.',
    eyebrow: 'Tools',
    title: 'Tools for choosing with numbers, not hunches',
    description:
      'All four of these tools work right now. Nothing on this list is still a promise, and each tool states exactly what it calculates.',
    items: [
      {
        label: 'Total cost simulator',
        ringkas: 'Not just the monthly rent',
        keterangan:
          'Pick a kos, set how long you will stay, then see every cost component: rent, electricity, water, internet, deposit, and other one-time costs, separated into what is certain and what is still an estimate.',
      },
      {
        label: 'Compare kos',
        ringkas: 'Two to four kos side by side',
        keterangan:
          'Mark kos from the search page, then compare their prices, facilities, and total costs in one table. Your selection list is stored in your own browser.',
      },
      {
        label: 'Routes & surroundings',
        ringkas: 'From your location to your destination',
        keterangan:
          'Set a starting point and destination, for example from your current home to campus. What appears is kos within a radius that makes sense for daily travel, with their distance from both points.',
      },
      {
        label: 'Room condition notes',
        ringkas: 'Room Passport at move-in and move-out',
        keterangan:
          'Document the room’s condition with photos and checklist items, then ask the owner to approve it. The same note is used at move-in and move-out, so nothing depends on memory.',
      },
    ],
    principleEyebrow: 'Principle',
    principleTitle: 'Every figure can be traced back to its source.',
    principleText:
      'The Cost Simulator separates components the owner has confirmed from those still estimated, and prices across the platform come from property data managed by the owners themselves. If a figure cannot be accounted for, we do not show it.',
  },
  kawasan: {
    metaTitle: 'Areas',
    metaDescription:
      'Explore kos by city, district, and campus in Indonesia, complete with the number of verified kos in each area.',
    eyebrow: 'Areas',
    title: 'Choose an area, then see its kos',
    description:
      'Every area below opens a search already filtered to that area. The number beside it is the count of verified kos actually there today, not an estimate.',
    searchAll: 'Search all kos',
    steps: [
      {
        judul: 'Measure the distance to where you go every day',
        teks: 'Campus, office, or station — not the city centre. A distance that looks short on the map can change drastically at rush hour.',
      },
      {
        judul: 'Check vehicle and public transport access',
        teks: 'A narrow entrance road or one not served by transport raises your transport costs without showing up in the rent.',
      },
      {
        judul: 'See the neighbourhood at different times of day',
        teks: 'Morning and evening can feel like two different places. If possible, visit the area more than once before deciding.',
      },
      {
        judul: 'Compare areas on the same measure',
        teks: 'Two areas in different cities cannot be compared on price alone. Open Compare kos to put your choices side by side.',
      },
    ],
  },
  kampus: {
    metaTitle: 'Kos near {name}',
    metaDescription: 'Verified kos around {name}, {city}, sorted closest to the campus first.',
    breadcrumb: 'Areas',
    eyebrow: 'Campus',
    title: 'Kos near {name}',
    description:
      '{name}, {city}, {province}. Distances on this page are measured from the campus, not from your location, so the order is the same for everyone and can be compared between kos.',
    allInCity: 'All kos in {city}',
    distanceFromCampus: 'Distance from campus',
    emptyTitle: 'No verified kos within {radius} km of {name} yet',
    emptyText:
      'Kos appearing here are only those already published and verified by an admin, so the list can legitimately be empty at campuses with few owners yet. Try widening the radius, or view all kos in {city}.',
    expandTo: 'Widen to {radius} km',
    countTitle: '{count} kos within {radius} km',
    sortedText:
      'Sorted closest to {name} first. The figure on each card is the property’s straight-line distance to the campus, not the road distance.',
    darkEyebrow: 'How to read the distances',
    darkTitle: 'Straight-line distance, not road distance.',
    darkText1:
      'Distance figures on this page are calculated from the campus coordinates to the property coordinates, so they form a straight line. The distance you actually travel can be further, depending on the roads, turns, and transport used. Use these figures to filter your choices, then check the route on a map before heading out on a visit.',
    darkText2:
      'Kos without coordinates are not included in the distance calculation, because inventing a point would only produce a figure that looks certain when it is not. Such kos can still be found through regular search.',
    peta: {
      eyebrow: 'Campus map',
      title: 'Kos map within a {radius} km radius',
      description:
        'The dark marker is the campus, the dashed circle is the {radius} km radius, and the green pins are verified kos shown on this page. Pick a kos to see an estimated road route from the campus or from your location.',
      mapAria: 'Map of kos around {campus} within a {radius} km radius',
      originLabel: 'Route starting point',
      originCampus: 'From campus',
      originGps: 'My location (GPS)',
      originGpsLabel: 'your current location',
      locating: 'Finding location…',
      destinationLabel: 'Kos to visit',
      noMappable: 'No kos with coordinates yet',
      noMapPoints:
        'No kos on this page has coordinates yet, so the map only shows the campus point and the radius circle.',
      gpsNoKos:
        'Your location is marked with a blue dot on the map. No kos on this page has coordinates yet, so no route can be calculated.',
      locationUnsupported:
        'This browser does not provide location. Routes can still be calculated from the campus.',
      locationDenied: 'Location permission was denied. Routes can still be calculated from the campus.',
      locationUnreadable:
        'Device location could not be read. Routes can still be calculated from the campus.',
      routePrompt:
        'Pick a kos on the map or in the list above to see an estimated road route from the starting point.',
      routeLoading: 'Calculating an estimated road route to {destination}…',
      routeReady: 'Estimated vehicle route from {origin} to {destination}',
      routeMetrics:
        '{distance} by road, about {minutes} minutes by car; a motorcycle is usually quicker.',
      routeNote:
        'The estimate uses a car profile from OpenStreetMap road data, not public transport schedules or walking time.',
      routeStraight: 'Straight-line distance from {campus}: {distance}.',
      routeFailedTitle: 'The road route from {origin} to {destination} could not be calculated yet.',
      routeFailedText:
        'The road routing service is unavailable right now. The dashed line on the map only connects the starting point to the kos; it is not a route you can follow.',
      viewDetail: 'Open kos details',
    },
  },
  simulasiPage: {
    metaTitle: 'Total cost simulator',
    metaDescription:
      'Calculate living costs at a kos over a number of months, complete with monthly components, one-time costs, and the refundable deposit.',
  },
  simulasi: {
    billing: {
      MONTHLY: 'Fixed monthly',
      FIXED: 'Fixed monthly',
      VARIABLE: 'Monthly, based on usage',
      ONE_TIME: 'One-time',
    },
    eyebrow: 'Tools',
    title: 'Total cost simulator',
    description:
      'The monthly rent is rarely the real cost. Pick a kos, set how long you will stay, then see all of its cost components: what is fixed, what follows usage, and what is one-time only.',
    chooseTitle: 'Choose the kos to calculate',
    chooseText:
      'Search by name or area. Only published and verified kos can be selected, because only they have complete cost data.',
    keywordLabel: 'Kos keyword',
    keywordPlaceholder: 'E.g. Melati, or Kebayoran',
    searchButton: 'Search kos',
    searching: 'Searching kos...',
    searchFail: 'The kos list could not be loaded right now. Try again in a moment.',
    searchEmpty: 'No verified kos matches that keyword. Try another area name or kos name.',
    priceNotRecorded: 'Price not recorded yet',
    perMonth: '/month',
    stayTitle: 'Length of stay',
    stayText: 'Cost estimates change with the length of stay, because one-time costs only appear at the start.',
    months: '{months} months',
    stayLabel: 'Length of stay',
    stayValue: '{months} months',
    rangeText: '{min} to {max} months',
    noneSelectedTitle: 'No kos selected yet',
    noneSelectedText:
      'Search for a kos above, or open the simulator directly from any kos page. You can also add its cost details to a comparison via the Compare kos page.',
    searchFirstButton: 'Search for a kos first',
    cannotOpenTitle: 'This kos cannot be opened',
    cannotOpenText:
      'The owner may have withdrawn it, or the kos is not yet verified. Choose another kos from the search results above.',
    monthlyBurnTitle: 'Non-refundable cost per month',
    monthlyBurnNote: 'Average over {months} months, excluding the deposit because that money comes back when you leave.',
    upfrontTitle: 'Upfront move-in cost',
    upfrontNoteBefore: 'First month’s rent, deposit ',
    upfrontOther: ', and other costs ',
    upfrontNoteAfter: '.',
    totalSpentTitle: 'Total money over {months} months',
    totalNote: 'Including the {deposit} deposit, which comes back when you leave. The non-refundable cost is {spent}.',
    monthlyCompositionTitle: 'Monthly cost composition',
    monthlyCompositionAria:
      'Monthly cost composition: rent {rent}, fixed costs {fixed}, variable costs {variable}',
    rentLabel: 'Monthly rent',
    fixedLabel: 'Fixed monthly costs',
    variableLabel: 'Variable costs (estimate)',
    variableNote: 'An estimate that follows usage',
    minimumMonthly: 'Minimum total per month',
    estimatedMonthly: 'Estimated per month',
    minimumNote:
      'Minimum = rent + fixed costs. The estimate adds variable costs that may not reach that amount.',
    upfrontCompositionTitle: 'Upfront move-in cost composition',
    upfrontCompositionNote:
      'Paid at the start, but the deposit comes back when you leave, so it is not counted as money spent.',
    upfrontCompositionAria:
      'Upfront cost composition: first month rent {rent}, deposit {deposit}, other one-time costs {other}',
    firstMonthRent: 'First month rent',
    depositLabel: 'Deposit',
    depositNote: 'Returned when you leave, not money spent',
    otherOneTime: 'Other one-time costs',
    nonRefundableNote: 'Not returned',
    projectionTitle: '3, 6, and 12-month projections',
    projectionNote:
      'Following the server formula: rent and monthly costs times the number of months, plus deposit and one-time costs. The deposit is still returned when you leave.',
    projectionAria: '3, 6, and 12-month total cost projections',
    detailTitle: 'Cost component breakdown',
    detailText:
      'Every row below was recorded by the kos owner. Rows still marked as estimates mean the owner themselves has not confirmed the amount yet — a fair question to ask during your visit.',
    noComponents:
      'This kos’s owner has not recorded any cost components yet. Only the room rent can be calculated, namely {rent} per month.',
    monthlyHeading: 'Monthly',
    noMonthly: 'No monthly costs besides rent.',
    rentPlusMonthly: 'Rent + monthly costs',
    oneTimeHeading: 'One-time',
    noOneTime: 'No one-time costs recorded, including a deposit.',
    refundable: 'Returned when you leave',
    nonRefundable: 'Not returned',
    upfrontTotalLabel: 'Upfront total',
    formulaTitle: 'Formula used',
    unknownsTitle: 'Must-ask questions during your visit',
    unknownsSuffix:
      'While the components above are unconfirmed by the owner, figures on this page are estimates, not a bill.',
    openPropertyButton: 'Open the kos page',
  },
  bandingkan: {
    title: 'Compare kos',
    subtitleCount: '{count} of a maximum of {max} kos. The figures shown come from each owner’s data.',
    subtitleEmpty: 'Mark kos with the scales icon on their card or detail page, then compare them here.',
    clear: 'Clear',
    emptyText:
      'No kos marked for comparison yet. Open the Search Kos page, then press the scales icon on the card of a kos you want to compare.',
    searchButton: 'Search kos',
    loadingText: 'Loading the kos being compared...',
    caption: 'Comparison of {count} kos by price, cost, facilities, and availability.',
    kosColumn: 'Kos',
    unavailableTitle: 'Kos no longer available',
    unavailableText: 'This kos can no longer be opened. The owner may have withdrawn it.',
    remove: 'Remove',
    photoUnavailable: 'No photo yet',
    unavailableCell: 'Unavailable',
    lowestRentLabel: 'Lowest rent',
    lowestRentDesc: 'Cheapest listed room price',
    cheapestBadge: 'Cheapest',
    noRooms: 'No rooms yet',
    perMonth: '/month',
    depositLabel: 'Deposit',
    depositDesc: 'Returned as agreed, not a monthly cost',
    monthlyEstimateLabel: 'Estimated monthly',
    monthlyEstimateDesc: 'Rent plus fixed costs and estimated variable costs',
    upfrontLabel: 'Upfront move-in cost',
    upfrontDesc: 'First month’s rent, deposit, and other upfront costs',
    lowestBadge: 'Lowest',
    typeLabel: 'Kos type',
    bathroomLabel: 'Bathroom',
    roomsLabel: 'Rooms',
    roomsDesc: 'Available out of all listed rooms',
    roomsAvailable: '{available} of {total} available',
    facilitiesLabel: 'Facilities',
    facilitiesEmpty: 'Not listed yet',
    rulesLabel: 'Mandatory rules',
    noMandatoryRules: 'No mandatory rules',
    verificationLabel: 'Verification',
    verificationDesc: 'Properties are checked by an admin before publishing',
    addressLabel: 'Address',
    ownerLabel: 'Owner',
    ownerVerified: 'Identity verified',
    ownerVerificationPending: 'Identity verification in progress',
    addAnother: 'Add another kos',
    canAddMore: 'You can still add {count} more kos.',
    footnote:
      'Figures labelled “estimated” come from cost components recorded by owners, and unconfirmed ones are marked as-is. Confirm with the owner before deciding.',
  },
  kosmatch: {
    locDenied: 'Location permission was denied. Enter your destination city instead, or open the site permission settings.',
    locUnavailable: 'Device location is unavailable. Enter your destination city instead.',
    locTimeout: 'The location search took too long. Try again in a moment.',
    browserNoLocation: 'This browser does not provide location. Enter your destination city instead.',
    badge: 'KosMatch',
    title: 'Best-matching kos, with the reasoning behind the numbers',
    intro:
      'Fill in what you can. Factors you leave empty are not calculated and not treated as zero, so the score always reflects what you actually asked for. Every result carries a breakdown of each factor, and you can check yourself where the percentages come from.',
    formAria: 'KosMatch preferences',
    budget: 'Monthly budget',
    budgetPlaceholder: 'Example: 1500000',
    budgetNote:
      'Kos priced slightly above your budget are still considered, but their score drops and the reason is written on their card.',
    city: 'Destination city',
    cityPlaceholder: 'Example: Sleman',
    referencePoint: 'Distance reference point',
    locationSet: 'My location is set',
    useMyLocation: 'Use my location',
    locationNoteSet: 'Each kos’s distance is measured from this point, and the point is not stored on the server.',
    locationNoteUnset: 'Without a reference point, the location factor is not calculated.',
    bathroom: 'Bathroom',
    notSelected: 'Not selected',
    bathroomPrivate: 'En-suite bathroom',
    bathroomShared: 'Shared bathroom',
    enoughFor: 'Enough for',
    people: '{count} people',
    kosType: 'Kos type',
    facilitiesLegend: 'Required facilities',
    facilitiesNote:
      'The facilities score is the share of your checked items that are available. Room and property facilities count the same.',
    calculating: 'Calculating…',
    findMatch: 'Find matches',
    clear: 'Clear',
    idleEmpty:
      'Fill in your preferences then press Find matches. What you enter does not need to be complete: the score adapts to what you provide.',
    failEmpty:
      'Results could not be calculated yet. Check your connection to the API service, then press Find matches again.',
    howCalculatedTitle: 'How this figure is calculated',
    howCalculatedDesc: 'Shown exactly as sent by the server doing the calculation.',
    scoreNote:
      'The score estimates how well a kos matches what you asked for; it is not a quality rating. Figures such as price and availability still come from the owner’s data, and the last-confirmed values can change.',
    noResults: 'No kos passed your preference filters.',
    resultsSummary: '{total} kos passed the filters, top {shown} shown below.',
    emptyResults:
      'Try loosening the budget, reducing the requested facilities, or changing the city. Overly strict filters naturally leave few choices.',
    compareBefore: 'Want to compare several choices at once? ',
    compareLink: 'Open the comparison page',
    compareAfter: ' after marking the kos.',
  },
  kartuKecocokan: {
    weight: 'weight {weight}',
    notScored: 'not calculated',
    photoUnavailable: 'No photo yet',
    rank: 'Rank {rank}',
    matchLabel: 'match',
    cheapestPrice: 'Cheapest price',
    perMonth: ' /month',
    roomsAvailable: 'Rooms available',
    distance: 'Distance',
    notMeasured: 'Not measured',
    type: 'Type',
    breakdownTitle: 'Where this figure comes from',
  },
  saya: {
    eyebrow: 'My account',
    greeting: 'Hello, {name}',
    fallbackTitle: 'Everything of yours, in one place',
    loadingsDesc: 'Preparing your account summary.',
    userDesc: 'The links below lead to your account content. The pages within read the latest data each time they are opened.',
    guestDesc:
      'Some pages below need an account: they will ask you to sign in first, then return you to where you were.',
    signIn: 'Sign in',
    securityEyebrow: 'Account security',
    securityTitle: 'Your session ends on its own when idle.',
    securityText:
      'Sign-in tokens are short-lived and renewed while the tab stays open, so leaving a shared device does not leave your account open to the next person. To sign out completely, use the sign-out button in the account menu.',
    groups: [
      {
        judul: 'In progress',
        ringkas: 'Things waiting for your action or currently underway.',
        tautan: [
          { label: 'Bills', keterangan: 'What needs to be paid' },
          { label: 'Messages', keterangan: 'Conversations with owners or tenants' },
          { label: 'Repairs', keterangan: 'Damage reports and their handling' },
          { label: 'Lease contract', keterangan: 'The agreement currently in force' },
        ],
      },
      {
        judul: 'Choices & plans',
        ringkas: 'Kos you have saved, are comparing, or plan to visit.',
        tautan: [
          { label: 'Saved searches', keterangan: 'Notified when a matching new kos appears' },
          { label: 'Compare kos', keterangan: 'Two to four kos side by side' },
          { label: 'Bookings', keterangan: 'Rental applications and their status' },
          { label: 'Visit schedules', keterangan: 'Kos visit plans' },
        ],
      },
      {
        judul: 'Notes & ratings',
        ringkas: 'What has been recorded while you lived at a kos.',
        tautan: [
          { label: 'Room condition', keterangan: 'Move-in and move-out notes' },
          { label: 'Reviews', keterangan: 'Your rating of kos you have lived in' },
          { label: 'Notifications', keterangan: 'Unread notifications' },
        ],
      },
      {
        judul: 'As an owner',
        ringkas: 'Manage properties, rooms, and their finances. These pages are open to kos owner accounts.',
        tautan: [
          { label: 'My properties', keterangan: 'Kos list with their rooms' },
          { label: 'Finances', keterangan: 'Income and operating costs' },
          { label: 'Owner verification', keterangan: 'Identity and ownership documents' },
        ],
      },
      {
        judul: 'Account',
        ringkas: 'Your personal data and activity summary.',
        tautan: [
          { label: 'My profile', keterangan: 'Name, contact, and account status' },
          { label: 'Dashboard', keterangan: 'Rental and bill summary' },
        ],
      },
    ],
  },
  room: {
    metaNotFound: 'Room not found',
    metaTitle: 'Room {number}, {property}',
    metaDescription: 'Room {number} at {property}, {district}, {city}. {price} per month.',
    backHome: 'Back to home',
    roomTitle: 'Room {number}',
    roomNameSuffix: ' · {name}',
    photoAlt: 'Room {number}',
    aboutTitle: 'About this room',
    areaLabel: 'Area',
    areaUnrecorded: 'Not recorded by owner',
    bathroomLabel: 'Bathroom',
    capacityLabel: 'Capacity',
    capacityValue: 'Maximum {count} people',
    floorLabel: 'Floor',
    floorUnrecorded: 'Not recorded',
    floorValue: 'Floor {floor}',
    descriptionEmpty:
      'The owner has not written a description for this room yet. Only the area, bathroom type, and capacity are recorded.',
    facilitiesTitle: 'Room facilities',
    facilitiesEmpty:
      'The owner has not recorded any room-specific facilities. Shared facilities are usually on the kos page.',
    sharedFacilitiesTitle: 'Shared facilities',
    otherRoomsTitle: 'Other available rooms',
    rentPerMonth: 'Rent per month',
    depositNote:
      'The deposit and other costs are set by the owner when your application is reviewed. Full details are on the kos page.',
  },
  roomGallery: {
    emptyTitle: '{title}: The owner has not uploaded any photos yet.',
    emptyHint: 'Add room photos from the property panel to make this room more appealing.',
    photoUnavailable: 'No photo available for this room yet.',
    showPhoto: 'Show photo {index} of {total}',
    noneThumb: 'None',
  },
  roomBooking: {
    unavailableNote:
      'Room {number} is currently unavailable. You can still schedule a visit to see it, or choose another room on the kos page.',
    viewAllRooms: 'View all rooms and costs at this kos',
  },
  ulasanKamar: {
    eyebrow: 'Comments & reviews',
    title: 'What tenants say',
    reviewsCount: '{count} reviews',
    fromGuestReviews: 'from {count} guest reviews',
    emptyShort: 'No published reviews for this kos yet.',
    footerNote: 'Reviews for this kos, not per room.',
    allReviews: 'All reviews',
  },
  simpanPencarian: {
    noFilterNote:
      'Fill in at least one filter if you want to save this search and be notified when a matching new kos appears.',
    signInToSave: 'Sign in to save this search',
    searchNameLabel: 'Search name',
    searchNamePlaceholder: 'Search name, e.g. Female-only kos Bandung',
    save: 'Save',
    cancel: 'Cancel',
    saveThisSearch: 'Save this search',
    savedSuccess: 'Search "{name}" saved.',
    viewList: 'View the list',
    notifyNote: 'We will notify you when a new kos matching these filters appears.',
  },
  pagination: {
    aria: 'Page navigation',
    previous: '← Previous',
    next: 'Next →',
    pageOf: 'Page {page} of {total}',
  },
  bintang: {
    outOfFive: '{value} out of 5',
    notRated: 'Not rated yet',
  },
}

export const publicDict: Record<Locale, PublicDictionary> = { id: idPublic, en: enPublic }
