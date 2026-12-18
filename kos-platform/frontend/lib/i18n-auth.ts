/**
 * Kamus dwi-bahasa untuk permukaan autentikasi: masuk, daftar, lupa sandi,
 * sandi baru, dan verifikasi email.
 *
 * Dipisah dari `lib/i18n.ts` mengikuti pola kamus fondasi yang sudah ada:
 * kamus Indonesia adalah bentuknya (`typeof idAuth`), dan kamus Inggris
 * ditandai `Record<Locale, typeof idAuth>` lewat anotasi di bawah, jadi
 * kunci yang belum diterjemahkan gagal di type-check, bukan tampil campur
 * bahasa.
 *
 * Hanya teks milik frontend yang masuk sini. Pesan galat dari API backend
 * (tetap berbahasa Indonesia) ditampilkan apa adanya oleh formulirnya dan
 * tidak diterjemahkan di sini. Nama akun demo dan contoh alamat adalah
 * nama diri / contoh masukan, jadi nilainya sama di kedua bahasa.
 */
import type { Locale } from './i18n'

const idAuth = {
  metadata: {
    loginTitle: 'Masuk',
    loginDescription:
      'Masuk ke HuniKos untuk membuka daftar kos terverifikasi, menyimpan pencarian, dan mengajukan sewa.',
    registerTitle: 'Daftar',
    registerDescription:
      'Buat akun HuniKos untuk mencari kos dengan biaya yang transparan, atau untuk mengelola properti Anda.',
    forgotTitle: 'Lupa sandi',
    forgotDescription:
      'Minta tautan untuk membuat sandi baru bagi akun HuniKos Anda lewat email terdaftar.',
    resetTitle: 'Buat sandi baru',
    resetDescription: 'Buat sandi baru untuk akun HuniKos Anda memakai tautan yang dikirim lewat email.',
    verifyTitle: 'Verifikasi email',
    verifyDescription: 'Pastikan alamat email akun HuniKos Anda supaya pemberitahuan penting sampai.',
  },
  pages: {
    loginImageAlt: 'Rumah masa kini dengan jendela menyala hangat saat senja.',
    loginQuoteText:
      'Yang berubah bukan pilihan kosnya, tapi saya tahu persis apa yang saya bayar. Deposit, listrik, air, semuanya sudah ada angkanya sebelum saya datang survei.',
    loginQuoteRole: 'Mahasiswa',
    registerImageAlt: 'Fasad rumah dengan jendela bercahaya hangat pada dinding bertekstur.',
    registerQuoteText:
      'Dulu saya harus menelepon satu per satu untuk tahu kamar mana yang masih kosong. Sekarang ketersediaannya saya perbarui sekali, dan calon penyewa melihat hal yang sama.',
    registerQuoteRole: 'Pemilik kos',
    forgotImageAlt: 'Vas bunga lili dengan dedaunan hijau di dekat jendela yang terkena cahaya pagi.',
    resetImageAlt: 'Bayangan dedaunan di dinding yang terkena sinar matahari pagi.',
    verifyImageAlt: 'Tanaman hijau di dekat jendela besar dengan pemandangan taman.',
    noAccountYet: 'Belum punya akun?',
    registerNow: 'Daftar sekarang',
    alreadyHaveAccount: 'Sudah punya akun?',
    adminNote: 'Akun admin dibuat tim platform',
    demoQuoteNote: 'Kutipan contoh dari data demo platform.',
  },
  shell: {
    homeAria: 'HuniKos, kembali ke halaman sebelumnya',
    closeAria: 'Tutup dan kembali ke halaman sebelumnya',
  },
  field: {
    showPassword: 'Tampilkan password',
    hidePassword: 'Sembunyikan password',
  },
  common: {
    emailLabel: 'Email',
    emailPlaceholder: 'nama@email.com',
    passwordLabel: 'Password',
    passwordDotsPlaceholder: '••••••••',
    passwordMin8Placeholder: 'Minimal 8 karakter',
    devModeTitle: 'Mode pengembangan',
    devModeText: 'Email tidak dikirim karena kunci penyedia email belum diisi. Tautannya:',
    sending: 'Mengirim…',
    signInHere: 'Masuk di sini',
    signInToAccount: 'Masuk ke akun',
  },
  login: {
    title: 'Masuk ke akun Anda',
    subtitle:
      'Masuk untuk membuka daftar kos terverifikasi, menyimpan kos yang ingin Anda sewa, dan mengajukan sewa.',
    forgotPassword: 'Lupa sandi?',
    success: 'Berhasil masuk. Mengalihkan…',
    processing: 'Memproses…',
    submit: 'Masuk',
    demoTitle: 'Akun demo (data fiktif)',
    demoTenantRole: 'Pencari kos',
    demoOwnerRole: 'Pemilik kos',
  },
  forgot: {
    sentTitle: 'Periksa email Anda',
    sentBeforeEmail: 'Kalau ',
    sentAfterEmail:
      ' terdaftar, kami sudah mengirim tautan untuk membuat sandi baru. Tautannya berlaku 60 menit dan hanya bisa dipakai sekali.',
    backToLogin: 'Kembali ke halaman masuk',
    title: 'Lupa sandi?',
    subtitle: 'Masukkan email akun Anda, kami kirimkan tautan untuk membuat sandi baru.',
    submit: 'Kirim tautan',
    rememberPassword: 'Ingat sandinya?',
  },
  register: {
    successTitle: 'Akun dibuat',
    successBeforeEmail: 'Kami sudah mengirim tautan verifikasi ke ',
    successAfterEmail:
      '. Buka tautannya supaya pemberitahuan booking, tagihan, dan atur ulang sandi sampai ke kotak masuk Anda. Tautannya berlaku 24 jam.',
    kosCreatedTitle: 'Kos pertama Anda sudah terdaftar',
    kosCreatedAfterName:
      ' tersimpan sebagai draf. Setelah masuk, lengkapi kamar, harga, dan fotonya dari halaman Properti, lalu ajukan verifikasi supaya kosnya bisa tampil di pencarian.',
    successNote: 'Belum menerima emailnya? Setelah masuk, halaman profil punya tombol kirim ulang.',
    title: 'Buat akun baru',
    subtitle: 'Pilih peran Anda di bawah ini.',
    roleLegend: 'Saya mendaftar sebagai',
    roles: {
      TENANT: {
        title: 'Saya mencari kos',
        description: 'Cari, bandingkan, dan ajukan sewa kos. Gratis.',
      },
      OWNER: {
        title: 'Saya pemilik kos',
        description: 'Daftarkan kos Anda, kelola kamar, penyewa, dan tagihannya.',
      },
    },
    fullNameLabel: 'Nama lengkap',
    fullNamePlaceholder: 'Nama sesuai identitas',
    passwordRuleLabel: 'Minimal 8 karakter',
    passwordRuleMet: ', terpenuhi',
    passwordRuleNotMet: ', belum terpenuhi',
    ownerKosLegend: 'Kos pertama Anda',
    ownerKosDescription:
      'Cukup data yang menentukan kosnya tampil. Kamar, harga, dan foto dilengkapi setelah masuk, dari halaman Properti.',
    kosNameLabel: 'Nama kos',
    kosNamePlaceholder: 'Mis. Kos Melati Putri',
    addressLabel: 'Alamat',
    addressPlaceholder: 'Jalan, nomor, RT/RW',
    provinceLabel: 'Provinsi',
    provincePlaceholder: 'DKI Jakarta',
    cityLabel: 'Kota',
    cityPlaceholder: 'Jakarta Selatan',
    districtLabel: 'Kecamatan',
    districtPlaceholder: 'Kebayoran Baru',
    kosTypeLabel: 'Jenis kos',
    kosTypes: {
      KOS_PUTRA: 'Kos putra',
      KOS_PUTRI: 'Kos putri',
      KOS_CAMPUR: 'Kos campur',
    },
    tenantAcceptedLabel: 'Penghuni yang diterima',
    tenantPolicies: {
      putra: 'Putra saja',
      putri: 'Putri saja',
      campur: 'Putra dan putri',
    },
    facilitiesLabel: 'Fasilitas yang tersedia (boleh dilewati)',
    facilitiesLoadError:
      'Daftar fasilitas belum bisa dimuat. Anda bisa menambahkannya nanti dari halaman Properti.',
    checkFieldsSuffix: '. Periksa kembali isian di atas.',
    submitting: 'Mendaftarkan…',
    submitTenant: 'Daftar',
    submitOwner: 'Daftar dan simpan kos',
  },
  reset: {
    mismatchError: 'Ulangi sandi dengan isi yang sama',
    incompleteTitle: 'Tautan tidak lengkap',
    incompleteDescription:
      'Halaman ini harus dibuka dari tautan yang kami kirim ke email Anda. Tautannya berisi kode yang dipakai sekali untuk membuat sandi baru.',
    requestNewLink: 'Minta tautan baru',
    title: 'Buat sandi baru',
    subtitle: 'Setelah sandi diganti, semua perangkat yang masih masuk akan diminta masuk ulang.',
    newPasswordLabel: 'Sandi baru',
    repeatPasswordLabel: 'Ulangi sandi baru',
    repeatPasswordPlaceholder: 'Tulis ulang sandi yang sama',
    passwordsMismatch: 'Kedua sandi belum sama.',
    success: 'Sandi diperbarui. Membuka halaman masuk…',
    saving: 'Menyimpan…',
    submit: 'Simpan sandi baru',
  },
  verify: {
    resendFailed: 'Tautan tidak terkirim, coba lagi.',
    checkingTitle: 'Sedang memverifikasi',
    checkingDescription: 'Mohon tunggu sebentar, tautan Anda sedang diperiksa.',
    successTitle: 'Email terverifikasi',
    successDescription:
      'Terima kasih. Alamat email Anda sudah dipastikan, jadi pemberitahuan booking, tagihan, dan atur ulang sandi akan sampai ke kotak masuk Anda.',
    title: 'Verifikasi email',
    defaultDescription:
      'Halaman ini memverifikasi alamat email akun HuniKos. Buka tautan yang kami kirim ke email Anda, atau minta tautan baru di bawah.',
    checkingSession: 'Memeriksa sesi…',
    resent: 'Tautan baru sudah dikirim ke {email}. Tautannya berlaku 24 jam.',
    resendSubmit: 'Kirim tautan verifikasi',
    signInForNewLink: 'Masuk untuk minta tautan baru',
    signInHint:
      'Tautan verifikasi dikirim ke email akun Anda, jadi kami perlu tahu akun mana yang dimaksud. Setelah masuk, halaman profil menyediakan tombol kirim ulang.',
  },
}

const enAuth: typeof idAuth = {
  metadata: {
    loginTitle: 'Sign in',
    loginDescription:
      'Sign in to HuniKos to browse verified kos listings, save searches, and apply to rent.',
    registerTitle: 'Register',
    registerDescription:
      'Create a HuniKos account to search for kos with transparent costs, or to manage your properties.',
    forgotTitle: 'Forgot password',
    forgotDescription:
      'Request a link to create a new password for your HuniKos account via your registered email.',
    resetTitle: 'Create a new password',
    resetDescription: 'Create a new password for your HuniKos account using the link sent by email.',
    verifyTitle: 'Email verification',
    verifyDescription: 'Make sure your HuniKos account email address is correct so important notices reach you.',
  },
  pages: {
    loginImageAlt: 'A modern house with windows glowing warmly at dusk.',
    loginQuoteText:
      'What changed was not which kos I chose, but that I knew exactly what I was paying for. Deposit, electricity, water — every amount was there before I came to visit.',
    loginQuoteRole: 'Student',
    registerImageAlt: 'A house facade with warmly lit windows on a textured wall.',
    registerQuoteText:
      'I used to have to call owners one by one to find out which rooms were still vacant. Now I update availability once, and prospective tenants see the same thing.',
    registerQuoteRole: 'Kos owner',
    forgotImageAlt: 'A vase of lilies with green leaves near a window in morning light.',
    resetImageAlt: 'Shadows of leaves on a wall lit by morning sunlight.',
    verifyImageAlt: 'Green plants near a large window overlooking a garden.',
    noAccountYet: 'No account yet?',
    registerNow: 'Register now',
    alreadyHaveAccount: 'Already have an account?',
    adminNote: 'Admin accounts are created by the platform team',
    demoQuoteNote: 'Sample quote from the platform demo data.',
  },
  shell: {
    homeAria: 'HuniKos, back to the previous page',
    closeAria: 'Close and go back to the previous page',
  },
  field: {
    showPassword: 'Show password',
    hidePassword: 'Hide password',
  },
  common: {
    emailLabel: 'Email',
    emailPlaceholder: 'nama@email.com',
    passwordLabel: 'Password',
    passwordDotsPlaceholder: '••••••••',
    passwordMin8Placeholder: 'At least 8 characters',
    devModeTitle: 'Development mode',
    devModeText: 'The email was not sent because the email provider key is not set. The link is:',
    sending: 'Sending…',
    signInHere: 'Sign in here',
    signInToAccount: 'Sign in to your account',
  },
  login: {
    title: 'Sign in to your account',
    subtitle:
      'Sign in to browse verified kos listings, save the kos you want to rent, and apply to rent.',
    forgotPassword: 'Forgot password?',
    success: 'Signed in. Redirecting…',
    processing: 'Processing…',
    submit: 'Sign in',
    demoTitle: 'Demo accounts (fictional data)',
    demoTenantRole: 'Kos seeker',
    demoOwnerRole: 'Kos owner',
  },
  forgot: {
    sentTitle: 'Check your email',
    sentBeforeEmail: 'If ',
    sentAfterEmail:
      ' is registered, we have sent a link to create a new password. The link is valid for 60 minutes and can be used only once.',
    backToLogin: 'Back to the sign-in page',
    title: 'Forgot password?',
    subtitle: 'Enter your account email and we will send you a link to create a new password.',
    submit: 'Send link',
    rememberPassword: 'Remember your password?',
  },
  register: {
    successTitle: 'Account created',
    successBeforeEmail: 'We have sent a verification link to ',
    successAfterEmail:
      '. Open the link so booking, billing, and password-reset notices reach your inbox. The link is valid for 24 hours.',
    kosCreatedTitle: 'Your first kos is registered',
    kosCreatedAfterName:
      ' is saved as a draft. After signing in, complete its rooms, prices, and photos from the Properties page, then submit it for verification so the kos can appear in search.',
    successNote: 'Still have not received the email? After signing in, the profile page has a resend button.',
    title: 'Create a new account',
    subtitle: 'Choose your role below.',
    roleLegend: 'I am registering as',
    roles: {
      TENANT: {
        title: 'I am looking for a kos',
        description: 'Search, compare, and apply to rent a kos. Free.',
      },
      OWNER: {
        title: 'I own a kos',
        description: 'List your kos and manage its rooms, tenants, and bills.',
      },
    },
    fullNameLabel: 'Full name',
    fullNamePlaceholder: 'Name as on your ID',
    passwordRuleLabel: 'At least 8 characters',
    passwordRuleMet: ', met',
    passwordRuleNotMet: ', not yet met',
    ownerKosLegend: 'Your first kos',
    ownerKosDescription:
      'Only the details that determine how your kos appears. Rooms, prices, and photos are completed after signing in, from the Properties page.',
    kosNameLabel: 'Kos name',
    kosNamePlaceholder: 'E.g. Kos Melati Putri',
    addressLabel: 'Address',
    addressPlaceholder: 'Street, number, RT/RW',
    provinceLabel: 'Province',
    provincePlaceholder: 'DKI Jakarta',
    cityLabel: 'City',
    cityPlaceholder: 'Jakarta Selatan',
    districtLabel: 'District',
    districtPlaceholder: 'Kebayoran Baru',
    kosTypeLabel: 'Kos type',
    kosTypes: {
      KOS_PUTRA: 'Male-only kos',
      KOS_PUTRI: 'Female-only kos',
      KOS_CAMPUR: 'Mixed kos',
    },
    tenantAcceptedLabel: 'Tenants accepted',
    tenantPolicies: {
      putra: 'Male tenants only',
      putri: 'Female tenants only',
      campur: 'Male and female tenants',
    },
    facilitiesLabel: 'Available facilities (optional)',
    facilitiesLoadError:
      'The facilities list could not be loaded. You can add them later from the Properties page.',
    checkFieldsSuffix: '. Please re-check the fields above.',
    submitting: 'Registering…',
    submitTenant: 'Register',
    submitOwner: 'Register and save kos',
  },
  reset: {
    mismatchError: 'Repeat the password exactly',
    incompleteTitle: 'Incomplete link',
    incompleteDescription:
      'This page must be opened from the link we sent to your email. The link contains a one-time code for creating a new password.',
    requestNewLink: 'Request a new link',
    title: 'Create a new password',
    subtitle: 'After the password is changed, all signed-in devices will be asked to sign in again.',
    newPasswordLabel: 'New password',
    repeatPasswordLabel: 'Repeat new password',
    repeatPasswordPlaceholder: 'Re-enter the same password',
    passwordsMismatch: 'The two passwords do not match yet.',
    success: 'Password updated. Opening the sign-in page…',
    saving: 'Saving…',
    submit: 'Save new password',
  },
  verify: {
    resendFailed: 'The link could not be sent, please try again.',
    checkingTitle: 'Verifying',
    checkingDescription: 'Please wait a moment while we check your link.',
    successTitle: 'Email verified',
    successDescription:
      'Thank you. Your email address is confirmed, so booking, billing, and password-reset notices will reach your inbox.',
    title: 'Email verification',
    defaultDescription:
      'This page verifies your HuniKos account email address. Open the link we sent to your email, or request a new link below.',
    checkingSession: 'Checking session…',
    resent: 'A new link has been sent to {email}. The link is valid for 24 hours.',
    resendSubmit: 'Send verification link',
    signInForNewLink: 'Sign in to request a new link',
    signInHint:
      'The verification link is sent to your account email, so we need to know which account it is for. After signing in, the profile page provides a resend button.',
  },
}

export const authDict: Record<Locale, typeof idAuth> = { id: idAuth, en: enAuth }
