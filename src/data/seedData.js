/**
 * seedData.js — Auto-load data awal jika LocalStorage kosong
 *
 * Dipanggil SEKALI di main.jsx saat app pertama load.
 * Cek flag 'lpih_initialized' sebelum mengisi agar tidak overwrite data user.
 *
 * Isi:
 *  - 1 superadmin (superadmin / lpih2026)
 *  - 4 sekolah (TK, SD, SMP, SMA) + 4 admin sekolah
 *  - 12 siswa tersebar di 4 sekolah
 *  - Tagihan 12 bulan per siswa (Juli 2026 – Juni 2027)
 *  - 7 history_spp dengan audit trail
 *  - 3 ppdb pending
 *  - 6 testimoni (2 pending, 4 approved)
 *  - 8 artikel blog (published)
 *  - settings default + syarat pendaftaran
 */

// Password hash: btoa(encodeURIComponent(password + '_lpih_salt'))
// Disamakan dengan hashPassword() di useAdminAuth.js
const hashPwd = (pwd) => btoa(encodeURIComponent(pwd + '_lpih_salt'));

// ─── Admin Users ─────────────────────────────────────────────

const ADMIN_USERS = [
  {
    id: 'adm0',
    nama: 'Super Admin LPIH',
    username: 'superadmin',
    password_hash: hashPwd('lpih2026'),
    role: 'superadmin',
    sekolah_id: null,
    created_at: '2026-01-01',
    created_by: null,
  },
  {
    id: 'adm1',
    nama: 'Ustadzah Rina Maulida',
    username: 'admin.tk',
    password_hash: hashPwd('tkislam2026'),
    role: 'admin_sekolah',
    sekolah_id: 'sch1',
    created_at: '2026-01-05',
    created_by: 'adm0',
  },
  {
    id: 'adm2',
    nama: 'Pak Budi Santoso',
    username: 'admin.sd',
    password_hash: hashPwd('sdintegral2026'),
    role: 'admin_sekolah',
    sekolah_id: 'sch2',
    created_at: '2026-01-05',
    created_by: 'adm0',
  },
  {
    id: 'adm3',
    nama: 'Bu Fatimah Zahra',
    username: 'admin.smp',
    password_hash: hashPwd('smpit2026'),
    role: 'admin_sekolah',
    sekolah_id: 'sch3',
    created_at: '2026-01-05',
    created_by: 'adm0',
  },
  {
    id: 'adm4',
    nama: 'Pak Hendra Kusuma',
    username: 'admin.sma',
    password_hash: hashPwd('smait2026'),
    role: 'admin_sekolah',
    sekolah_id: 'sch4',
    created_at: '2026-01-05',
    created_by: 'adm0',
  },
];

// ─── Sekolah ──────────────────────────────────────────────────

const SEKOLAH = [
  {
    id: 'sch1',
    nama: 'TK Islam Terpadu',
    jenjang: 'TK',
    logo: '',
    foto: '',
    deskripsi: '<p>TK Islam Terpadu Malinau adalah jenjang awal pendidikan Yayasan LPIH yang berfokus pada pembentukan karakter Islami dan kecerdasan dasar anak usia dini. Dengan metode bermain sambil belajar, kami memastikan setiap anak tumbuh dengan bahagia, percaya diri, dan berpondasi agama yang kuat.</p><p>Program unggulan kami meliputi hafalan doa harian, pengenalan huruf hijaiyah, dan pengembangan motorik halus melalui kegiatan seni kreatif.</p>',
    no_admin_wa: '6281234560001',
  },
  {
    id: 'sch2',
    nama: 'SD Integral Malinau',
    jenjang: 'SD',
    logo: '',
    foto: '',
    deskripsi: '<p>SD Integral Malinau menyelenggarakan pendidikan dasar 6 tahun yang mengintegrasikan kurikulum nasional dengan nilai-nilai Islam secara menyeluruh. Kami percaya bahwa ilmu dan iman harus tumbuh bersama sejak dini.</p><p>Keunggulan kami: program tahfidz Al-Quran, kurikulum sains berbasis inkuiri, dan pembiasaan akhlak mulia dalam kehidupan sehari-hari.</p>',
    no_admin_wa: '6281234560002',
  },
  {
    id: 'sch3',
    nama: 'SMP IT Al-Hikmah',
    jenjang: 'SMP',
    logo: '',
    foto: '',
    deskripsi: '<p>SMP IT Al-Hikmah membentuk generasi muda yang cerdas secara intelektual, matang secara emosional, dan teguh secara spiritual. Di sini, siswa disiapkan untuk menghadapi tantangan zaman tanpa kehilangan identitas keislaman mereka.</p><p>Program andalan: olimpiade sains, leadership camp, dan hafalan juz 30 sebagai syarat kelulusan.</p>',
    no_admin_wa: '6281234560003',
  },
  {
    id: 'sch4',
    nama: 'SMA IT Malinau',
    jenjang: 'SMA',
    logo: '',
    foto: '',
    deskripsi: '<p>SMA IT Malinau adalah puncak perjalanan pendidikan di Yayasan LPIH. Dengan track record alumni yang menembus PTN terkemuka nasional, kami membuktikan bahwa sekolah Islam bisa bersaing di level tertinggi.</p><p>Keunggulan: bimbingan intensif UTBK/SNBT, kelas tahfidz, dan program mentoring karir & entrepreneurship Islami.</p>',
    no_admin_wa: '6281234560004',
  },
];

// ─── Siswa ────────────────────────────────────────────────────

const SISWA = [
  // TK (sch1) — 3 siswa
  {
    id: 's01', nisn: '1234567890', code: '8F3A', nama: 'Ahmad Fauzan Ramadhan',
    kelas: 'TK B', sekolah_id: 'sch1', qr_token: 'qr_tok01', qr_active: true,
    status: 'aktif', created_at: '2026-01-10',
  },
  {
    id: 's02', nisn: '2345678901', code: 'K7PQ', nama: 'Siti Rahmawati',
    kelas: 'TK A', sekolah_id: 'sch1', qr_token: 'qr_tok02', qr_active: true,
    status: 'aktif', created_at: '2026-01-12',
  },
  {
    id: 's03', nisn: '3456789012', code: 'M2XZ', nama: 'Naufal Hidayat',
    kelas: 'TK B', sekolah_id: 'sch1', qr_token: 'qr_tok03', qr_active: false,
    status: 'aktif', created_at: '2026-01-15',
  },
  // SD (sch2) — 3 siswa
  {
    id: 's04', nisn: '4567890123', code: 'RN5T', nama: 'Bagas Prasetyo Utomo',
    kelas: '3A', sekolah_id: 'sch2', qr_token: 'qr_tok04', qr_active: true,
    status: 'aktif', created_at: '2025-07-15',
  },
  {
    id: 's05', nisn: '5678901234', code: 'JC9W', nama: 'Dewi Ayu Lestari',
    kelas: '5B', sekolah_id: 'sch2', qr_token: 'qr_tok05', qr_active: true,
    status: 'aktif', created_at: '2025-07-20',
  },
  {
    id: 's06', nisn: '6789012345', code: 'VB4H', nama: 'Rizky Maulana',
    kelas: '4A', sekolah_id: 'sch2', qr_token: 'qr_tok06', qr_active: true,
    status: 'aktif', created_at: '2025-07-22',
  },
  // SMP (sch3) — 3 siswa
  {
    id: 's07', nisn: '7890123456', code: 'PL3K', nama: 'Muhammad Ilham Hakim',
    kelas: '7A', sekolah_id: 'sch3', qr_token: 'qr_tok07', qr_active: true,
    status: 'aktif', created_at: '2025-07-18',
  },
  {
    id: 's08', nisn: '8901234567', code: 'DW6R', nama: 'Nadya Putri Kusuma',
    kelas: '8B', sekolah_id: 'sch3', qr_token: 'qr_tok08', qr_active: true,
    status: 'aktif', created_at: '2025-07-25',
  },
  {
    id: 's09', nisn: '9012345678', code: 'ZT8M', nama: 'Farhan Ardiansyah',
    kelas: '9A', sekolah_id: 'sch3', qr_token: 'qr_tok09', qr_active: false,
    status: 'aktif', created_at: '2025-07-10',
  },
  // SMA (sch4) — 3 siswa
  {
    id: 's10', nisn: '0123456789', code: 'GH2N', nama: 'Aulia Rahma Sari',
    kelas: '10A', sekolah_id: 'sch4', qr_token: 'qr_tok10', qr_active: true,
    status: 'aktif', created_at: '2025-07-12',
  },
  {
    id: 's11', nisn: '1357924680', code: 'YU5B', nama: 'Dimas Tri Wibowo',
    kelas: '11 IPA', sekolah_id: 'sch4', qr_token: 'qr_tok11', qr_active: true,
    status: 'aktif', created_at: '2025-07-08',
  },
  {
    id: 's12', nisn: '2468013579', code: 'CX9A', nama: 'Hana Muslimah',
    kelas: '12 IPS', sekolah_id: 'sch4', qr_token: null, qr_active: false,
    status: 'lulus', created_at: '2024-07-05',
  },
];

// ─── Tagihan (12 bulan, Juli 2026 – Juni 2027) ────────────────

// Nominal per jenjang
const NOMINAL = { sch1: 300000, sch2: 250000, sch3: 350000, sch4: 400000 };
const TAHUN_AJARAN = '2026/2027';

// Bulan Juli 2026 – Juni 2027
const BULAN_LIST = [
  '2026-07','2026-08','2026-09','2026-10','2026-11','2026-12',
  '2027-01','2027-02','2027-03','2027-04','2027-05','2027-06',
];

function buildTagihan() {
  const tagihan = [];
  let idCounter = 1;
  // Siswa aktif saja (s12 status lulus tidak perlu tagihan aktif)
  const siswaAktif = SISWA.filter((s) => s.status === 'aktif');
  for (const siswa of siswaAktif) {
    const nominal = NOMINAL[siswa.sekolah_id] || 250000;
    for (const bulan of BULAN_LIST) {
      tagihan.push({
        id: `t${String(idCounter++).padStart(3, '0')}`,
        siswa_id: siswa.id,
        bulan,
        nominal,
        tahun_ajaran: TAHUN_AJARAN,
      });
    }
  }
  return tagihan;
}

const TAGIHAN = buildTagihan();

// ─── History SPP (immutable, audit trail) ────────────────────

const HISTORY_SPP = [
  // s01 (TK) — Juli lunas, Agustus lunas
  {
    id: 'h001', siswa_id: 's01', tanggal: '2026-07-05',
    items: [{ bulan: '2026-07', nominal: 300000 }],
    total: 300000,
    input_oleh: 'adm1', input_nama: 'Ustadzah Rina Maulida', input_role: 'admin_sekolah',
  },
  {
    id: 'h002', siswa_id: 's01', tanggal: '2026-08-04',
    items: [{ bulan: '2026-08', nominal: 300000 }],
    total: 300000,
    input_oleh: 'adm1', input_nama: 'Ustadzah Rina Maulida', input_role: 'admin_sekolah',
  },
  // s02 (TK) — Juli lunas, Agustus kurang bayar (150k dari 300k)
  {
    id: 'h003', siswa_id: 's02', tanggal: '2026-07-10',
    items: [{ bulan: '2026-07', nominal: 300000 }],
    total: 300000,
    input_oleh: 'adm1', input_nama: 'Ustadzah Rina Maulida', input_role: 'admin_sekolah',
  },
  {
    id: 'h004', siswa_id: 's02', tanggal: '2026-08-12',
    items: [{ bulan: '2026-08', nominal: 150000 }],
    total: 150000,
    input_oleh: 'adm0', input_nama: 'Super Admin LPIH', input_role: 'superadmin',
  },
  // s04 (SD) — Juli lunas
  {
    id: 'h005', siswa_id: 's04', tanggal: '2026-07-15',
    items: [{ bulan: '2026-07', nominal: 250000 }],
    total: 250000,
    input_oleh: 'adm2', input_nama: 'Pak Budi Santoso', input_role: 'admin_sekolah',
  },
  // s07 (SMP) — bayar 700k → distribusi Juli+Agustus+sebagian September
  {
    id: 'h006', siswa_id: 's07', tanggal: '2026-07-20',
    items: [
      { bulan: '2026-07', nominal: 350000 },
      { bulan: '2026-08', nominal: 350000 },
    ],
    total: 700000,
    input_oleh: 'adm3', input_nama: 'Bu Fatimah Zahra', input_role: 'admin_sekolah',
  },
  // s10 (SMA) — Juli lunas
  {
    id: 'h007', siswa_id: 's10', tanggal: '2026-07-22',
    items: [{ bulan: '2026-07', nominal: 400000 }],
    total: 400000,
    input_oleh: 'adm0', input_nama: 'Super Admin LPIH', input_role: 'superadmin',
  },
];

// ─── PPDB ─────────────────────────────────────────────────────

const PPDB = [
  {
    id: 'ppdb01',
    nama_lengkap: 'Zahra Nur Aisyah',
    jenis_kelamin: 'P',
    tgl_lahir: '2020-03-14',
    kota_lahir: 'Malinau',
    alamat: 'Jl. Sungai Sesayap No. 12, Malinau Kota',
    nama_ayah: 'Hendra Setiawan',
    nama_ibu: 'Yuliana Safitri',
    no_wa: '6281234561001',
    pekerjaan_ortu: 'PNS',
    jenjang: 'TK',
    sekolah_id: 'sch1',
    status: 'pending',
    created_at: '2026-04-10',
  },
  {
    id: 'ppdb02',
    nama_lengkap: 'Muhammad Rafif Al-Ghazali',
    jenis_kelamin: 'L',
    tgl_lahir: '2017-08-22',
    kota_lahir: 'Tarakan',
    alamat: 'Jl. Agathis Blok C No. 7, Malinau Utara',
    nama_ayah: 'Agus Purnomo',
    nama_ibu: 'Rina Wahyuni',
    no_wa: '6281234561002',
    pekerjaan_ortu: 'Wiraswasta',
    jenjang: 'SD',
    sekolah_id: 'sch2',
    status: 'pending',
    created_at: '2026-04-12',
  },
  {
    id: 'ppdb03',
    nama_lengkap: 'Syifa Aulia Ramadhani',
    jenis_kelamin: 'P',
    tgl_lahir: '2013-11-05',
    kota_lahir: 'Malinau',
    alamat: 'Jl. Resak No. 3, Malinau Selatan',
    nama_ayah: 'Bambang Irawan',
    nama_ibu: 'Dewi Kartika',
    no_wa: '6281234561003',
    pekerjaan_ortu: 'Guru',
    jenjang: 'SMP',
    sekolah_id: 'sch3',
    status: 'pending',
    created_at: '2026-04-15',
  },
];

// ─── Testimoni ────────────────────────────────────────────────

const TESTIMONI = [
  {
    id: 'tm01', nama: 'Ibu Rina Kusuma', sekolah_id: 'sch2', rating: 5,
    teks: 'Alhamdulillah anak saya sangat betah belajar di SD Integral. Guru-gurunya sabar dan selalu berkomunikasi dengan orang tua. Nilai akademis dan akhlak anak saya berkembang pesat.',
    status: 'approved', created_at: '2026-03-10',
  },
  {
    id: 'tm02', nama: 'Bapak Arif Hidayatullah', sekolah_id: 'sch3', rating: 5,
    teks: 'SMP IT Al-Hikmah luar biasa! Putra saya yang tadinya pemalu kini aktif berorganisasi dan berhasil ikut olimpiade sains. Lingkungan sekolahnya Islami tapi tetap modern dan berprestasi.',
    status: 'approved', created_at: '2026-03-15',
  },
  {
    id: 'tm03', nama: 'Ibu Halimah Sani', sekolah_id: 'sch1', rating: 4,
    teks: 'TK Islam Terpadu tempatnya nyaman dan aman. Anak saya setiap pagi semangat berangkat sekolah. Program hafalan doa hariannya bagus sekali, di rumah pun anak sudah hafal banyak doa.',
    status: 'approved', created_at: '2026-03-20',
  },
  {
    id: 'tm04', nama: 'Bapak Dedi Firmansyah', sekolah_id: 'sch4', rating: 5,
    teks: 'Anak saya masuk SMA IT Malinau 3 tahun lalu, tahun ini Alhamdulillah diterima di Universitas Indonesia lewat jalur SNBT. Bimbingannya komprehensif dan gurunya berdedikasi tinggi.',
    status: 'approved', created_at: '2026-04-01',
  },
  {
    id: 'tm05', nama: 'Ibu Sari Melati', sekolah_id: 'sch2', rating: 4,
    teks: 'Pelayanan administrasinya cepat dan ramah. Portal orang tua online sangat membantu memantau perkembangan anak dari rumah. Semoga terus berkembang dan makin banyak fasilitasnya.',
    status: 'pending', created_at: '2026-04-20',
  },
  {
    id: 'tm06', nama: 'Bapak Yusuf Habibie', sekolah_id: 'sch3', rating: 5,
    teks: 'Kegiatan ekstrakurikulernya beragam dan bermutu. Anak saya aktif di klub robotik dan juga ikut kelas tahfidz. Benar-benar sekolah yang menyeimbangkan dunia dan akhirat.',
    status: 'pending', created_at: '2026-04-22',
  },
];

// ─── Artikel Blog ─────────────────────────────────────────────

const ARTIKEL = [
  {
    id: 'art01', slug: 'ppdb-2026-2027-resmi-dibuka',
    tag: 'pengumuman', judul: 'PPDB Tahun Ajaran 2026/2027 Resmi Dibuka untuk Semua Jenjang',
    konten_wysiwyg: '<p>Yayasan LPIH Malinau dengan bangga mengumumkan pembukaan resmi Penerimaan Peserta Didik Baru (PPDB) untuk tahun ajaran 2026/2027.</p><h3>Jadwal Pendaftaran</h3><p>Pendaftaran dibuka mulai <strong>1 April 2026</strong> hingga <strong>30 Juni 2026</strong> untuk semua jenjang dari TK hingga SMA.</p><h3>Dokumen yang Diperlukan</h3><ul><li>Akta kelahiran (fotokopi 2 lembar)</li><li>Kartu keluarga (fotokopi 2 lembar)</li><li>Pas foto 3×4 latar merah (4 lembar)</li><li>Ijazah/rapor jenjang sebelumnya</li></ul>',
    kategori: 'Pengumuman', author: 'Admin Yayasan',
    tanggal: '2026-04-23', published: true,
  },
  {
    id: 'art02', slug: 'olimpiade-sains-3-siswa-juara',
    tag: 'prestasi', judul: '3 Siswa SMP IT Al-Hikmah Raih Juara di Olimpiade Sains Kabupaten',
    konten_wysiwyg: '<p>Kebanggaan kembali hadir dari SMP IT Al-Hikmah. Tiga siswa terbaik kami berhasil meraih juara di Olimpiade Sains Kabupaten Malinau 2026.</p><h3>Perjalanan Menuju Juara</h3><p>Mereka berlatih intensif setiap hari setelah shalat Ashar, memadukan semangat belajar dengan nilai-nilai keislaman yang kuat.</p>',
    kategori: 'Prestasi', author: 'Tim Humas',
    tanggal: '2026-04-10', published: true,
  },
  {
    id: 'art03', slug: 'wisuda-tahfidz-angkatan-8',
    tag: 'kegiatan', judul: 'Wisuda Tahfidz Angkatan ke-8 Dihadiri 300 Wali Murid',
    konten_wysiwyg: '<p>Suasana haru dan bangga menyelimuti Aula Yayasan LPIH Malinau. Sebanyak 47 siswa dari jenjang SD, SMP, dan SMA resmi diwisuda sebagai hafidz dan hafidzah Al-Quran angkatan ke-8.</p><p>Prosesi wisuda berlangsung khidmat, disaksikan lebih dari 300 wali murid yang hadir memenuhi aula.</p>',
    kategori: 'Kegiatan', author: 'Tim Humas',
    tanggal: '2026-03-05', published: true,
  },
  {
    id: 'art04', slug: 'kurikulum-baru-semester-genap',
    tag: 'akademik', judul: 'Kurikulum Baru Diterapkan Mulai Semester Genap 2026',
    konten_wysiwyg: '<p>Memasuki semester genap tahun ajaran 2025/2026, Yayasan LPIH Malinau secara resmi meluncurkan pembaruan kurikulum yang telah dipersiapkan selama satu tahun penuh.</p><h3>Perubahan Utama</h3><p>Integrasi nilai Islam ke dalam setiap mata pelajaran, metode pembelajaran berbasis proyek, dan penguatan program mentoring karakter siswa.</p>',
    kategori: 'Akademik', author: 'Bagian Akademik',
    tanggal: '2026-02-20', published: true,
  },
  {
    id: 'art05', slug: 'alumni-masuk-ptn-2026',
    tag: 'prestasi', judul: 'Alumni SMA IT Berhasil Masuk 5 PTN Terkemuka Indonesia',
    konten_wysiwyg: '<p>Tahun 2026 membawa kabar membanggakan dari para alumni SMA IT Malinau angkatan 2025. Sebanyak 85% lulusan berhasil diterima di PTN terkemuka di seluruh Indonesia, termasuk UI, ITB, UGM, IPB, dan UNDIP.</p>',
    kategori: 'Prestasi', author: 'Tim Humas',
    tanggal: '2026-02-01', published: true,
  },
  {
    id: 'art06', slug: 'tips-belajar-anak-di-rumah',
    tag: 'tips-belajar', judul: '5 Cara Efektif Mendampingi Anak Belajar di Rumah',
    konten_wysiwyg: '<p>Mendampingi anak belajar di rumah bukan sekadar duduk di sampingnya saat mengerjakan PR. Ada strategi yang bisa membuat proses belajar lebih efektif dan menyenangkan.</p><h3>1. Buat Jadwal Belajar yang Konsisten</h3><p>Anak berkembang dengan rutinitas yang terprediksi. Tetapkan waktu belajar yang sama setiap hari.</p><h3>2. Minimalkan Distraksi</h3><p>Matikan TV dan taruh gadget di luar jangkauan selama sesi belajar berlangsung.</p>',
    kategori: 'Tips Belajar', author: 'Tim Humas',
    tanggal: '2026-01-15', published: true,
  },
  {
    id: 'art07', slug: 'fasilitas-lab-sains-baru',
    tag: 'fasilitas', judul: 'Laboratorium Sains Terpadu Diresmikan, Dilengkapi 30 Unit Komputer',
    konten_wysiwyg: '<p>Yayasan LPIH Malinau kembali meningkatkan fasilitas pendidikan dengan meresmikan Laboratorium Sains Terpadu yang dilengkapi 30 unit komputer, peralatan fisika, kimia, dan biologi lengkap.</p><p>Fasilitas ini akan digunakan bersama oleh siswa SD, SMP, dan SMA sesuai jadwal yang telah diatur.</p>',
    kategori: 'Fasilitas', author: 'Admin Yayasan',
    tanggal: '2026-01-08', published: true,
  },
  {
    id: 'art08', slug: 'program-beasiswa-tahfidz',
    tag: 'pengumuman', judul: 'Program Beasiswa Tahfidz 2026: Gratis SPP 1 Tahun untuk Hafidz Quran',
    konten_wysiwyg: '<p>Sebagai bentuk apresiasi kepada siswa berprestasi di bidang hafalan Al-Quran, Yayasan LPIH Malinau membuka Program Beasiswa Tahfidz 2026.</p><h3>Syarat Penerima</h3><ul><li>Hafal minimal 5 juz dengan kualitas bacaan baik</li><li>Siswa aktif jenjang SD, SMP, atau SMA</li><li>Mendapatkan rekomendasi dari wali kelas</li></ul><h3>Manfaat</h3><p>Pembebasan SPP selama 1 tahun ajaran penuh.</p>',
    kategori: 'Pengumuman', author: 'Admin Yayasan',
    tanggal: '2025-12-20', published: true,
  },
];

// ─── Settings & Syarat ────────────────────────────────────────

const SETTINGS = {
  spmb_aktif: true,
  spmb_tanggal_buka: '2026-04-01',
  spmb_tanggal_tutup: '2026-06-30',
  tahun_ajaran: '2026/2027',
};

const SYARAT_PENDAFTARAN = [
  { id: 1, text: 'Fotokopi Akta Kelahiran (2 lembar)' },
  { id: 2, text: 'Fotokopi Kartu Keluarga (2 lembar)' },
  { id: 3, text: 'Fotokopi KTP Orang Tua/Wali (2 lembar)' },
  { id: 4, text: 'Pas foto 3x4 latar merah (4 lembar)' },
  { id: 5, text: 'Fotokopi Ijazah/STTB terakhir (2 lembar)' },
  { id: 6, text: 'Surat Keterangan Sehat dari Dokter' },
  { id: 7, text: 'Mengisi formulir pendaftaran secara lengkap' },
];

// ─── Main Init Function ───────────────────────────────────────

/**
 * Inisialisasi seed data ke LocalStorage.
 * Dipanggil di main.jsx — hanya berjalan sekali.
 */
export function initSeedData() {
  // Cek apakah sudah pernah diinisialisasi
  if (localStorage.getItem('lpih_initialized')) return;

  console.log('[LPIH] Initializing seed data...');

  const collections = {
    admin_user: ADMIN_USERS,
    sekolah: SEKOLAH,
    siswa: SISWA,
    tagihan: buildTagihan(),
    tagihan_arsip: [],
    history_spp: HISTORY_SPP,
    ppdb: PPDB,
    testimoni: TESTIMONI,
    artikel: ARTIKEL,
    syarat_pendaftaran: SYARAT_PENDAFTARAN,
  };

  // Simpan tiap koleksi
  for (const [key, value] of Object.entries(collections)) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  // Settings disimpan sebagai object (bukan array)
  localStorage.setItem('settings', JSON.stringify(SETTINGS));

  // Tandai sudah diinisialisasi
  localStorage.setItem('lpih_initialized', '1');

  console.log('[LPIH] Seed data initialized.', {
    admin_user: ADMIN_USERS.length,
    sekolah: SEKOLAH.length,
    siswa: SISWA.length,
    tagihan: TAGIHAN.length,
    history_spp: HISTORY_SPP.length,
    ppdb: PPDB.length,
    testimoni: TESTIMONI.length,
    artikel: ARTIKEL.length,
  });
}

/**
 * Reset seed data (untuk development/testing).
 * Hapus flag dan reinisialisasi dari awal.
 * ⚠️ JANGAN dipanggil di production!
 */
export function resetSeedData() {
  localStorage.removeItem('lpih_initialized');
  initSeedData();
}
