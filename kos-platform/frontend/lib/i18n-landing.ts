/**
 * Kamus dwi-bahasa untuk seksi landing page.
 *
 * Mengikuti pola `lib/i18n.ts`: kamus Indonesia adalah sumber bentuknya,
 * kamus Inggris wajib melengkapi setiap kunci (gagal di type-check bila ada
 * yang tertinggal). Teks yang sebelumnya tinggal di `lib/landing.ts` dan
 * `lib/constants.ts` untuk keperluan landing kini berpusat di sini; berkas
 * tersebut tetap mengekspor bentuk yang sama bagi pemakai lain, dengan
 * nilai Indonesia diambil dari kamus ini.
 */
import type { Locale } from '@/lib/i18n'

const idLanding = {
  testimonialSection: {
    eyebrow: 'Kata penghuni dan pemilik',
    title: 'Yang mereka temukan setelah informasi kosnya terbuka.',
    description: 'Kutipan di bawah adalah contoh dari data demo platform, bukan ulasan pengguna sungguhan.',
  },
  testimonials: [
    {
      quote:
        'Yang berubah bukan pilihan kosnya, tapi saya tahu persis apa yang saya bayar. Deposit, listrik, air, semuanya sudah ada angkanya sebelum saya datang survei.',
      author: 'Rani Prameswari',
      role: 'Mahasiswa',
      company: 'Depok',
    },
    {
      quote:
        'Dulu saya harus menelepon satu per satu untuk tahu kamar mana yang masih kosong. Sekarang ketersediaannya saya perbarui sekali, dan calon penyewa melihat hal yang sama.',
      author: 'Hendra Wijaya',
      role: 'Pemilik kos',
      company: 'Yogyakarta',
    },
    {
      quote:
        'Jarak ke kampus dihitung dari titik yang sebenarnya, jadi saya tidak lagi menyewa tempat yang di iklan katanya "dekat", ternyata 40 menit naik motor.',
      author: 'Bagas Nugroho',
      role: 'Mahasiswa',
      company: 'Bandung',
    },
    {
      quote:
        'Laporan kondisi kamar saat masuk dan keluar itu yang paling menolong. Tidak ada lagi perdebatan soal goresan meja yang sebenarnya sudah ada sejak awal.',
      author: 'Sinta Maharani',
      role: 'Penyewa',
      company: 'Jakarta Selatan',
    },
  ],
  testimonialCarousel: {
    groupLabel: 'Testimoni penghuni dan pemilik',
    previous: 'Testimoni sebelumnya',
    next: 'Testimoni berikutnya',
  },
  statsSection: {
    eyebrow: 'Terbuka',
    title: 'Angkanya berasal dari cara kerja, bukan dari klaim.',
    description:
      'Bobot rekomendasi, rentang proyeksi biaya, dan tingkat kepercayaan informasi semuanya bisa Anda periksa sendiri di dalam produk.',
    quote:
      'Kami lebih memilih menyampaikan apa yang belum diketahui daripada menampilkan angka yang terlihat pasti padahal belum dikonfirmasi.',
    principleName: 'Prinsip HuniKos',
    principleTagline: 'Transparansi sebelum persuasi',
  },
  landingStats: [
    {
      value: '35%',
      label: 'bobot anggaran di KosMatch',
      detail: 'Anggaran adalah faktor terbesar, tapi bukan satu-satunya yang menentukan skor.',
    },
    {
      value: '30%',
      label: 'bobot lokasi di KosMatch',
      detail: 'Jarak ke kampus atau kantor dihitung dari koordinat properti, bukan dari judul iklan.',
    },
    {
      value: '12',
      label: 'bulan proyeksi biaya',
      detail: 'Simulasi Biaya menampilkan biaya masuk, bulanan, 3, 6, dan 12 bulan sekaligus.',
    },
    {
      value: '3',
      label: 'tingkat Cost Confidence',
      detail: 'Biaya lengkap, sebagian, atau perlu konfirmasi, selalu ditampilkan apa adanya.',
    },
  ],
  trustPoints: [
    {
      title: 'Pemilik dan properti diverifikasi',
      text: 'Properti hanya tampil setelah melalui pemeriksaan admin. Status verifikasi selalu ditampilkan apa adanya.',
    },
    {
      title: 'Informasi kedaluwarsa ditandai',
      text: 'Bila pemilik lama tidak memperbarui ketersediaan, kamar tidak ditampilkan sebagai tersedia secara pasti dan Anda diberi tahu kapan terakhir dikonfirmasi.',
    },
    {
      title: 'Pembayaran diproses penyedia resmi',
      text: 'Transaksi pembayaran diproses penyedia pembayaran (Midtrans). Kami tidak menahan dana sewa dan tidak menggantikan peran penyedia.',
    },
    {
      title: 'Kami tidak menebak, kami mencatat',
      text: 'Ulasan hanya dari penyewa yang punya transaksi sah. Kami memisahkan informasi terkonfirmasi, informasi dari pemilik, dan informasi perkiraan.',
    },
  ],
  solutionsSection: {
    eyebrow: 'Tiga alat',
    title: 'Cocok. Terhitung. Terjangkau.',
    accent: 'Tiga pertanyaan, satu alur.',
    intro:
      'HuniKos menggantikan tumpukan tangkapan layar, pesan WhatsApp yang tercecer, dan angka yang dihitung ulang di catatan pribadi. Setiap alat menjawab satu pertanyaan, lalu menyerahkan jawabannya ke alat berikutnya.',
    scrollHint: 'Gulir untuk mengikuti alurnya',
    appliesToAll: 'Berlaku di semua alat',
    stageNotes: ['Menyaring pilihan', 'Menghitung biaya', 'Mengukur jarak'],
    stageFooters: [
      {
        strong: 'Lalu Simulasi Biaya.',
        text: 'Pilihan yang tersaring dihitung biaya totalnya.',
      },
      {
        strong: 'Lalu Rute & Sekitar.',
        text: 'Angka biaya dilengkapi jarak dan waktu tempuh.',
      },
      {
        strong: 'Kembali ke KosMatch.',
        text: 'Setiap kos yang Anda buka membuat rekomendasi berikutnya lebih tepat.',
      },
    ],
  },
  solutionStages: [
    {
      label: 'KosMatch',
      title: 'Rekomendasi yang alasannya bisa Anda periksa.',
      text: 'Masukkan anggaran, lokasi tujuan, dan fasilitas yang dibutuhkan. Setiap skor dipecah menjadi empat faktor berbobot, tidak ada angka misterius di baliknya.',
      bullets: [
        'Kategori Best Overall, Best Budget, Best Location, Best Facilities',
        'Skor adalah estimasi kecocokan, bukan jaminan kualitas',
        'Bukan disebut AI, ini algoritma pembobotan yang bisa Anda periksa',
      ],
    },
    {
      label: 'Simulasi Biaya',
      title: 'Total biaya, bukan hanya harga sewa.',
      text: 'Deposit, listrik, air, internet, dan biaya lain dihitung sejak awal, lalu dipisahkan mana yang sudah dikonfirmasi dan mana yang masih perkiraan.',
      bullets: [
        'Estimasi biaya masuk, bulanan, 3, 6, dan 12 bulan',
        'Label Cost Confidence: lengkap, sebagian, atau perlu konfirmasi',
        'Komponen yang belum dikonfirmasi selalu ditampilkan terbuka',
      ],
    },
    {
      label: 'Rute & Sekitar',
      title: 'Tahu jaraknya sebelum berangkat survei.',
      text: 'Jarak dan estimasi waktu tempuh ke kampus, kantor, stasiun, atau terminal, plus tempat penting di sekitar kos yang membuat hidup sehari-hari lebih mudah.',
      bullets: [
        'Koordinat properti tersimpan di database',
        'Jarak dihitung dari lokasi kos ke tujuan pilihan Anda',
        'Dukungan peta siap dikonfigurasi bila API key tersedia',
      ],
    },
  ],
  underneath: [
    {
      title: 'Ketersediaan dikonfirmasi pemilik',
      text: 'Kami menampilkan kapan terakhir pemilik memperbarui, dan menandai kamar yang sudah lama tidak dicek.',
    },
    {
      title: 'Properti lolos verifikasi admin',
      text: 'Properti baru tampil setelah diperiksa. Status verifikasi ditampilkan apa adanya, termasuk yang tertunda.',
    },
    {
      title: 'Pembayaran lewat penyedia resmi',
      text: 'Transaksi diproses penyedia pembayaran, bukan ditahan platform. Kami tidak menggantikan peran mereka.',
    },
  ],
  matchVisual: {
    eyebrow: 'KosMatch',
    name: 'Kos Melati, Sleman',
    scoreLabel: 'skor',
    weightScore: 'bobot {weight}% · skor {score}',
    footer: 'Skor adalah estimasi kecocokan berdasarkan bobot di atas, bukan jaminan kualitas kos.',
  },
  matchDemo: [
    { label: 'Anggaran', weight: 35, score: 92 },
    { label: 'Lokasi', weight: 30, score: 78 },
    { label: 'Fasilitas', weight: 20, score: 85 },
    { label: 'Preferensi kamar', weight: 15, score: 70 },
  ],
  costVisual: {
    eyebrow: 'Simulasi Biaya',
    partialBadge: 'Biaya sebagian',
    perMonth: 'Per bulan',
    upfront: 'Biaya masuk',
  },
  costDemo: {
    name: 'Kos Melati, Sleman',
    rent: 1_450_000,
    deposit: 1_450_000,
    rows: [
      { label: 'Sewa kamar', amount: 1_450_000, note: 'dikonfirmasi pemilik', confirmed: true },
      { label: 'Listrik', amount: 120_000, note: 'estimasi pemakaian 30 kWh', confirmed: false },
      { label: 'Air', amount: 50_000, note: 'dikonfirmasi pemilik', confirmed: true },
      { label: 'Internet', amount: 100_000, note: 'termasuk Wi-Fi 30 Mbps', confirmed: true },
      { label: 'Kebersihan', amount: 40_000, note: 'dikonfirmasi pemilik', confirmed: true },
    ],
  },
  routeVisual: {
    eyebrow: 'Rute & Sekitar',
    fromName: 'Dari Kos Melati',
    distanceLine: '{distance} · sekitar {time}',
    footer: 'Estimasi waktu dapat berubah tergantung lalu lintas dan moda transportasi yang Anda pakai.',
  },
  routeDemo: [
    { label: 'Kampus UGM', distance: '1,8 km', time: '7 menit' },
    { label: 'Stasiun Yogyakarta', distance: '4,2 km', time: '14 menit' },
    { label: 'Minimarket 24 jam', distance: '250 m', time: '4 menit' },
  ],
  howItWorks: {
    eyebrow: 'Cara kerja',
    title: 'Dari pencarian sampai kunci di tangan.',
    description:
      'Empat langkah, masing-masing meninggalkan catatan yang bisa Anda buka kembali, termasuk dokumentasi kondisi kamar saat masuk dan keluar.',
    stepWhen: {
      '01': 'Hari ini',
      '02': 'Saat memilih',
      '03': 'Saat survei',
      '04': 'Saat masuk',
    } as Record<string, string>,
    passportStrong: 'Room Passport tersimpan.',
    passportText:
      'Kondisi kamar terdokumentasi dan disetujui kedua pihak, jadi tidak ada yang perlu diperdebatkan di akhir masa sewa.',
  },
  steps: [
    {
      number: '01',
      title: 'Cari dan saring',
      text: 'Mulai dari kota, kampus, atau anggaran Anda. Setiap filter benar-benar diterapkan pada pencarian, dan hasilnya bisa dibagikan lewat URL.',
    },
    {
      number: '02',
      title: 'Bandingkan dengan angka',
      text: 'Buka Simulasi Biaya pada tiap kos, bandingkan biaya total dan label kepercayaannya, lalu simpan yang paling masuk akal.',
    },
    {
      number: '03',
      title: 'Survei dengan panduan',
      text: 'Datang membawa daftar periksa: kebersihan, ventilasi, keamanan, sampai biaya tambahan. Catat temuan Anda langsung di platform.',
    },
    {
      number: '04',
      title: 'Masuk dengan tenang',
      text: 'Sebelum check-in, kondisi kamar didokumentasikan foto dan catatan. Pihak pemilik dan penghuni menyetujuinya bersama.',
    },
  ],
  manifesto: {
    eyebrow: 'Kenapa HuniKos',
    progressLabel: 'Informasi terbuka',
    tokens: [
      { word: 'Mencari', accent: false },
      { word: 'kos', accent: false },
      { word: 'jarang', accent: false },
      { word: 'soal', accent: false },
      { word: 'kurang', accent: false },
      { word: 'pilihan.', accent: false },
      { word: 'Sering', accent: true, pill: '/images/kos-2.jpg' },
      { word: 'soal', accent: false },
      { word: 'kurang', accent: false },
      { word: 'kejelasan:', accent: true },
      { word: 'berapa', accent: false },
      { word: 'total', accent: false },
      { word: 'biayanya,', accent: false },
      { word: 'berapa', accent: false },
      { word: 'jauh', accent: false, pill: '/images/kos-4.jpg' },
      { word: 'jaraknya,', accent: false },
      { word: 'dan', accent: false },
      { word: 'kapan', accent: false },
      { word: 'kamarnya', accent: false },
      { word: 'benar-benar', accent: false, pill: '/images/kos-5.jpg' },
      { word: 'tersedia.', accent: true },
    ],
  },
  locationsSection: {
    eyebrow: 'Lokasi',
    title: 'Mulai dari kawasan yang dekat dengan keseharian Anda.',
    description:
      'Setiap kota punya karakter dan hasil pencariannya sendiri, dari kawasan kampus sampai koridor perkantoran. Masuk dengan akun Anda untuk membukanya.',
    cta: 'Mulai cari kos',
  },
  locations: [
    {
      area: 'Kebayoran Baru',
      description:
        'Kos di sekitar Kebayoran Baru, dekat perkantoran dan akses MRT untuk mobilitas harian yang lebih singkat.',
      imageAlt: 'Kamar kos modern dengan tempat tidur besar dan lemari kayu di Jakarta Selatan',
    },
    {
      area: 'Coblong, dekat kampus',
      description:
        'Kawasan Coblong yang dekat kampus, dengan udara sejuk dan banyak tempat makan serta ruang kreatif di sekitarnya.',
      imageAlt: 'Kamar kos bernuansa biru dengan meja belajar di Bandung',
    },
    {
      area: 'Sleman, Jalan Kaliurang',
      description:
        'Sepanjang Sleman dan Kaliurang, dekat kampus, warung mahasiswa, dan akses menuju pusat kota.',
      imageAlt: 'Kamar kos dengan lampu hangat dan jendela kayu di Yogyakarta',
    },
    {
      area: 'Gubeng, dekat stasiun',
      description:
        'Sekitar Gubeng dan stasiun, praktis untuk perjalanan kerja maupun pulang kampung tanpa macet berlarut.',
      imageAlt: 'Kamar kos bergaya loft dengan pencahayaan hangat di Surabaya',
    },
    {
      area: 'Lowokwaru, kawasan kampus',
      description:
        'Lowokwaru yang teduh, dekat kampus dan kafe, cocok untuk mahasiswa yang ingin tinggal dekat kegiatan harian.',
      imageAlt: 'Kamar kos dengan lampu tidur dan selimut tebal di Malang',
    },
    {
      area: 'Beji, dekat UI',
      description:
        'Beji yang dekat UI dan akses KRL, dengan kebutuhan harian yang bisa dijangkau tanpa perjalanan jauh.',
      imageAlt: 'Kamar kos dengan lemari kayu dan tempat tidur putih di Depok',
    },
  ],
  platformSection: {
    eyebrow: 'Platform',
    title: 'Satu tempat untuk semua pertanyaan sebelum menyewa.',
    description:
      'Kecocokan, biaya total, dan jarak disusun berdampingan, sehingga keputusan diambil dengan angka yang sama, bukan dari ingatan atau kira-kira.',
  },
  platformCapabilities: [
    {
      title: 'Angka pasti dan angka perkiraan dipisah',
      text: 'Biaya yang sudah dikonfirmasi pemilik ditandai hijau; yang masih perkiraan diberi keterangan sumbernya.',
    },
    {
      title: 'Proyeksi sampai 12 bulan',
      text: 'Biaya masuk, bulanan, 3, 6, dan 12 bulan dihitung bersamaan, lengkap dengan rumus yang dipakai.',
    },
    {
      title: 'Tak ada biaya yang disembunyikan',
      text: 'Komponen yang belum diketahui ditampilkan terbuka sebagai daftar pertanyaan untuk survei.',
    },
  ],
  searchPreview: {
    ariaLabel:
      'Pratinjau layar pencarian: tiga kos di Sleman dengan skor kecocokan dan label kepercayaan biaya. Angka pada pratinjau ini hanya ilustrasi.',
    filterLabel: 'Saring',
    resultsTitle: 'Hasil pencarian',
    matching: '{total} kos terverifikasi cocok',
    perMonth: '/bulan',
    disclaimer: 'Angka pada pratinjau ini hanya ilustrasi tampilan. Hasil sungguhan diambil dari data properti terverifikasi.',
    keywords: 'kos putri',
    city: 'Sleman',
    total: 128,
    results: [
      {
        name: 'Kos Melati Putri',
        area: 'Sleman · 1,8 km ke UGM',
        price: 1_450_000,
        match: 92,
        confidenceKey: 'COMPLETE',
        confidenceLabel: 'Biaya lengkap',
        available: '3 dari 8 kamar tersedia',
        facilities: ['Wi-Fi', 'AC', 'Kamar mandi dalam'],
      },
      {
        name: 'Kos Wijaya Kusuma',
        area: 'Sleman · 2,4 km ke UGM',
        price: 1_250_000,
        match: 85,
        confidenceKey: 'PARTIAL',
        confidenceLabel: 'Biaya sebagian',
        available: '1 dari 12 kamar tersedia',
        facilities: ['Wi-Fi', 'Kasur', 'Parkir motor'],
      },
      {
        name: 'Kos Amanah Putri',
        area: 'Sleman · 3,1 km ke UGM',
        price: 1_100_000,
        match: 78,
        confidenceKey: 'NEEDS_CONFIRMATION',
        confidenceLabel: 'Perlu konfirmasi',
        available: 'Ketersediaan perlu dicek pemilik',
        facilities: ['Wi-Fi', 'Lemari', 'Dapur bersama'],
      },
    ],
  },
  benefitsSection: {
    eyebrow: 'Manfaat',
    tenantEyebrow: 'Untuk pencari kos',
    tenantSub: 'Informasi lengkap sebelum memesan.',
    tenantTitle: 'Keputusan yang tidak perlu ditebak',
    tenantCta: 'Mulai cari kos',
    ownerEyebrow: 'Untuk pemilik kos',
    ownerSub: 'Satu dashboard untuk operasional harian.',
    ownerTitle: 'Alat kerja yang rapi, bukan tumpukan chat',
    ownerCta: 'Daftar sebagai pemilik',
  },
  benefits: {
    title: 'Satu platform, dua sisi yang sama-sama untung.',
    description:
      'Pencari kos mendapat informasi yang utuh; pemilik kos mendapat alat kerja yang rapi. Kejujuran informasi menguntungkan keduanya.',
    tenant: [
      'Tahu estimasi seluruh biaya sebelum memesan',
      'Membandingkan beberapa kos dengan ukuran yang sama',
      'Memahami jarak dan akses ke kampus atau kantor',
      'Panduan dan daftar periksa saat survei kos',
      'Dokumentasi kondisi kamar saat masuk dan keluar',
    ],
    owner: [
      'Kelola properti, kamar, dan ketersediaan dalam satu dashboard',
      'Terima dan proses permintaan sewa dengan status yang jelas',
      'Kelola tagihan, pembayaran, dan laporan keuangan sederhana',
      'Tangani laporan kerusakan beserta riwayat penanganannya',
      'Tampilkan biaya secara transparan untuk membangun kepercayaan',
    ],
  },
  cta: {
    title: 'Mulai dari angka yang jelas, bukan dari kira-kira.',
    description:
      'Cari kos, bandingkan biaya totalnya, lalu datang survei membawa daftar pertanyaan yang tepat. Gratis untuk pencari kos.',
    primary: 'Cari kos sekarang',
    owner: 'Daftar sebagai pemilik',
  },
  areasMarquee: {
    title: 'Kawasan yang paling sering dicari, masuk dulu untuk membuka hasil pencariannya',
  },
  faqSection: {
    eyebrow: 'Tanya jawab',
    title: 'Pertanyaan yang paling sering muncul.',
    description: 'Termasuk bagian yang tidak menyenangkan: apa yang belum pasti, dan apa yang memang tidak kami jamin.',
    cta: 'Mulai cari kos sekarang',
  },
  faqs: [
    {
      question: 'Apakah mencari kos di sini gratis?',
      answer:
        'Ya. Mencari, membandingkan, dan menyimpan pencarian kos gratis untuk pencari kos. Biaya hanya berlaku pada transaksi sewa yang Anda sepakati dengan pemilik.',
    },
    {
      question: 'Apa itu Cost Confidence?',
      answer:
        'Label yang menunjukkan seberapa lengkap rincian biaya dari pemilik. "Biaya lengkap" berarti komponen utama sudah tersedia; "Perlu konfirmasi" berarti ada komponen penting yang belum dikonfirmasi dan sebaiknya ditanyakan langsung saat survei.',
    },
    {
      question: 'Apakah estimasi biaya bisa berubah?',
      answer:
        'Bisa. Biaya variabel seperti listrik dan air diberi label estimasi karena pemakaian setiap penghuni berbeda. Nilai yang dikonfirmasi pemilik ditandai, dan biaya yang belum diketahui tidak pernah kami simpulkan sebagai angka pasti.',
    },
    {
      question: 'Bagaimana cara survei kos dengan terstruktur?',
      answer:
        'Gunakan fitur pendamping survei: tambahkan kos ke daftar kunjungan, bawa daftar periksa kondisi kamar, fasilitas, lingkungan, dan biaya, lalu catat temuan beserta foto. Catatan ini milik Anda dan bukan hasil inspeksi resmi platform.',
    },
    {
      question: 'Seberapa akurat ketersediaan kamar?',
      answer:
        'Ketersediaan diperbarui oleh pemilik dan kami menampilkan kapan terakhir dikonfirmasi. Bila sudah lama tidak diperbarui, status ditandai perlu konfirmasi ulang, dan kami tidak menampilkan kamar sebagai tersedia secara pasti.',
    },
    {
      question: 'Apa itu Room Passport?',
      answer:
        'Dokumentasi kondisi kamar yang dibuat saat masuk dan keluar masa sewa, lengkap dengan foto dan catatan kerusakan yang sudah ada. Kedua pihak dapat menyetujui laporan. Dokumen ini membantu mengurangi kesalahpahaman, bukan penentu otomatis siapa yang bersalah.',
    },
  ],
  houseSection: {
    eyebrow: 'Tampilan 3D',
    title: 'Lihat bangunannya dari segala sisi, bukan hanya dari satu foto.',
    description:
      'Foto pemasaran selalu diambil dari sudut terbaiknya. Putar model ini untuk melihat bentuk atap, sisi samping, dan bagian belakang yang jarang masuk daftar, hal yang biasanya baru ketahuan saat Anda tiba di lokasi.',
    note: 'Model ini gambaran umum bangunan kos, bukan properti tertentu. Data tiap kos tetap berasal dari informasi yang dikonfirmasi pemiliknya.',
  },
  houseViewer: {
    imageAlt: 'Rumah kos berlantai satu dengan panel surya di atapnya, terlihat dari halaman depan',
    roleDescription: 'tampilan 3D',
    label: 'Model rumah kos, seret untuk memutarnya atau pakai tombol panah',
    dragHint: 'Seret untuk memutar',
    chooseSideLabel: 'Pilih sisi yang ingin dilihat',
    views: {
      depan: {
        label: 'Depan',
        caption: 'Fasad depan: pintu masuk, teras kecil, dan jendela kamar yang menghadap jalan.',
      },
      samping: {
        label: 'Samping',
        caption: 'Dari samping, kedalaman bangunan dan jendela kamar di sisinya terlihat utuh.',
      },
      belakang: {
        label: 'Belakang',
        caption: 'Sisi belakang biasanya dipakai untuk jemuran dan ventilasi dapur bersama.',
      },
      atas: {
        label: 'Atas',
        caption: 'Dari atas, bentuk atap dan luasan bangunan terbaca dalam satu pandangan.',
      },
    },
  },
}

export type LandingDictionary = typeof idLanding

const enLanding: LandingDictionary = {
  testimonialSection: {
    eyebrow: 'In tenants’ and owners’ words',
    title: 'What they found once kos information was out in the open.',
    description: 'The quotes below are examples from the platform’s demo data, not real user reviews.',
  },
  testimonials: [
    {
      quote:
        'What changed wasn’t the choice of kos — it’s that I knew exactly what I was paying for. Deposit, electricity, water, everything had a figure before I came to look.',
      author: 'Rani Prameswari',
      role: 'Student',
      company: 'Depok',
    },
    {
      quote:
        'I used to have to call around one by one to find out which rooms were still empty. Now I update availability once, and prospective tenants see the same thing.',
      author: 'Hendra Wijaya',
      role: 'Kos owner',
      company: 'Yogyakarta',
    },
    {
      quote:
        'The distance to campus is calculated from the actual point, so I no longer rent a place advertised as "nearby" that turns out to be a 40-minute motorbike ride away.',
      author: 'Bagas Nugroho',
      role: 'Student',
      company: 'Bandung',
    },
    {
      quote:
        'The room condition report at move-in and move-out helped the most. No more arguments over a desk scratch that was actually there from the start.',
      author: 'Sinta Maharani',
      role: 'Tenant',
      company: 'Jakarta Selatan',
    },
  ],
  testimonialCarousel: {
    groupLabel: 'Tenant and owner testimonials',
    previous: 'Previous testimonial',
    next: 'Next testimonial',
  },
  statsSection: {
    eyebrow: 'Out in the open',
    title: 'The numbers come from how it works, not from claims.',
    description:
      'Recommendation weights, cost projection ranges, and information confidence levels can all be checked by you inside the product.',
    quote:
      'We would rather tell you what is not yet known than show a figure that looks certain when it has not been confirmed.',
    principleName: 'The HuniKos principle',
    principleTagline: 'Transparency before persuasion',
  },
  landingStats: [
    {
      value: '35%',
      label: 'budget weight in KosMatch',
      detail: 'Budget is the biggest factor, but not the only one that shapes the score.',
    },
    {
      value: '30%',
      label: 'location weight in KosMatch',
      detail: 'Distance to campus or work is calculated from the property’s coordinates, not from ad headlines.',
    },
    {
      value: '12',
      label: 'months of cost projection',
      detail: 'The Cost Simulator shows move-in, monthly, and 3, 6, and 12-month costs all at once.',
    },
    {
      value: '3',
      label: 'Cost Confidence levels',
      detail: 'Full, partial, or needs confirmation — always shown exactly as it is.',
    },
  ],
  trustPoints: [
    {
      title: 'Owners and properties are verified',
      text: 'A property only appears after passing an admin check. Verification status is always shown as it is.',
    },
    {
      title: 'Stale information is flagged',
      text: 'If an owner has not updated availability for a long time, the room is not shown as definitely available, and you are told when it was last confirmed.',
    },
    {
      title: 'Payments go through an official provider',
      text: 'Payment transactions are processed by a payment provider (Midtrans). We do not hold rent funds and do not replace the provider’s role.',
    },
    {
      title: 'We don’t guess, we record',
      text: 'Reviews come only from tenants with a valid transaction. We separate confirmed information, owner-provided information, and estimates.',
    },
  ],
  solutionsSection: {
    eyebrow: 'Three tools',
    title: 'A fit. Counted. Affordable.',
    accent: 'Three questions, one flow.',
    intro:
      'HuniKos replaces piles of screenshots, scattered WhatsApp messages, and figures recalculated in private notes. Each tool answers one question, then hands its answer to the next tool.',
    scrollHint: 'Scroll to follow the flow',
    appliesToAll: 'Applies across all tools',
    stageNotes: ['Filtering options', 'Calculating costs', 'Measuring distance'],
    stageFooters: [
      {
        strong: 'Then the Cost Simulator.',
        text: 'The shortlisted options get their total cost calculated.',
      },
      {
        strong: 'Then Routes & Surroundings.',
        text: 'Cost figures are completed with distance and travel time.',
      },
      {
        strong: 'Back to KosMatch.',
        text: 'Every kos you open makes the next recommendation more accurate.',
      },
    ],
  },
  solutionStages: [
    {
      label: 'KosMatch',
      title: 'Recommendations whose reasoning you can check.',
      text: 'Enter your budget, destination location, and the facilities you need. Every score is broken into four weighted factors — no mystery number behind it.',
      bullets: [
        'Best Overall, Best Budget, Best Location, and Best Facilities categories',
        'The score is an estimate of fit, not a guarantee of quality',
        'Not called AI — this is a weighting algorithm you can inspect',
      ],
    },
    {
      label: 'Cost Simulator',
      title: 'Total cost, not just the rent.',
      text: 'Deposit, electricity, water, internet, and other charges are calculated from the start, then separated into what is confirmed and what is still an estimate.',
      bullets: [
        'Estimated move-in, monthly, and 3, 6, and 12-month costs',
        'Cost Confidence labels: full, partial, or needs confirmation',
        'Unconfirmed components are always shown openly',
      ],
    },
    {
      label: 'Routes & Surroundings',
      title: 'Know the distance before you set off to look.',
      text: 'Distance and estimated travel time to campus, work, a station, or a terminal, plus the important places around the kos that make daily life easier.',
      bullets: [
        'Property coordinates are stored in the database',
        'Distance is calculated from the kos to your chosen destination',
        'Map support ready to configure when an API key is available',
      ],
    },
  ],
  underneath: [
    {
      title: 'Availability confirmed by the owner',
      text: 'We show when the owner last updated it, and flag rooms that have not been checked in a long time.',
    },
    {
      title: 'Properties pass admin verification',
      text: 'A property only appears after it has been checked. Verification status is shown as it is, including when it is pending.',
    },
    {
      title: 'Payments via an official provider',
      text: 'Transactions are processed by a payment provider, not held by the platform. We do not replace their role.',
    },
  ],
  matchVisual: {
    eyebrow: 'KosMatch',
    name: 'Kos Melati, Sleman',
    scoreLabel: 'score',
    weightScore: 'weight {weight}% · score {score}',
    footer: 'The score is an estimate of fit based on the weights above, not a guarantee of kos quality.',
  },
  matchDemo: [
    { label: 'Budget', weight: 35, score: 92 },
    { label: 'Location', weight: 30, score: 78 },
    { label: 'Facilities', weight: 20, score: 85 },
    { label: 'Room preference', weight: 15, score: 70 },
  ],
  costVisual: {
    eyebrow: 'Cost Simulator',
    partialBadge: 'Partial costs',
    perMonth: 'Per month',
    upfront: 'Move-in cost',
  },
  costDemo: {
    name: 'Kos Melati, Sleman',
    rent: 1_450_000,
    deposit: 1_450_000,
    rows: [
      { label: 'Room rent', amount: 1_450_000, note: 'confirmed by owner', confirmed: true },
      { label: 'Electricity', amount: 120_000, note: 'estimated usage of 30 kWh', confirmed: false },
      { label: 'Water', amount: 50_000, note: 'confirmed by owner', confirmed: true },
      { label: 'Internet', amount: 100_000, note: 'includes 30 Mbps Wi-Fi', confirmed: true },
      { label: 'Cleaning', amount: 40_000, note: 'confirmed by owner', confirmed: true },
    ],
  },
  routeVisual: {
    eyebrow: 'Routes & Surroundings',
    fromName: 'From Kos Melati',
    distanceLine: '{distance} · about {time}',
    footer: 'Travel time estimates can change depending on traffic and the transport you use.',
  },
  routeDemo: [
    { label: 'UGM Campus', distance: '1.8 km', time: '7 minutes' },
    { label: 'Yogyakarta Station', distance: '4.2 km', time: '14 minutes' },
    { label: '24-hour minimarket', distance: '250 m', time: '4 minutes' },
  ],
  howItWorks: {
    eyebrow: 'How it works',
    title: 'From searching to keys in hand.',
    description:
      'Four steps, each leaving a note you can reopen — including documentation of the room’s condition at move-in and move-out.',
    stepWhen: {
      '01': 'Today',
      '02': 'When choosing',
      '03': 'When visiting',
      '04': 'At move-in',
    },
    passportStrong: 'Your Room Passport is saved.',
    passportText:
      'The room’s condition is documented and agreed by both sides, so there is nothing to argue about at the end of the lease.',
  },
  steps: [
    {
      number: '01',
      title: 'Search and filter',
      text: 'Start from your city, campus, or budget. Every filter is really applied to the search, and results can be shared via the URL.',
    },
    {
      number: '02',
      title: 'Compare by the numbers',
      text: 'Open the Cost Simulator on each kos, compare total costs and their confidence labels, then keep the one that makes most sense.',
    },
    {
      number: '03',
      title: 'Visit with a guide',
      text: 'Arrive with a checklist: cleanliness, ventilation, safety, right through to extra charges. Record your findings right on the platform.',
    },
    {
      number: '04',
      title: 'Move in calmly',
      text: 'Before check-in, the room’s condition is documented with photos and notes. Owner and tenant agree to it together.',
    },
  ],
  manifesto: {
    eyebrow: 'Why HuniKos',
    progressLabel: 'Open information',
    tokens: [
      { word: 'Looking', accent: false },
      { word: 'for', accent: false },
      { word: 'a', accent: false },
      { word: 'kos', accent: false },
      { word: 'is', accent: false },
      { word: 'rarely', accent: false },
      { word: 'about', accent: false },
      { word: 'too', accent: false },
      { word: 'few', accent: false },
      { word: 'choices.', accent: false },
      { word: 'It’s', accent: false },
      { word: 'often', accent: true, pill: '/images/kos-2.jpg' },
      { word: 'about', accent: false },
      { word: 'too', accent: false },
      { word: 'little', accent: false },
      { word: 'clarity:', accent: true },
      { word: 'how', accent: false },
      { word: 'much', accent: false },
      { word: 'the', accent: false },
      { word: 'total', accent: false },
      { word: 'cost', accent: true },
      { word: 'is,', accent: false },
      { word: 'how', accent: false },
      { word: 'far', accent: false, pill: '/images/kos-4.jpg' },
      { word: 'it', accent: false },
      { word: 'is,', accent: false },
      { word: 'and', accent: false },
      { word: 'when', accent: false },
      { word: 'the', accent: false },
      { word: 'room', accent: false },
      { word: 'is', accent: false },
      { word: 'truly', accent: false, pill: '/images/kos-5.jpg' },
      { word: 'available.', accent: true },
    ],
  },
  locationsSection: {
    eyebrow: 'Locations',
    title: 'Start with an area close to your everyday life.',
    description:
      'Every city has its own character and search results, from campus areas to office corridors. Sign in with your account to open them.',
    cta: 'Start finding a kos',
  },
  locations: [
    {
      area: 'Kebayoran Baru',
      description:
        'Kos around Kebayoran Baru, close to offices and MRT access for shorter daily commutes.',
      imageAlt: 'A modern kos room with a large bed and wooden wardrobe in South Jakarta',
    },
    {
      area: 'Coblong, near campus',
      description:
        'The Coblong area near campus, with cool air and plenty of places to eat and creative spaces nearby.',
      imageAlt: 'A blue-toned kos room with a study desk in Bandung',
    },
    {
      area: 'Sleman, Kaliurang Road',
      description:
        'Along Sleman and Kaliurang, close to campus, student food stalls, and the route into the city centre.',
      imageAlt: 'A kos room with warm lamps and wooden windows in Yogyakarta',
    },
    {
      area: 'Gubeng, near the station',
      description:
        'Around Gubeng and the station, practical for work trips and going home without long traffic jams.',
      imageAlt: 'A loft-style kos room with warm lighting in Surabaya',
    },
    {
      area: 'Lowokwaru, campus area',
      description:
        'Shady Lowokwaru, close to campus and cafés — suited to students who want to live near their daily activities.',
      imageAlt: 'A kos room with a bedside lamp and a thick blanket in Malang',
    },
    {
      area: 'Beji, near UI',
      description:
        'Beji near UI and KRL access, with daily needs reachable without a long journey.',
      imageAlt: 'A kos room with a wooden wardrobe and white bed in Depok',
    },
  ],
  platformSection: {
    eyebrow: 'Platform',
    title: 'One place for every question before you rent.',
    description:
      'Fit, total cost, and distance are laid out side by side, so decisions are made on the same figures — not on memory or guesswork.',
  },
  platformCapabilities: [
    {
      title: 'Certain figures and estimates are kept separate',
      text: 'Costs confirmed by the owner are marked green; estimates are labelled with their source.',
    },
    {
      title: 'Projections up to 12 months',
      text: 'Move-in, monthly, and 3, 6, and 12-month costs are calculated together, with the formulas used.',
    },
    {
      title: 'No hidden costs',
      text: 'Unknown components are shown openly as a list of questions for your visit.',
    },
  ],
  searchPreview: {
    ariaLabel:
      'Search screen preview: three kos in Sleman with fit scores and cost confidence labels. Figures in this preview are illustrative only.',
    filterLabel: 'Filter',
    resultsTitle: 'Search results',
    matching: '{total} verified kos match',
    perMonth: '/month',
    disclaimer: 'Figures in this preview are illustrative only. Real results come from verified property data.',
    keywords: 'female-only kos',
    city: 'Sleman',
    total: 128,
    results: [
      {
        name: 'Kos Melati Putri',
        area: 'Sleman · 1.8 km to UGM',
        price: 1_450_000,
        match: 92,
        confidenceKey: 'COMPLETE',
        confidenceLabel: 'Full costs',
        available: '3 of 8 rooms available',
        facilities: ['Wi-Fi', 'AC', 'En-suite bathroom'],
      },
      {
        name: 'Kos Wijaya Kusuma',
        area: 'Sleman · 2.4 km to UGM',
        price: 1_250_000,
        match: 85,
        confidenceKey: 'PARTIAL',
        confidenceLabel: 'Partial costs',
        available: '1 of 12 rooms available',
        facilities: ['Wi-Fi', 'Mattress', 'Motorcycle parking'],
      },
      {
        name: 'Kos Amanah Putri',
        area: 'Sleman · 3.1 km to UGM',
        price: 1_100_000,
        match: 78,
        confidenceKey: 'NEEDS_CONFIRMATION',
        confidenceLabel: 'Needs confirmation',
        available: 'Availability to check with owner',
        facilities: ['Wi-Fi', 'Wardrobe', 'Shared kitchen'],
      },
    ],
  },
  benefitsSection: {
    eyebrow: 'Benefits',
    tenantEyebrow: 'For kos seekers',
    tenantSub: 'Complete information before you book.',
    tenantTitle: 'Decisions you don’t have to guess at',
    tenantCta: 'Start finding a kos',
    ownerEyebrow: 'For kos owners',
    ownerSub: 'One dashboard for daily operations.',
    ownerTitle: 'Tidy work tools, not a pile of chats',
    ownerCta: 'Register as an owner',
  },
  benefits: {
    title: 'One platform, both sides better off.',
    description:
      'Kos seekers get the full picture; owners get tidy tools for the job. Honest information benefits both.',
    tenant: [
      'Know the estimated total cost before booking',
      'Compare several kos on the same yardstick',
      'Understand distance and access to campus or work',
      'Guidance and a checklist when viewing a kos',
      'Room condition documentation at move-in and move-out',
    ],
    owner: [
      'Manage properties, rooms, and availability in one dashboard',
      'Receive and process rental requests with clear statuses',
      'Manage bills, payments, and simple financial reports',
      'Handle damage reports with their handling history',
      'Show costs transparently to build trust',
    ],
  },
  cta: {
    title: 'Start from clear figures, not guesswork.',
    description:
      'Find a kos, compare its total cost, then visit with the right list of questions. Free for kos seekers.',
    primary: 'Find a kos now',
    owner: 'Register as an owner',
  },
  areasMarquee: {
    title: 'The most-searched areas — sign in first to open their search results',
  },
  faqSection: {
    eyebrow: 'FAQ',
    title: 'The questions that come up most often.',
    description: 'Including the unpleasant parts: what is still uncertain, and what we simply do not guarantee.',
    cta: 'Start finding a kos now',
  },
  faqs: [
    {
      question: 'Is searching for a kos here free?',
      answer:
        'Yes. Searching, comparing, and saving kos listings is free for kos seekers. Charges only apply to a rental transaction you agree with the owner.',
    },
    {
      question: 'What is Cost Confidence?',
      answer:
        'A label showing how complete the cost breakdown from the owner is. "Full costs" means the main components are available; "Needs confirmation" means an important component has not been confirmed yet and is best asked about directly during a visit.',
    },
    {
      question: 'Can cost estimates change?',
      answer:
        'Yes. Variable costs like electricity and water are labelled as estimates because every tenant’s usage differs. Values confirmed by the owner are marked, and unknown costs are never presented as certain figures.',
    },
    {
      question: 'How do I view a kos in a structured way?',
      answer:
        'Use the visit companion features: add the kos to your visiting list, bring a checklist covering room condition, facilities, surroundings, and costs, then record your findings with photos. These notes are yours — they are not an official platform inspection.',
    },
    {
      question: 'How accurate is room availability?',
      answer:
        'Availability is updated by the owner and we show when it was last confirmed. If it has not been updated for a long time, the status is flagged as needing re-confirmation, and we do not show the room as definitely available.',
    },
    {
      question: 'What is a Room Passport?',
      answer:
        'Documentation of a room’s condition made at move-in and move-out of a lease, complete with photos and notes on pre-existing damage. Both sides can agree to the report. It helps reduce misunderstandings; it does not automatically decide who is at fault.',
    },
  ],
  houseSection: {
    eyebrow: '3D view',
    title: 'See the building from every side, not just one photo.',
    description:
      'Marketing photos are always taken from the best angle. Rotate this model to see the roof shape, sides, and back that rarely make the listing — the things you usually only discover when you arrive.',
    note: 'This model is a general impression of a kos building, not a specific property. Each kos’s data still comes from information confirmed by its owner.',
  },
  houseViewer: {
    imageAlt: 'A one-storey kos house with solar panels on the roof, seen from the front yard',
    roleDescription: '3D view',
    label: 'Kos house model — drag to rotate it, or use the arrow keys',
    dragHint: 'Drag to rotate',
    chooseSideLabel: 'Choose the side you want to see',
    views: {
      depan: {
        label: 'Front',
        caption: 'Front facade: entrance, small porch, and room windows facing the street.',
      },
      samping: {
        label: 'Side',
        caption: 'From the side, the building’s depth and its side room windows are fully visible.',
      },
      belakang: {
        label: 'Back',
        caption: 'The back side is usually used for laundry drying and shared kitchen ventilation.',
      },
      atas: {
        label: 'Top',
        caption: 'From above, the roof shape and building footprint read in a single view.',
      },
    },
  },
}

export const landingDict: Record<Locale, LandingDictionary> = { id: idLanding, en: enLanding }
