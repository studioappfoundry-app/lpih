import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import useAdminAuth from "../../hooks/useAdminAuth";
import useBackupRestore from "../../hooks/useBackupRestore";
import useDB from "../../hooks/useDB";
import WysiwygEditor from "../../components/ui/WysiwygEditor";

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const MOCK_ADMIN = {
  role: "superadmin",
  nama: "Super Admin LPIH",
  sekolah_id: null,
};
const isSA = MOCK_ADMIN.role === "superadmin";

const KATEGORI_LIST = [
  "Pengumuman",
  "Kegiatan",
  "Prestasi",
  "Akademik",
  "Informasi PPDB",
  "Lainnya",
];

const INITIAL_ARTIKEL = [
  {
    id: "a1",
    slug: "penerimaan-siswa-baru-2026-2027",
    judul: "Penerimaan Siswa Baru Tahun Ajaran 2026/2027 Resmi Dibuka",
    kategori: "Informasi PPDB",
    author: "Admin LPIH",
    tanggal: "2026-04-20",
    thumbnail: "ppdb-2026-banner.jpg",
    tags: ["ppdb", "pendaftaran", "informasi"],
    konten: `<p>Yayasan LPIH Malinau dengan bangga mengumumkan pembukaan Penerimaan Siswa Baru (PSB) untuk Tahun Ajaran 2026/2027. Pendaftaran resmi dibuka mulai 1 April hingga 30 Juni 2026.</p>

<h2>Jenjang yang Membuka Pendaftaran</h2>
<p>Seluruh unit sekolah di bawah naungan LPIH Malinau membuka pendaftaran, meliputi:</p>
<ul>
  <li>TK Islam Terpadu</li>
  <li>SD Integral Malinau</li>
  <li>SMP IT Al-Hikmah</li>
  <li>SMA IT Malinau</li>
</ul>

<h2>Syarat Pendaftaran</h2>
<p>Calon siswa diwajibkan melengkapi berkas pendaftaran sesuai ketentuan yang berlaku. Informasi lengkap dapat diperoleh di halaman PPDB.</p>`,
    published: true,
  },
  {
    id: "a2",
    slug: "juara-olimpiade-sains-kabupaten-2026",
    judul: "Siswa SMP IT Al-Hikmah Raih Juara 1 Olimpiade Sains Kabupaten",
    kategori: "Prestasi",
    author: "Tim Humas LPIH",
    tanggal: "2026-04-15",
    thumbnail: "olimpiade-sains-2026.jpg",
    tags: ["prestasi", "olimpiade", "sains", "smp"],
    konten: `<p>Kebanggaan kembali ditorehkan oleh keluarga besar LPIH Malinau. Ahmad Fauzan Rabbani, siswa kelas 8 SMP IT Al-Hikmah, berhasil meraih Juara 1 pada Olimpiade Sains Kabupaten Malinau bidang Matematika yang diselenggarakan pada 12 April 2026.</p>

<p>Dengan pencapaian ini, Ahmad berhak mewakili Kabupaten Malinau ke tingkat provinsi yang akan diselenggarakan pada bulan Juli mendatang.</p>

<h2>Prestasi yang Membanggakan</h2>
<p>Kepala Sekolah SMP IT Al-Hikmah menyampaikan rasa bangga dan apresiasi setinggi-tingginya kepada Ahmad dan seluruh pihak yang telah mendukung proses latihan intensif selama tiga bulan terakhir.</p>`,
    published: true,
  },
  {
    id: "a3",
    slug: "pesantren-ramadhan-1447h",
    judul: "Pesantren Ramadhan 1447H: Mempererat Ukhuwah dan Memperkuat Iman",
    kategori: "Kegiatan",
    author: "Tim Humas LPIH",
    tanggal: "2026-03-28",
    thumbnail: "",
    tags: ["ramadhan", "pesantren", "kegiatan"],
    konten: `<p>LPIH Malinau kembali menyelenggarakan Pesantren Ramadhan yang diikuti oleh seluruh siswa SD, SMP, dan SMA. Kegiatan berlangsung selama 5 hari penuh dengan rangkaian program yang padat dan bermakna.</p>

<p>Program meliputi shalat berjamaah, kajian tafsir, tahsin Al-Quran, dan berbagai lomba islami antar kelas. Selain memperkuat keimanan, kegiatan ini menjadi ajang mempererat persaudaraan antar siswa lintas jenjang.</p>`,
    published: true,
  },
  {
    id: "a4",
    slug: "workshop-parenting-islami",
    judul: "Workshop Parenting Islami: Mendidik Generasi Qurani di Era Digital",
    kategori: "Kegiatan",
    author: "Admin LPIH",
    tanggal: "2026-03-10",
    thumbnail: "",
    tags: ["parenting", "workshop", "digital"],
    konten: `<p>LPIH Malinau menyelenggarakan Workshop Parenting Islami yang menghadirkan narasumber dari Universitas Islam Negeri Samarinda. Acara ini dihadiri oleh lebih dari 200 orang tua/wali murid dari seluruh unit sekolah.</p>

<p>Materi workshop berfokus pada strategi mendidik anak di era digital dengan pendekatan Islami, termasuk manajemen gadget, penguatan nilai-nilai keluarga, dan komunikasi efektif antara orang tua dan anak.</p>`,
    published: true,
  },
  {
    id: "a5",
    slug: "kurikulum-merdeka-implementasi",
    judul:
      "Implementasi Kurikulum Merdeka di SD Integral Malinau: Setahun Perjalanan",
    kategori: "Akademik",
    author: "Kepala SD Integral",
    tanggal: "2026-02-20",
    thumbnail: "",
    tags: ["kurikulum", "akademik", "sd"],
    konten: `<p>Setahun telah berlalu sejak SD Integral Malinau mengimplementasikan Kurikulum Merdeka. Artikel ini merangkum capaian, tantangan, dan pelajaran berharga yang diperoleh selama proses implementasi.</p>

<p>Secara umum, respons siswa dan orang tua sangat positif. Pendekatan pembelajaran berbasis proyek membuat siswa lebih aktif dan kreatif dalam belajar.</p>`,
    published: true,
  },
  {
    id: "a6",
    slug: "libur-akhir-tahun-ajaran",
    judul: "Jadwal Libur Akhir Tahun Ajaran dan Pembagian Rapor",
    kategori: "Pengumuman",
    author: "Admin LPIH",
    tanggal: "2026-04-22",
    thumbnail: "",
    tags: ["jadwal", "rapor", "libur"],
    konten: `<p>Bersama ini kami informasikan jadwal libur akhir tahun ajaran 2025/2026 dan mekanisme pembagian rapor untuk seluruh unit sekolah di lingkungan LPIH Malinau.</p>

<h2>Jadwal Penting</h2>
<ul>
  <li>Ujian Akhir Semester: 20–28 Mei 2026</li>
  <li>Pembagian Rapor: 5 Juni 2026</li>
  <li>Libur Akhir Tahun: 6 Juni – 13 Juli 2026</li>
  <li>Masuk Tahun Ajaran Baru: 14 Juli 2026</li>
</ul>`,
    published: false,
  },
  {
    id: "a7",
    slug: "program-beasiswa-tahfidz",
    judul: "Program Beasiswa Penuh untuk Hafidz/Hafidzah Berprestasi",
    kategori: "Pengumuman",
    author: "Tim Humas LPIH",
    tanggal: "2026-04-25",
    thumbnail: "",
    tags: ["beasiswa", "tahfidz", "quran"],
    konten: `<p>Yayasan LPIH Malinau membuka program beasiswa penuh bagi calon siswa baru yang telah menghafal minimal 10 juz Al-Quran. Program ini berlaku untuk semua jenjang dari SD hingga SMA.</p>

<p>Beasiswa mencakup pembebasan biaya SPP selama masa studi, perlengkapan belajar, serta pembinaan intensif hafalan Al-Quran.</p>`,
    published: false,
  },
  {
    id: "a8",
    slug: "dokumentasi-class-meeting",
    judul: "Momen Class Meeting Semester Genap 2025/2026",
    kategori: "Kegiatan",
    author: "OSIS SMP IT Al-Hikmah",
    tanggal: "2026-01-15",
    thumbnail: "",
    tags: ["class-meeting", "kegiatan", "lomba"],
    konten: `<p>Class meeting semester genap kembali hadir dengan semangat kompetisi yang tinggi. Berbagai perlombaan digelar mulai dari olahraga, kesenian, hingga cerdas cermat antar kelas.</p>

<p>Kegiatan ini tidak hanya menjadi ajang unjuk bakat, tetapi juga mempererat kebersamaan antar siswa menjelang ujian akhir semester.</p>`,
    published: true,
  },
];

const Ic = {
  dash: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
    </svg>
  ),
  siswa: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  spp: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  ),
  ppdb: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  ),
  sekolah: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  artikel: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 4h16v16H4z" />
      <line x1="8" y1="8" x2="16" y2="8" />
      <line x1="8" y1="12" x2="16" y2="12" />
      <line x1="8" y1="16" x2="12" y2="16" />
    </svg>
  ),
  testi: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  user: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  settings: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
  menu: () => (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  ),
  x: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  ),
  chevron: () => (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  ),
  plus: () => (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  edit: () => (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  trash: () => (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6M9 6V4h6v2" />
    </svg>
  ),
  eye: () => (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  eyeOff: () => (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ),
  logout: () => (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
  arrowLeft: () => (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  ),
  bold: () => (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z" />
      <path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z" />
    </svg>
  ),
  italic: () => (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="19" y1="4" x2="10" y2="4" />
      <line x1="14" y1="20" x2="5" y2="20" />
      <line x1="15" y1="4" x2="9" y2="20" />
    </svg>
  ),
  link: () => (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  ),
  listUl: () => (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="9" y1="6" x2="20" y2="6" />
      <line x1="9" y1="12" x2="20" y2="12" />
      <line x1="9" y1="18" x2="20" y2="18" />
      <circle cx="4" cy="6" r="1" fill="currentColor" />
      <circle cx="4" cy="12" r="1" fill="currentColor" />
      <circle cx="4" cy="18" r="1" fill="currentColor" />
    </svg>
  ),
  h2: () => (
    <svg
      width="15"
      height="13"
      viewBox="0 0 32 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="2" y1="5" x2="2" y2="19" />
      <line x1="2" y1="12" x2="12" y2="12" />
      <line x1="12" y1="5" x2="12" y2="19" />
      <path d="M18 15c0-2.5 5.5-2.5 5.5-5a2.5 2.5 0 0 0-5-.5" />
      <path d="M18 19h6" />
    </svg>
  ),
  check: () => (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  search: () => (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
};

const NAV = [
  { id: "dashboard", label: "Dashboard", Icon: Ic.dash, saOnly: false },
  { id: "siswa", label: "Siswa", Icon: Ic.siswa, saOnly: false },
  { id: "spp", label: "SPP", Icon: Ic.spp, saOnly: false },
  { id: "ppdb", label: "PPDB", Icon: Ic.ppdb, saOnly: false },
  { id: "sekolah", label: "Sekolah", Icon: Ic.sekolah, saOnly: true },
  { id: "artikel", label: "Artikel", Icon: Ic.artikel, saOnly: true },
  { id: "testimoni", label: "Testimoni", Icon: Ic.testi, saOnly: true },
  { id: "pengguna", label: "Pengguna", Icon: Ic.user, saOnly: true },
  { id: "settings", label: "Pengaturan", Icon: Ic.settings, saOnly: true },
];

const PAGE_LABEL = {
  dashboard: "Dashboard",
  siswa: "Manajemen Siswa",
  spp: "SPP & Pembayaran",
  ppdb: "PPDB",
  sekolah: "Manajemen Sekolah",
  artikel: "Artikel Blog",
  testimoni: "Testimoni",
  pengguna: "Pengguna",
  settings: "Pengaturan",
};

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function getInitials(nama) {
  return nama
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
function formatDate(str) {
  if (!str) return "—";
  const d = new Date(str);
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const css = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  .ad-root { display: flex; min-height: 100vh; background: #f9f7f4; font-family: 'DM Sans', sans-serif; color: #111827; }

  /* SIDEBAR */
  .ad-sidebar { width: 224px; flex-shrink: 0; background: #fff; border-right: 1px solid #f3f4f6; display: flex; flex-direction: column; position: fixed; top: 0; left: 0; bottom: 0; z-index: 40; transition: transform .24s ease, width .24s ease; }
  .ad-sidebar.col { width: 64px; }
  .ad-sidebar-ov { display: none; position: fixed; inset: 0; background: rgba(0,0,0,.35); z-index: 39; }
  .ad-main { flex: 1; min-width: 0; margin-left: 224px; display: flex; flex-direction: column; min-height: 100vh; transition: margin-left .24s ease; }
  .ad-main.col { margin-left: 64px; }
  @media (max-width: 1023px) and (min-width: 768px) {
    .ad-main { margin-left: 64px; } .ad-main.col { margin-left: 64px; } .ad-main.tab-exp { margin-left: 224px; }
    .ad-mob-btn { display: none !important; } .ad-tab-btn { display: flex !important; } .ad-desk-btn { display: none !important; }
  }
  @media (max-width: 767px) {
    .ad-main, .ad-main.col, .ad-main.tab-exp { margin-left: 0 !important; }
    .ad-sidebar { transform: translateX(-100%); width: 224px !important; }
    .ad-sidebar.mob { transform: translateX(0); }
    .ad-sidebar-ov.mob { display: block; }
    .ad-mob-btn { display: flex !important; } .ad-tab-btn { display: none !important; } .ad-desk-btn { display: none !important; }
  }
  .ad-sb-top { height: 56px; display: flex; align-items: center; padding: 0 14px; border-bottom: 1px solid #f3f4f6; gap: 10px; flex-shrink: 0; }
  .ad-sb-logo { width: 30px; height: 30px; border-radius: 7px; background: #1a3a2a; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .ad-sb-name { font-family: 'Lora', serif; font-size: .88rem; font-weight: 600; color: #111827; white-space: nowrap; line-height: 1.1; }
  .ad-sb-sub  { font-size: .58rem; color: #9ca3af; letter-spacing: .08em; text-transform: uppercase; white-space: nowrap; }
  .ad-sidebar.col .ad-sb-brand { display: none; }
  .ad-sidebar.col .ad-sb-top { justify-content: center; padding: 0 10px; }
  .ad-nav { flex: 1; overflow-y: auto; padding: 10px 8px; }
  .ad-nav::-webkit-scrollbar { width: 0; }
  .ad-nav-sec { font-size: .58rem; letter-spacing: .12em; text-transform: uppercase; color: #d1d5db; font-weight: 500; padding: 8px 10px 3px; }
  .ad-sidebar.col .ad-nav-sec { display: none; }
  .ad-nav-item { display: flex; align-items: center; gap: 9px; padding: 8px 10px; border-radius: 8px; width: 100%; background: none; border: none; cursor: pointer; font-family: 'DM Sans', sans-serif; font-size: .82rem; color: #6b7280; text-align: left; transition: background .12s, color .12s; white-space: nowrap; }
  .ad-nav-item:hover { background: #f9fafb; color: #111827; }
  .ad-nav-item.act { background: #f0fdf4; color: #1a3a2a; font-weight: 500; }
  .ad-nav-icon { display: flex; flex-shrink: 0; }
  .ad-nav-label { flex: 1; }
  .ad-sidebar.col .ad-nav-label { display: none; }
  .ad-sidebar.col .ad-nav-item { justify-content: center; padding: 8px 0; }
  .ad-sb-user { border-top: 1px solid #f3f4f6; padding: 8px; flex-shrink: 0; position: relative; }
  .ad-user-btn { display: flex; align-items: center; gap: 9px; padding: 8px 10px; border-radius: 8px; width: 100%; background: none; border: none; cursor: pointer; font-family: 'DM Sans', sans-serif; text-align: left; transition: background .12s; }
  .ad-user-btn:hover { background: #f9fafb; }
  .ad-user-av { width: 29px; height: 29px; border-radius: 7px; background: #f0fdf4; border: 1px solid #bbf7d0; display: flex; align-items: center; justify-content: center; font-size: .68rem; font-weight: 600; color: #1a3a2a; flex-shrink: 0; }
  .ad-user-name { font-size: .79rem; font-weight: 500; color: #111827; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ad-user-role { font-size: .64rem; color: #9ca3af; }
  .ad-sidebar.col .ad-user-info, .ad-sidebar.col .ad-user-chev { display: none; }
  .ad-sidebar.col .ad-user-btn { justify-content: center; padding: 8px 0; }
  .ad-dd { position: absolute; bottom: calc(100% + 5px); left: 8px; right: 8px; background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; box-shadow: 0 4px 20px rgba(0,0,0,.1); overflow: hidden; z-index: 50; animation: dropUp .15s ease; }
  @keyframes dropUp { from { opacity:0; transform:translateY(5px); } to { opacity:1; transform:translateY(0); } }
  .ad-dd-head { padding: 10px 14px 8px; border-bottom: 1px solid #f3f4f6; }
  .ad-dd-hname { font-size: .82rem; font-weight: 500; color: #111827; }
  .ad-dd-hrole { font-size: .65rem; color: #9ca3af; }
  .ad-dd-item { display: flex; align-items: center; gap: 9px; padding: 9px 14px; font-size: .8rem; color: #374151; cursor: pointer; border: none; background: none; width: 100%; text-align: left; font-family: 'DM Sans', sans-serif; transition: background .1s; }
  .ad-dd-item:hover { background: #f9fafb; }
  .ad-dd-item.danger { color: #dc2626; }
  .ad-dd-item.danger:hover { background: #fef2f2; }
  .ad-dd-div { height: 1px; background: #f3f4f6; }
  .ad-header { height: 56px; display: flex; align-items: center; justify-content: space-between; padding: 0 16px 0 20px; background: #fff; border-bottom: 1px solid #f3f4f6; position: sticky; top: 0; z-index: 30; flex-shrink: 0; width: 100%; }
  .ad-header-l { display: flex; align-items: center; gap: 10px; }
  .ad-header-title { font-family: 'Lora', serif; font-size: 1rem; font-weight: 600; color: #111827; }
  .ad-header-sub { font-size: .67rem; color: #9ca3af; }
  .ad-icon-btn { width: 34px; height: 34px; border-radius: 7px; background: none; border: 1.5px solid #e5e7eb; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #6b7280; transition: all .15s; flex-shrink: 0; }
  .ad-icon-btn:hover { background: #f9fafb; border-color: #d1d5db; color: #111827; }
  .ad-mob-btn { display: none; } .ad-tab-btn { display: none; } .ad-desk-btn { display: flex; }
  @media (max-width: 767px)  { .ad-mob-btn { display: flex; } .ad-desk-btn { display: none; } }
  @media (min-width: 768px) and (max-width: 1023px) { .ad-tab-btn { display: flex; } .ad-desk-btn { display: none; } }
  .badge { display: inline-flex; align-items: center; padding: 2px 7px; border-radius: 20px; font-size: .62rem; font-weight: 500; }
  .b-sa { background: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
  .ad-page { padding: 26px 26px 56px; flex: 1; min-width: 0; }
  @media (max-width: 640px) { .ad-page { padding: 18px 14px 48px; } }

  /* ── ARTIKEL LIST PAGE ── */
  .ar-topbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; flex-wrap: wrap; gap: 12px; }
  .ar-title { font-family: 'Lora', serif; font-size: 1.3rem; font-weight: 600; color: #111827; }
  .ar-sub { font-size: .77rem; color: #9ca3af; margin-top: 3px; font-weight: 300; }
  .btn-primary { display: inline-flex; align-items: center; gap: 7px; padding: 9px 18px; border-radius: 8px; background: #1a3a2a; color: #fff; border: none; font-size: .82rem; font-family: 'DM Sans', sans-serif; font-weight: 500; cursor: pointer; transition: background .14s; white-space: nowrap; }
  .btn-primary:hover { background: #0f2318; }
  .btn-ghost { display: inline-flex; align-items: center; gap: 7px; padding: 8px 16px; border-radius: 8px; background: none; color: #6b7280; border: 1.5px solid #e5e7eb; font-size: .82rem; font-family: 'DM Sans', sans-serif; font-weight: 400; cursor: pointer; transition: all .14s; white-space: nowrap; }
  .btn-ghost:hover { background: #f9fafb; color: #111827; }
  .btn-danger { display: inline-flex; align-items: center; gap: 7px; padding: 8px 16px; border-radius: 8px; background: #dc2626; color: #fff; border: none; font-size: .82rem; font-family: 'DM Sans', sans-serif; font-weight: 500; cursor: pointer; transition: background .14s; }
  .btn-danger:hover { background: #b91c1c; }

  /* Toolbar (search + filter) */
  .ar-toolbar { display: flex; align-items: center; gap: 10px; margin-bottom: 18px; flex-wrap: wrap; }
  .ar-search-wrap { position: relative; flex: 1; min-width: 180px; max-width: 320px; }
  .ar-search-ico { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: #9ca3af; display: flex; pointer-events: none; }
  .ar-search { width: 100%; padding: 8px 10px 8px 32px; border: 1.5px solid #e5e7eb; border-radius: 8px; font-size: .81rem; font-family: 'DM Sans', sans-serif; color: #111827; background: #fff; outline: none; transition: border-color .14s; }
  .ar-search:focus { border-color: #1a3a2a; }
  .ar-select { padding: 8px 30px 8px 12px; border: 1.5px solid #e5e7eb; border-radius: 8px; font-size: .81rem; font-family: 'DM Sans', sans-serif; color: #374151; background: #fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='7' viewBox='0 0 10 7'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%239ca3af' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E") no-repeat right 10px center; appearance: none; outline: none; cursor: pointer; transition: border-color .14s; }
  .ar-select:focus { border-color: #1a3a2a; }

  /* Table */
  .ar-table-wrap { background: #fff; border: 1px solid #f3f4f6; border-radius: 12px; overflow-x: auto; overflow-y: visible; }
  .ar-table { width: 100%; border-collapse: collapse; min-width: 680px; }
  .ar-th { padding: 11px 16px; text-align: left; font-size: .67rem; font-weight: 500; color: #9ca3af; letter-spacing: .08em; text-transform: uppercase; border-bottom: 1px solid #f3f4f6; background: #fafaf8; white-space: nowrap; }
  .ar-td { padding: 13px 16px; border-bottom: 1px solid #f9fafb; font-size: .82rem; color: #374151; vertical-align: middle; }
  .ar-tr:last-child .ar-td { border-bottom: none; }
  .ar-tr:hover .ar-td { background: #fafaf8; }

  /* Title cell */
  .ar-judul { font-weight: 500; color: #111827; font-size: .83rem; line-height: 1.35; max-width: 280px; }
  .ar-slug  { font-size: .67rem; color: #9ca3af; margin-top: 3px; font-family: monospace; letter-spacing: -.01em; }

  /* Kategori badge */
  .ar-kat { display: inline-flex; align-items: center; padding: 2px 8px; border-radius: 20px; font-size: .63rem; font-weight: 500; background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; white-space: nowrap; }

  /* Published toggle */
  .ar-toggle-wrap { display: flex; align-items: center; gap: 8px; }
  .ar-toggle { position: relative; display: inline-flex; align-items: center; cursor: pointer; }
  .ar-toggle input { opacity: 0; width: 0; height: 0; position: absolute; }
  .ar-toggle-track { width: 34px; height: 18px; border-radius: 9px; background: #d1d5db; transition: background .2s; }
  .ar-toggle input:checked ~ .ar-toggle-track { background: #1a3a2a; }
  .ar-toggle-thumb { position: absolute; left: 3px; top: 3px; width: 12px; height: 12px; border-radius: 50%; background: #fff; transition: transform .2s; box-shadow: 0 1px 3px rgba(0,0,0,.2); pointer-events: none; }
  .ar-toggle input:checked ~ .ar-toggle-thumb { transform: translateX(16px); }
  .ar-pub-lbl { font-size: .74rem; color: #6b7280; }
  .ar-pub-lbl.on { color: #166534; font-weight: 500; }

  /* Actions */
  .ar-actions { display: flex; align-items: center; gap: 5px; }
  .ar-btn { display: inline-flex; align-items: center; gap: 4px; padding: 5px 9px; border-radius: 7px; font-size: .74rem; font-family: 'DM Sans', sans-serif; font-weight: 500; cursor: pointer; border: 1.5px solid; transition: all .13s; white-space: nowrap; }
  .ar-btn-edit   { background: #fff;    color: #374151; border-color: #e5e7eb; }
  .ar-btn-edit:hover   { background: #f9fafb; border-color: #d1d5db; }
  .ar-btn-delete { background: #fff;    color: #dc2626; border-color: #fee2e2; }
  .ar-btn-delete:hover { background: #fef2f2; border-color: #fecaca; }

  /* Empty */
  .ar-empty { padding: 56px 24px; text-align: center; }
  .ar-empty-ico { width: 48px; height: 48px; border-radius: 12px; background: #f3f4f6; display: flex; align-items: center; justify-content: center; margin: 0 auto 14px; color: #d1d5db; }
  .ar-empty-txt { font-size: .88rem; color: #6b7280; }
  .ar-empty-sub { font-size: .76rem; color: #9ca3af; margin-top: 4px; }

  /* Stats mini */
  .ar-stats { display: flex; gap: 10px; margin-bottom: 20px; flex-wrap: wrap; }
  .ar-stat { background: #fff; border: 1px solid #f3f4f6; border-radius: 10px; padding: 10px 18px; display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 110px; }
  .ar-stat-val { font-family: 'Lora', serif; font-size: 1.15rem; font-weight: 600; color: #111827; }
  .ar-stat-lbl { font-size: .7rem; color: #9ca3af; }

  /* ── EDITOR FORM ── */
  .ed-wrap { display: flex; flex-direction: column; gap: 0; flex: 1; }
  .ed-topbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 22px; flex-wrap: wrap; gap: 10px; }
  .ed-back-btn { display: inline-flex; align-items: center; gap: 7px; padding: 7px 14px; border-radius: 8px; background: none; border: 1.5px solid #e5e7eb; font-size: .8rem; font-family: 'DM Sans', sans-serif; color: #6b7280; cursor: pointer; transition: all .14s; }
  .ed-back-btn:hover { background: #f9fafb; color: #111827; }
  .ed-title-h { font-family: 'Lora', serif; font-size: 1.15rem; font-weight: 600; color: #111827; }
  .ed-sub { font-size: .75rem; color: #9ca3af; margin-top: 2px; }
  .ed-actions { display: flex; align-items: center; gap: 8px; }

  .ed-layout { display: grid; grid-template-columns: 1fr 280px; gap: 18px; align-items: start; }
  @media (max-width: 900px) { .ed-layout { grid-template-columns: 1fr; } }

  /* Main editor col */
  .ed-card { background: #fff; border: 1px solid #f3f4f6; border-radius: 12px; overflow: hidden; margin-bottom: 14px; }
  .ed-card-body { padding: 18px; }
  .ed-label { font-size: .72rem; font-weight: 500; color: #374151; letter-spacing: .04em; margin-bottom: 6px; display: block; }
  .ed-input { width: 100%; padding: 9px 12px; border: 1.5px solid #e5e7eb; border-radius: 8px; font-size: .85rem; font-family: 'DM Sans', sans-serif; color: #111827; outline: none; transition: border-color .14s; background: #fff; }
  .ed-input:focus { border-color: #1a3a2a; }
  .ed-input-sm { font-size: .78rem; padding: 7px 12px; color: #6b7280; font-family: monospace; }
  .ed-slug-wrap { display: flex; align-items: stretch; gap: 0; border: 1.5px solid #e5e7eb; border-radius: 8px; overflow: hidden; transition: border-color .14s; }
  .ed-slug-wrap:focus-within { border-color: #1a3a2a; }
  .ed-slug-prefix { padding: 8px 10px; background: #f9fafb; font-size: .75rem; color: #9ca3af; border-right: 1px solid #e5e7eb; white-space: nowrap; display: flex; align-items: center; }
  .ed-slug-input { flex: 1; padding: 8px 10px; border: none; font-size: .78rem; font-family: monospace; color: #374151; outline: none; background: #fff; }

  /* WYSIWYG toolbar */
  .ed-wysiwyg-wrap { border: 1.5px solid #e5e7eb; border-radius: 8px; overflow: hidden; transition: border-color .14s; }
  .ed-wysiwyg-wrap:focus-within { border-color: #1a3a2a; }
  .ed-toolbar { display: flex; align-items: center; gap: 2px; padding: 6px 8px; border-bottom: 1px solid #f3f4f6; background: #fafaf8; flex-wrap: wrap; }
  .ed-tb-btn { width: 28px; height: 26px; border-radius: 5px; background: none; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #6b7280; transition: all .12s; }
  .ed-tb-btn:hover { background: #f3f4f6; color: #111827; }
  .ed-tb-btn.active { background: #f0fdf4; color: #1a3a2a; }
  .ed-tb-div { width: 1px; height: 16px; background: #e5e7eb; margin: 0 3px; }
  .ed-content { min-height: 280px; padding: 14px 16px; font-size: .86rem; font-family: 'DM Sans', sans-serif; line-height: 1.75; color: #374151; outline: none; }
  .ed-char-count { font-size: .65rem; color: #9ca3af; text-align: right; padding: 4px 12px 6px; border-top: 1px solid #f9fafb; background: #fafaf8; }
  .ed-content h2 { font-family: 'Lora', serif; font-size: 1.05rem; font-weight: 600; color: #111827; margin: 14px 0 6px; }
  .ed-content h3 { font-family: 'Lora', serif; font-size: .93rem; font-weight: 600; color: #374151; margin: 12px 0 5px; }
  .ed-content p { margin-bottom: 10px; }
  .ed-content ul, .ed-content ol { margin: 0 0 10px 20px; }
  .ed-content li { margin-bottom: 4px; }
  .ed-content strong { font-weight: 600; color: #111827; }
  .ed-content em { font-style: italic; }
  .ed-content u { text-decoration: underline; }
  .ed-content s { text-decoration: line-through; }
  .ed-content blockquote { border-left: 3px solid #a7f3d0; padding: 8px 14px; background: #f0fdf4; margin: 10px 0; color: #374151; font-style: italic; border-radius: 0 6px 6px 0; }
  .ed-content a { color: #1a3a2a; text-decoration: underline; }
  .ed-content img { max-width: 100%; border-radius: 8px; margin: 8px 0; }

  /* Toolbar select for headings */
  .ed-tb-select { height: 26px; border: 1px solid #e5e7eb; border-radius: 5px; font-size: .72rem; font-family: 'DM Sans', sans-serif; color: #374151; background: #fff; padding: 0 4px; outline: none; cursor: pointer; transition: border-color .12s; }
  .ed-tb-select:hover { border-color: #d1d5db; background: #f3f4f6; }

  /* Thumbnail upload card */
  .ed-thumb-area { display: flex; flex-direction: column; gap: 10px; }
  .ed-thumb-dropzone { border: 2px dashed #e5e7eb; border-radius: 10px; padding: 20px; text-align: center; cursor: pointer; transition: all .15s; background: #fafaf8; }
  .ed-thumb-dropzone:hover { border-color: #1a3a2a; background: #f0fdf4; }
  .ed-thumb-dropzone.has-file { border-color: #86efac; background: #f0fdf4; }
  .ed-thumb-ico { width: 36px; height: 36px; border-radius: 8px; background: #f3f4f6; display: flex; align-items: center; justify-content: center; margin: 0 auto 8px; color: #9ca3af; }
  .ed-thumb-lbl { font-size: .78rem; color: #6b7280; }
  .ed-thumb-sub { font-size: .67rem; color: #9ca3af; margin-top: 2px; }
  .ed-thumb-preview { display: flex; align-items: center; gap: 10px; padding: 8px 12px; border: 1px solid #bbf7d0; border-radius: 8px; background: #f0fdf4; }
  .ed-thumb-fname { font-size: .78rem; color: #166534; font-weight: 500; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ed-thumb-remove { width: 22px; height: 22px; border-radius: 5px; background: none; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #6b7280; flex-shrink: 0; transition: all .12s; }
  .ed-thumb-remove:hover { background: #fee2e2; color: #dc2626; }

  /* Tag chip input */
  .ed-tags-wrap { border: 1.5px solid #e5e7eb; border-radius: 8px; padding: 6px 8px; min-height: 42px; display: flex; flex-wrap: wrap; gap: 5px; align-items: center; background: #fff; transition: border-color .14s; cursor: text; }
  .ed-tags-wrap:focus-within { border-color: #1a3a2a; }
  .ed-tag-chip { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px 2px 10px; background: #f0fdf4; border: 1px solid #86efac; border-radius: 20px; font-size: .72rem; font-weight: 500; color: #166534; white-space: nowrap; }
  .ed-tag-x { width: 14px; height: 14px; border-radius: 50%; background: none; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #4ade80; padding: 0; line-height: 1; font-size: .7rem; transition: all .1s; }
  .ed-tag-x:hover { background: #16a34a; color: #fff; }
  .ed-tag-input { border: none; outline: none; font-size: .82rem; font-family: 'DM Sans', sans-serif; color: #374151; min-width: 120px; flex: 1; background: transparent; padding: 2px 4px; }
  .ed-tag-hint { font-size: .65rem; color: #9ca3af; margin-top: 4px; }


  /* Right meta col */
  .ed-meta-card { background: #fff; border: 1px solid #f3f4f6; border-radius: 12px; overflow: hidden; margin-bottom: 14px; }
  .ed-meta-head { padding: 11px 16px; border-bottom: 1px solid #f3f4f6; font-size: .78rem; font-weight: 500; color: #374151; }
  .ed-meta-body { padding: 14px 16px; display: flex; flex-direction: column; gap: 14px; }
  .ed-meta-row { display: flex; flex-direction: column; gap: 5px; }

  /* Published toggle in meta */
  .ed-pub-toggle { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; border-radius: 8px; border: 1.5px solid #e5e7eb; background: #fafaf8; cursor: pointer; transition: all .14s; }
  .ed-pub-toggle.on { border-color: #bbf7d0; background: #f0fdf4; }
  .ed-pub-toggle-left { display: flex; flex-direction: column; gap: 1px; }
  .ed-pub-toggle-lbl { font-size: .8rem; font-weight: 500; color: #374151; }
  .ed-pub-toggle-sub { font-size: .67rem; color: #9ca3af; }
  .ed-pub-toggle.on .ed-pub-toggle-lbl { color: #166534; }
  .ed-switch { position: relative; width: 36px; height: 20px; flex-shrink: 0; }
  .ed-switch-track { width: 36px; height: 20px; border-radius: 10px; background: #d1d5db; transition: background .2s; }
  .ed-switch.on .ed-switch-track { background: #1a3a2a; }
  .ed-switch-thumb { position: absolute; left: 3px; top: 3px; width: 14px; height: 14px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.2); transition: transform .2s; }
  .ed-switch.on .ed-switch-thumb { transform: translateX(16px); }

  /* Modal */
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.45); z-index: 100; display: flex; align-items: center; justify-content: center; padding: 16px; animation: fadeIn .15s ease; }
  @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
  .modal-box { background: #fff; border-radius: 16px; width: 100%; max-width: 420px; box-shadow: 0 20px 60px rgba(0,0,0,.2); animation: slideUp .2s ease; overflow: hidden; }
  @keyframes slideUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
  .modal-body { padding: 28px 24px 20px; }
  .modal-foot { padding: 12px 20px 18px; display: flex; gap: 10px; justify-content: flex-end; }
  .modal-danger-ico { width: 44px; height: 44px; border-radius: 12px; background: #fef2f2; display: flex; align-items: center; justify-content: center; margin: 0 auto 14px; color: #dc2626; }
  .modal-danger-title { font-family: 'Lora', serif; font-size: .98rem; font-weight: 600; color: #111827; text-align: center; margin-bottom: 8px; }
  .modal-danger-sub { font-size: .81rem; color: #6b7280; text-align: center; line-height: 1.6; }

  /* Toast */
  .ar-toast { position: fixed; bottom: 24px; right: 24px; background: #1a3a2a; color: #fff; padding: 10px 18px; border-radius: 10px; font-size: .82rem; font-family: 'DM Sans', sans-serif; z-index: 200; box-shadow: 0 4px 16px rgba(0,0,0,.2); display: flex; align-items: center; gap: 8px; animation: slideInR .2s ease; }
  @keyframes slideInR { from { opacity:0; transform: translateX(20px); } to { opacity:1; transform: translateX(0); } }

  /* Placeholder */
  .ph-wrap { flex: 1; display: flex; align-items: center; justify-content: center; padding: 40px; }
  .ph-ico { width: 52px; height: 52px; border-radius: 12px; background: #f3f4f6; display: flex; align-items: center; justify-content: center; margin: 0 auto 14px; color: #d1d5db; }

  /* split button (aksi dropdown) */
  .split-btn-wrap { position: relative; display: inline-flex; }
  .split-main { height: 27px; padding: 0 9px; border-radius: 6px 0 0 6px; font-family: 'DM Sans', sans-serif; font-size: .72rem; font-weight: 500; border: 1.5px solid #e5e7eb; border-right: none; cursor: pointer; display: flex; align-items: center; gap: 4px; background: #fff; color: #374151; transition: all .12s; white-space: nowrap; }
  .split-main:hover { background: #f9fafb; border-color: #d1d5db; }
  .split-caret { height: 27px; width: 22px; border-radius: 0 6px 6px 0; border: 1.5px solid #e5e7eb; background: #fff; color: #6b7280; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all .12s; }
  .split-caret:hover { background: #f9fafb; color: #374151; }
  .split-caret.open { background: #f3f4f6; }
  .split-dropdown { position: absolute; top: calc(100% + 4px); right: 0; background: #fff; border: 1px solid #e5e7eb; border-radius: 9px; box-shadow: 0 6px 24px rgba(0,0,0,.12); min-width: 160px; z-index: 50; overflow: hidden; animation: ddFade .12s ease; }
  @keyframes ddFade { from { opacity:0; transform:translateY(-4px); } to { opacity:1; transform:translateY(0); } }
  .split-dd-item { display: flex; align-items: center; gap: 8px; padding: 8px 13px; font-size: .79rem; color: #374151; cursor: pointer; border: none; background: none; width: 100%; text-align: left; font-family: 'DM Sans', sans-serif; transition: background .1s; white-space: nowrap; }
  .split-dd-item:hover { background: #f9fafb; }
  .split-dd-item.danger { color: #dc2626; }
  .split-dd-item.danger:hover { background: #fef2f2; }
  .split-dd-div { height: 1px; background: #f3f4f6; margin: 2px 0; }
`;

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
function Sidebar({ col, mob, active, onNav, onCloseMob }) {
  const [ddOpen, setDdOpen] = useState(false);
  const ddRef = useRef(null);
  useEffect(() => {
    const fn = (e) => {
      if (ddRef.current && !ddRef.current.contains(e.target)) setDdOpen(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);
  const sidebarCls = ["ad-sidebar", col ? "col" : "", mob ? "mob" : ""]
    .filter(Boolean)
    .join(" ");
  return (
    <>
      <div className={sidebarCls}>
        <div className="ad-sb-top">
          <div className="ad-sb-logo">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#a7f3d0"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <div className="ad-sb-brand">
            <div className="ad-sb-name">LPIH Malinau</div>
            <div className="ad-sb-sub">Panel Admin</div>
          </div>
        </div>
        <nav className="ad-nav">
          <div className="ad-nav-sec">Utama</div>
          {NAV.filter((n) => !n.saOnly).map((n) => (
            <button
              key={n.id}
              className={`ad-nav-item${active === n.id ? " act" : ""}`}
              onClick={() => onNav(n.id)}
            >
              <span className="ad-nav-icon">
                <n.Icon />
              </span>
              <span className="ad-nav-label">{n.label}</span>
            </button>
          ))}
          <div className="ad-nav-sec">Konten</div>
          {NAV.filter(
            (n) =>
              n.saOnly && ["sekolah", "artikel", "testimoni"].includes(n.id),
          ).map((n) => (
            <button
              key={n.id}
              className={`ad-nav-item${active === n.id ? " act" : ""}`}
              onClick={() => onNav(n.id)}
            >
              <span className="ad-nav-icon">
                <n.Icon />
              </span>
              <span className="ad-nav-label">{n.label}</span>
            </button>
          ))}
          <div className="ad-nav-sec">Sistem</div>
          {NAV.filter(
            (n) => n.saOnly && ["pengguna", "settings"].includes(n.id),
          ).map((n) => (
            <button
              key={n.id}
              className={`ad-nav-item${active === n.id ? " act" : ""}`}
              onClick={() => onNav(n.id)}
            >
              <span className="ad-nav-icon">
                <n.Icon />
              </span>
              <span className="ad-nav-label">{n.label}</span>
            </button>
          ))}
        </nav>
        <div className="ad-sb-user" ref={ddRef}>
          {ddOpen && (
            <div className="ad-dd">
              <div className="ad-dd-head">
                <div className="ad-dd-hname">{MOCK_ADMIN.nama}</div>
                <div className="ad-dd-hrole">Superadmin</div>
              </div>
              <button className="ad-dd-item">
                <Ic.user /> Profil & Ganti Password
              </button>
              <div className="ad-dd-div" />
              <button className="ad-dd-item">
                <Ic.logout /> Backup Data JSON
              </button>
              <button className="ad-dd-item">
                <Ic.logout /> Restore Data JSON
              </button>
              <div className="ad-dd-div" />
              <button className="ad-dd-item danger">
                <Ic.logout /> Keluar
              </button>
            </div>
          )}
          <button className="ad-user-btn" onClick={() => setDdOpen((o) => !o)}>
            <div className="ad-user-av">{getInitials(MOCK_ADMIN.nama)}</div>
            <div className="ad-user-info" style={{ flex: 1, minWidth: 0 }}>
              <div className="ad-user-name">{MOCK_ADMIN.nama}</div>
              <div className="ad-user-role">Superadmin</div>
            </div>
            <span className="ad-user-chev">
              <Ic.chevron />
            </span>
          </button>
        </div>
      </div>
      <div
        className={`ad-sidebar-ov${mob ? " mob" : ""}`}
        onClick={onCloseMob}
      />
    </>
  );
}

// ─── TOGGLE COMPONENT ─────────────────────────────────────────────────────────
function Toggle({ checked, onChange }) {
  return (
    <label className="ar-toggle" onClick={(e) => e.stopPropagation()}>
      <input type="checkbox" checked={checked} onChange={onChange} />
      <div className="ar-toggle-track" />
      <div className="ar-toggle-thumb" />
    </label>
  );
}

// ─── DELETE CONFIRM MODAL ─────────────────────────────────────────────────────
function ModalDeleteConfirm({ judul, onConfirm, onClose }) {
  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-box">
        <div className="modal-body">
          <div className="modal-danger-ico">
            <Ic.trash />
          </div>
          <div className="modal-danger-title">Hapus Artikel</div>
          <p className="modal-danger-sub">
            Artikel <strong>"{judul}"</strong> akan dihapus secara permanen.
            <br />
            Tindakan ini tidak dapat dibatalkan.
          </p>
        </div>
        <div className="modal-foot">
          <button className="btn-ghost" onClick={onClose}>
            Batal
          </button>
          <button className="btn-danger" onClick={onConfirm}>
            Ya, Hapus
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── TOAST ────────────────────────────────────────────────────────────────────
function Toast({ msg, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2600);
    return () => clearTimeout(t);
  }, [msg]);
  if (!msg) return null;
  return (
    <div className="ar-toast">
      <Ic.check />
      {msg}
    </div>
  );
}

function TagChipInput({ tags, onChange }) {
  const [inputVal, setInputVal] = useState("");
  const inputRef = useRef(null);

  const addTag = (raw) => {
    const val = raw
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");
    if (!val) return;
    if (tags.includes(val)) return; // no duplikat
    if (tags.length >= MAX_TAGS) return;
    if (val.length > MAX_TAG_LEN) return;
    onChange([...tags, val]);
    setInputVal("");
  };

  const removeTag = (idx) => {
    onChange(tags.filter((_, i) => i !== idx));
  };

  const handleKeyDown = (e) => {
    if (["Enter", ",", "Tab"].includes(e.key)) {
      e.preventDefault();
      addTag(inputVal);
    } else if (e.key === "Backspace" && inputVal === "" && tags.length > 0) {
      onChange(tags.slice(0, -1));
    }
  };

  return (
    <div>
      <div className="ed-tags-wrap" onClick={() => inputRef.current?.focus()}>
        {tags.map((tag, i) => (
          <span key={tag} className="ed-tag-chip">
            #{tag}
            <button
              className="ed-tag-x"
              onMouseDown={(e) => {
                e.preventDefault();
                removeTag(i);
              }}
              title="Hapus tag"
            >
              ×
            </button>
          </span>
        ))}
        {tags.length < MAX_TAGS && (
          <input
            ref={inputRef}
            className="ed-tag-input"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => {
              if (inputVal.trim()) addTag(inputVal);
            }}
            placeholder={
              tags.length === 0 ? "Tambahkan tag lalu tekan Enter..." : ""
            }
          />
        )}
      </div>
      <div className="ed-tag-hint">
        Tekan <strong>Enter</strong>, <strong>koma</strong>, atau{" "}
        <strong>Tab</strong> untuk menambah tag · Maks {MAX_TAGS} tag ·{" "}
        {tags.length}/{MAX_TAGS}
        {tags.length >= MAX_TAGS && (
          <span style={{ color: "#f59e0b", marginLeft: 6 }}>
            Batas tag tercapai
          </span>
        )}
      </div>
    </div>
  );
}

// ─── THUMBNAIL UPLOAD ─────────────────────────────────────────────────────────
function ThumbnailUpload({ value, onChange }) {
  const fileRef = useRef(null);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    onChange(file.name);
    e.target.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    onChange(file.name);
  };

  return (
    <div className="ed-thumb-area">
      {value ? (
        <div className="ed-thumb-preview">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#16a34a"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          <span className="ed-thumb-fname">{value}</span>
          <button
            className="ed-thumb-remove"
            onClick={() => onChange("")}
            title="Hapus thumbnail"
          >
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      ) : (
        <div
          className="ed-thumb-dropzone"
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
        >
          <div className="ed-thumb-ico">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </div>
          <div className="ed-thumb-lbl">Klik untuk pilih gambar</div>
          <div className="ed-thumb-sub">
            atau drag &amp; drop di sini · JPG, PNG, WebP
          </div>
        </div>
      )}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handleFile}
      />
      {value && (
        <div style={{ fontSize: ".67rem", color: "#9ca3af" }}>
          Hanya nama file yang disimpan, bukan data gambar. Pastikan file
          tersedia di folder assets proyek.
        </div>
      )}
    </div>
  );
}

// ─── EDITOR FORM ──────────────────────────────────────────────────────────────
function EditorForm({ initialData, onBack, onSave }) {
  const isEdit = !!initialData?.id;
  const [judul, setJudul] = useState(initialData?.judul || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [slugManual, setSlugManual] = useState(false);
  const [kategori, setKategori] = useState(
    initialData?.kategori || KATEGORI_LIST[0],
  );
  const [author, setAuthor] = useState(initialData?.author || MOCK_ADMIN.nama);
  const [tanggal, setTanggal] = useState(
    initialData?.tanggal || new Date().toISOString().slice(0, 10),
  );
  const [published, setPublished] = useState(initialData?.published ?? false);
  const [tags, setTags] = useState(initialData?.tags || []);
  const [thumbnail, setThumbnail] = useState(initialData?.thumbnail || "");
  const [konten, setKonten] = useState(initialData?.konten || "");

  const handleJudulChange = (val) => {
    setJudul(val);
    if (!slugManual) setSlug(slugify(val));
  };

  const handleSave = () => {
    onSave({
      id: initialData?.id || `a${Date.now()}`,
      judul,
      slug,
      kategori,
      author,
      tanggal,
      published,
      thumbnail,
      tags,
      konten,
    });
  };

  return (
    <div className="ad-page">
      {/* Topbar editor */}
      <div className="ed-topbar">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="ed-back-btn" onClick={onBack}>
            <Ic.arrowLeft /> Kembali
          </button>
          <div>
            <div className="ed-title-h">
              {isEdit ? "Edit Artikel" : "Tulis Artikel Baru"}
            </div>
            <div className="ed-sub">
              {isEdit
                ? `Mengedit: ${initialData.judul}`
                : "Buat konten baru untuk blog LPIH"}
            </div>
          </div>
        </div>
        <div className="ed-actions">
          <button className="btn-ghost" onClick={onBack}>
            Batal
          </button>
          <button className="btn-primary" onClick={handleSave}>
            <Ic.check /> {isEdit ? "Simpan Perubahan" : "Terbitkan Artikel"}
          </button>
        </div>
      </div>

      <div className="ed-layout">
        {/* Kolom kiri — konten */}
        <div>
          {/* Judul */}
          <div className="ed-card">
            <div
              className="ed-card-body"
              style={{ display: "flex", flexDirection: "column", gap: 14 }}
            >
              <div>
                <label className="ed-label">
                  Judul Artikel <span style={{ color: "#dc2626" }}>*</span>
                </label>
                <input
                  className="ed-input"
                  placeholder="Masukkan judul artikel..."
                  value={judul}
                  onChange={(e) => handleJudulChange(e.target.value)}
                />
              </div>
              <div>
                <label className="ed-label">Slug URL</label>
                <div className="ed-slug-wrap">
                  <span className="ed-slug-prefix">/blog/</span>
                  <input
                    className="ed-slug-input"
                    placeholder="slug-artikel"
                    value={slug}
                    onChange={(e) => {
                      setSlug(e.target.value);
                      setSlugManual(true);
                    }}
                  />
                </div>
                <div
                  style={{ fontSize: ".65rem", color: "#9ca3af", marginTop: 4 }}
                >
                  Auto-generate dari judul. Bisa diedit manual.
                </div>
              </div>
            </div>
          </div>

          {/* Konten WYSIWYG */}
          <div className="ed-card">
            <div
              style={{
                padding: "12px 16px 0",
                borderBottom: "1px solid #f3f4f6",
              }}
            >
              <span
                style={{
                  fontSize: ".78rem",
                  fontWeight: 500,
                  color: "#374151",
                }}
              >
                Konten Artikel
              </span>
            </div>
            <WysiwygEditor
              value={konten}
              onChange={setKonten}
              placeholder="Mulai menulis konten artikel di sini..."
              minHeight="360px"
              showCharCount={true}
            />
          </div>
        </div>

        {/* Kolom kanan — meta */}
        <div>
          {/* Thumbnail */}
          <div className="ed-meta-card">
            <div className="ed-meta-head">Gambar Thumbnail</div>
            <div className="ed-meta-body">
              <ThumbnailUpload value={thumbnail} onChange={setThumbnail} />
            </div>
          </div>

          {/* Tags */}
          <div className="ed-meta-card">
            <div className="ed-meta-head">Tag Artikel</div>
            <div className="ed-meta-body">
              <TagChipInput tags={tags} onChange={setTags} />
            </div>
          </div>

          {/* Published */}
          <div className="ed-meta-card">
            <div className="ed-meta-head">Status Publikasi</div>
            <div className="ed-meta-body">
              <button
                className={`ed-pub-toggle${published ? " on" : ""}`}
                onClick={() => setPublished((p) => !p)}
              >
                <div className="ed-pub-toggle-left">
                  <span className="ed-pub-toggle-lbl">
                    {published ? "Published" : "Draft"}
                  </span>
                  <span className="ed-pub-toggle-sub">
                    {published
                      ? "Tampil di blog publik"
                      : "Tersimpan sebagai draft"}
                  </span>
                </div>
                <div className={`ed-switch${published ? " on" : ""}`}>
                  <div className="ed-switch-track" />
                  <div className="ed-switch-thumb" />
                </div>
              </button>
            </div>
          </div>

          {/* Meta info */}
          <div className="ed-meta-card">
            <div className="ed-meta-head">Informasi Artikel</div>
            <div className="ed-meta-body">
              <div className="ed-meta-row">
                <label className="ed-label">Kategori</label>
                <select
                  className="ar-select"
                  style={{ width: "100%" }}
                  value={kategori}
                  onChange={(e) => setKategori(e.target.value)}
                >
                  {KATEGORI_LIST.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>
              <div className="ed-meta-row">
                <label className="ed-label">Author</label>
                <input
                  className="ed-input"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Nama penulis"
                />
              </div>
              <div className="ed-meta-row">
                <label className="ed-label">Tanggal Terbit</label>
                <input
                  className="ed-input"
                  type="date"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Tip */}
          <div
            style={{
              background: "#f0fdf4",
              border: "1px solid #bbf7d0",
              borderRadius: 10,
              padding: "12px 14px",
            }}
          >
            <div
              style={{
                fontSize: ".72rem",
                fontWeight: 500,
                color: "#166534",
                marginBottom: 4,
              }}
            >
              💡 Tips
            </div>
            <div
              style={{ fontSize: ".72rem", color: "#4b7c5b", lineHeight: 1.6 }}
            >
              Atur status ke <strong>Published</strong> agar artikel langsung
              tampil di halaman Blog publik. Draft hanya terlihat dari panel
              admin.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Split Button Artikel ─────────────────────────────────────────────────────
function SplitButtonArtikel({ art, onEdit, onTogglePublished, onDelete }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const fn = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, [open]);
  const close = () => setOpen(false);
  return (
    <div className="split-btn-wrap" ref={ref}>
      <button
        className="split-main"
        onClick={() => {
          close();
          onEdit(art);
        }}
      >
        <Ic.edit /> Edit
      </button>
      <button
        className={`split-caret ${open ? "open" : ""}`}
        onClick={() => setOpen((o) => !o)}
        title="Aksi lainnya"
      >
        <Ic.chevron />
      </button>
      {open && (
        <div className="split-dropdown">
          <button
            className="split-dd-item"
            onClick={() => {
              close();
              onTogglePublished(art.id);
            }}
          >
            {art.published ? (
              <>
                <Ic.eye /> Jadikan Draft
              </>
            ) : (
              <>
                <Ic.check /> Publikasikan
              </>
            )}
          </button>
          <div className="split-dd-div" />
          <button
            className="split-dd-item danger"
            onClick={() => {
              close();
              onDelete(art);
            }}
          >
            <Ic.trash /> Hapus
          </button>
        </div>
      )}
    </div>
  );
}

// ─── ARTIKEL LIST PAGE ────────────────────────────────────────────────────────
function ArtikelPage() {
  const navigate = useNavigate();
  const db = useDB();

  const loadData = () => {
    const stored = db.getAll("artikel");
    return stored.length > 0 ? stored : INITIAL_ARTIKEL;
  };

  const [data, setData] = useState(loadData);
  const [search, setSearch] = useState("");
  const [filterKat, setFilterKat] = useState("semua");
  const [filterPub, setFilterPub] = useState("semua");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  // Re-load setiap kali halaman di-mount (setelah kembali dari form)
  useEffect(() => {
    setData(loadData());
  }, []);

  const showToast = (msg) => setToast(msg);

  const handleTogglePublished = (id) => {
    const item = data.find((a) => a.id === id);
    if (item) db.update("artikel", id, { published: !item.published });
    setData((d) =>
      d.map((a) => (a.id === id ? { ...a, published: !a.published } : a)),
    );
  };
  const handleDelete = () => {
    db.remove("artikel", deleteTarget.id);
    setData((d) => d.filter((a) => a.id !== deleteTarget.id));
    setDeleteTarget(null);
    showToast("Artikel berhasil dihapus.");
  };

  // Filter
  const filtered = data.filter((a) => {
    const matchSearch =
      a.judul.toLowerCase().includes(search.toLowerCase()) ||
      a.author.toLowerCase().includes(search.toLowerCase());
    const matchKat = filterKat === "semua" || a.kategori === filterKat;
    const matchPub =
      filterPub === "semua" ||
      (filterPub === "published" ? a.published : !a.published);
    return matchSearch && matchKat && matchPub;
  });

  const totalPub = data.filter((a) => a.published).length;
  const totalDraft = data.filter((a) => !a.published).length;

  return (
    <div className="ad-page">
      <div className="ar-topbar">
        <div>
          <div className="ar-title">Artikel Blog</div>
          <div className="ar-sub">
            Kelola konten artikel yang tampil di halaman publik
          </div>
        </div>
        <button
          className="btn-primary"
          onClick={() => navigate("/admin/artikel/tambah")}
        >
          <Ic.plus /> Tulis Artikel Baru
        </button>
      </div>

      {/* Stats */}
      <div className="ar-stats">
        <div className="ar-stat">
          <div className="ar-stat-val">{data.length}</div>
          <div className="ar-stat-lbl">Total Artikel</div>
        </div>
        <div className="ar-stat">
          <div className="ar-stat-val" style={{ color: "#166534" }}>
            {totalPub}
          </div>
          <div className="ar-stat-lbl">Published</div>
        </div>
        <div className="ar-stat">
          <div className="ar-stat-val" style={{ color: "#9ca3af" }}>
            {totalDraft}
          </div>
          <div className="ar-stat-lbl">Draft</div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="ar-toolbar">
        <div className="ar-search-wrap">
          <span className="ar-search-ico">
            <Ic.search />
          </span>
          <input
            className="ar-search"
            placeholder="Cari judul atau author..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="ar-select"
          value={filterKat}
          onChange={(e) => setFilterKat(e.target.value)}
        >
          <option value="semua">Semua Kategori</option>
          {KATEGORI_LIST.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
        <select
          className="ar-select"
          value={filterPub}
          onChange={(e) => setFilterPub(e.target.value)}
        >
          <option value="semua">Semua Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {/* Table */}
      <div className="ar-table-wrap">
        {filtered.length === 0 ? (
          <div className="ar-empty">
            <div className="ar-empty-ico">
              <Ic.artikel />
            </div>
            <div className="ar-empty-txt">Tidak ada artikel ditemukan</div>
            <div className="ar-empty-sub">
              {search || filterKat !== "semua" || filterPub !== "semua"
                ? "Coba ubah filter atau kata kunci pencarian."
                : 'Belum ada artikel. Klik "Tulis Artikel Baru" untuk mulai.'}
            </div>
          </div>
        ) : (
          <table className="ar-table">
            <thead>
              <tr>
                <th className="ar-th">Judul & Slug</th>
                <th className="ar-th">Kategori</th>
                <th className="ar-th">Author</th>
                <th className="ar-th">Tanggal</th>
                <th className="ar-th">Status</th>
                <th className="ar-th" style={{ textAlign: "right" }}>
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((art) => (
                <tr key={art.id} className="ar-tr">
                  <td className="ar-td" style={{ maxWidth: 300 }}>
                    <div className="ar-judul">{art.judul}</div>
                    <div className="ar-slug">/blog/{art.slug}</div>
                    {/* Tags & thumbnail indicator */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        marginTop: 5,
                        flexWrap: "wrap",
                      }}
                    >
                      {art.thumbnail && (
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 3,
                            fontSize: ".62rem",
                            color: "#9ca3af",
                            background: "#f9fafb",
                            border: "1px solid #f3f4f6",
                            borderRadius: 4,
                            padding: "1px 5px",
                          }}
                        >
                          <svg
                            width="9"
                            height="9"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect x="3" y="3" width="18" height="18" rx="2" />
                            <circle cx="8.5" cy="8.5" r="1.5" />
                            <polyline points="21 15 16 10 5 21" />
                          </svg>
                          {art.thumbnail}
                        </span>
                      )}
                      {art.tags?.length > 0 &&
                        art.tags.map((t) => (
                          <span
                            key={t}
                            style={{
                              fontSize: ".6rem",
                              color: "#059669",
                              background: "#ecfdf5",
                              border: "1px solid #a7f3d0",
                              borderRadius: 10,
                              padding: "1px 6px",
                            }}
                          >
                            #{t}
                          </span>
                        ))}
                    </div>
                  </td>
                  <td className="ar-td">
                    <span className="ar-kat">{art.kategori}</span>
                  </td>
                  <td
                    className="ar-td"
                    style={{
                      whiteSpace: "nowrap",
                      color: "#6b7280",
                      fontSize: ".8rem",
                    }}
                  >
                    {art.author}
                  </td>
                  <td
                    className="ar-td"
                    style={{
                      whiteSpace: "nowrap",
                      color: "#6b7280",
                      fontSize: ".8rem",
                    }}
                  >
                    {formatDate(art.tanggal)}
                  </td>
                  <td className="ar-td">
                    <div className="ar-toggle-wrap">
                      <Toggle
                        checked={art.published}
                        onChange={() => handleTogglePublished(art.id)}
                      />
                      <span
                        className={`ar-pub-lbl${art.published ? " on" : ""}`}
                      >
                        {art.published ? "Published" : "Draft"}
                      </span>
                    </div>
                  </td>
                  <td className="ar-td" style={{ textAlign: "right" }}>
                    <SplitButtonArtikel
                      art={art}
                      onEdit={(a) => navigate(`/admin/artikel/edit/${a.id}`)}
                      onTogglePublished={handleTogglePublished}
                      onDelete={setDeleteTarget}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modals */}
      {deleteTarget && (
        <ModalDeleteConfirm
          judul={deleteTarget.judul}
          onConfirm={handleDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}
      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
    </div>
  );
}

// ─── PLACEHOLDER ──────────────────────────────────────────────────────────────

// ─── PAGE EXPORT ─────────────────────────────────────────────────────────────
export default function AdminArtikelPage() {
  const navigate = useNavigate();
  const { isAuthenticated, requireSuperAdmin, getAdminSession, logout } =
    useAdminAuth();

  useEffect(() => {
    if (!isAuthenticated()) navigate("/admin", { replace: true });
    else if (!requireSuperAdmin())
      navigate("/admin/dashboard", { replace: true });
  }, []);

  const session = getAdminSession();
  const admin = session
    ? { nama: session.nama, role: session.role, sekolah_id: session.sekolah_id }
    : { nama: "Admin", role: "superadmin", sekolah_id: null };

  function handleLogout() {
    logout();
    navigate("/admin", { replace: true });
  }
  const { handleBackup, handleRestore } = useBackupRestore();

  return (
    <>
      <style>{css}</style>
      <AdminLayout
        admin={admin}
        onLogout={handleLogout}
        onBackup={isSA ? handleBackup : undefined}
        onRestore={isSA ? handleRestore : undefined}
      >
        <ArtikelPage />
      </AdminLayout>
    </>
  );
}
