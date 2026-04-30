import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import useAdminAuth from "../../hooks/useAdminAuth";
import WysiwygEditor from "../../components/ui/WysiwygEditor";
import { getFotoUrl } from "../../utils/formatters";

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const MOCK_ADMIN = {
  id: "adm0",
  role: "superadmin",
  nama: "Super Admin LPIH",
  sekolah_id: null,
};

const MOCK_ADMIN_USERS = [
  {
    id: "adm0",
    nama: "Super Admin LPIH",
    username: "superadmin",
    role: "superadmin",
    sekolah_id: null,
  },
  {
    id: "adm1",
    nama: "Pak Budi Santoso",
    username: "budi.tk",
    role: "admin_sekolah",
    sekolah_id: "sch1",
  },
  {
    id: "adm2",
    nama: "Ibu Rahmawati",
    username: "rahma.sd",
    role: "admin_sekolah",
    sekolah_id: "sch2",
  },
  {
    id: "adm3",
    nama: "Pak Hendra Gunawan",
    username: "hendra.smp",
    role: "admin_sekolah",
    sekolah_id: "sch3",
  },
  {
    id: "adm4",
    nama: "Ibu Susilawati",
    username: "susi.sma",
    role: "admin_sekolah",
    sekolah_id: "sch4",
  },
  {
    id: "adm5",
    nama: "Pak Rizal Fadhilah",
    username: "rizal.sa",
    role: "superadmin",
    sekolah_id: null,
  },
  {
    id: "adm6",
    nama: "Bu Hartini",
    username: "hartini",
    role: "admin_sekolah",
    sekolah_id: null,
  }, // belum assign
];

const MOCK_SEKOLAH_INIT = [
  {
    id: "sch1",
    nama: "TK Islam Terpadu",
    jenjang: "TK",
    logo: "",
    foto: "",
    deskripsi:
      "TK Islam Terpadu LPIH Malinau berdiri sejak 2010, dengan kurikulum tematik berbasis nilai islami.",
    no_admin_wa: "6281234560001",
    admin_id: "adm1",
    siswa_aktif: 48,
    created_at: "2026-01-01",
  },
  {
    id: "sch2",
    nama: "SD Integral Malinau",
    jenjang: "SD",
    logo: "",
    foto: "",
    deskripsi:
      "SD Integral Malinau mengintegrasikan kurikulum nasional dengan pendidikan karakter Islam.",
    no_admin_wa: "6281234560002",
    admin_id: "adm2",
    siswa_aktif: 210,
    created_at: "2026-01-01",
  },
  {
    id: "sch3",
    nama: "SMP IT Al-Hikmah",
    jenjang: "SMP",
    logo: "",
    foto: "",
    deskripsi:
      "SMP IT Al-Hikmah fokus pada pembinaan karakter dan prestasi akademik siswa.",
    no_admin_wa: "6281234560003",
    admin_id: "adm3",
    siswa_aktif: 135,
    created_at: "2026-01-01",
  },
  {
    id: "sch4",
    nama: "SMA IT Malinau",
    jenjang: "SMA",
    logo: "",
    foto: "",
    deskripsi:
      "SMA IT Malinau mempersiapkan lulusan yang siap kuliah dan berkarakter islami.",
    no_admin_wa: "6281234560004",
    admin_id: "adm4",
    siswa_aktif: 98,
    created_at: "2026-01-01",
  },
];


function formatTgl(str) {
  if (!str) return "—";
  return new Date(str).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function rupiah(n) {
  return "Rp " + Number(n).toLocaleString("id-ID");
}

// ─── ICONS ────────────────────────────────────────────────────────────────────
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
      <line x1="12" y1="18" x2="12" y2="12" />
      <line x1="9" y1="15" x2="15" y2="15" />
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
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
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
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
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
  download: () => (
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
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  ),
  upload: () => (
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
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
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
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  ),
  eye: () => (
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
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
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
  image: () => (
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
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  ),
  phone: () => (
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
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.54 2.18L6.53 2a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.18 6.18l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  ),
  users: () => (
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
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  alertCircle: () => (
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
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
  check: () => (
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
      <polyline points="20 6 9 17 4 12" />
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
  userPlus: () => (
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
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <line x1="20" y1="8" x2="20" y2="14" />
      <line x1="17" y1="11" x2="23" y2="11" />
    </svg>
  ),
};

const JENJANG_STYLE = {
  TK: {
    bg: "#f5f3ff",
    color: "#6d28d9",
    border: "#ede9fe",
    card: "#f5f3ff",
    cardBorder: "#ddd6fe",
    dot: "#7c3aed",
  },
  SD: {
    bg: "#f0fdf4",
    color: "#166534",
    border: "#bbf7d0",
    card: "#f0fdf4",
    cardBorder: "#86efac",
    dot: "#16a34a",
  },
  SMP: {
    bg: "#eff6ff",
    color: "#1e40af",
    border: "#bfdbfe",
    card: "#eff6ff",
    cardBorder: "#93c5fd",
    dot: "#2563eb",
  },
  SMA: {
    bg: "#fffbeb",
    color: "#92400e",
    border: "#fde68a",
    card: "#fffbeb",
    cardBorder: "#fcd34d",
    dot: "#d97706",
  },
};

function JBadge({ j }) {
  const s = JENJANG_STYLE[j] || JENJANG_STYLE.SD;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "2px 8px",
        borderRadius: 20,
        fontSize: ".62rem",
        fontWeight: 600,
        background: s.bg,
        color: s.color,
        border: `1px solid ${s.border}`,
      }}
    >
      {j}
    </span>
  );
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const css = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  .ad-root {
    display: flex; min-height: 100vh;
    background: #f9f7f4;
    font-family: 'DM Sans', sans-serif; color: #111827;
    overflow-x: hidden;
  }
  .ad-sidebar {
    width: 224px; flex-shrink: 0;
    background: #fff; border-right: 1px solid #f3f4f6;
    display: flex; flex-direction: column;
    position: fixed; top: 0; left: 0; bottom: 0; z-index: 40;
    transition: transform .24s ease, width .24s ease;
  }
  .ad-sidebar.col { width: 64px; }
  .ad-sidebar-ov {
    display: none; position: fixed; inset: 0;
    background: rgba(0,0,0,.35); z-index: 39;
  }
  .ad-main { flex: 1; margin-left: 224px; display: flex; flex-direction: column; min-height: 100vh; transition: margin-left .24s ease; overflow-x: hidden; min-width: 0; }
  .ad-main.col { margin-left: 64px; }
  @media (max-width: 1023px) and (min-width: 768px) {
    .ad-main { margin-left: 64px; }
    .ad-main.col { margin-left: 64px; }
    .ad-main.tab-exp { margin-left: 224px; }
    .ad-mob-btn { display: none !important; }
    .ad-tab-btn { display: flex !important; }
    .ad-desk-btn { display: none !important; }
  }
  @media (max-width: 767px) {
    .ad-main, .ad-main.col, .ad-main.tab-exp { margin-left: 0 !important; }
    .ad-sidebar { transform: translateX(-100%); width: 224px !important; }
    .ad-sidebar.mob { transform: translateX(0); }
    .ad-sidebar-ov.mob { display: block; }
    .ad-mob-btn { display: flex !important; }
    .ad-tab-btn { display: none !important; }
    .ad-desk-btn { display: none !important; }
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
  .ad-sb-user { border-top: 1px solid #f3f4f6; padding: 8px 8px; flex-shrink: 0; position: relative; }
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
  .ad-header { height: 56px; display: flex; align-items: center; justify-content: space-between; padding: 0 16px 0 20px; background: #fff; border-bottom: 1px solid #f3f4f6; position: sticky; top: 0; z-index: 30; flex-shrink: 0; }
  .ad-header-l { display: flex; align-items: center; gap: 10px; }
  .ad-header-title { font-family: 'Lora', serif; font-size: 1rem; font-weight: 600; color: #111827; }
  .ad-icon-btn { width: 34px; height: 34px; border-radius: 7px; background: none; border: 1.5px solid #e5e7eb; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #6b7280; transition: all .15s; flex-shrink: 0; }
  .ad-icon-btn:hover { background: #f9fafb; border-color: #d1d5db; color: #111827; }
  .ad-mob-btn  { display: none; }
  .ad-tab-btn  { display: none; }
  .ad-desk-btn { display: flex; }
  @media (max-width: 767px)  { .ad-mob-btn { display: flex; } .ad-desk-btn { display: none; } }
  @media (min-width: 768px) and (max-width: 1023px) { .ad-tab-btn { display: flex; } .ad-desk-btn { display: none; } }
  .ad-page { padding: 26px 26px 56px; flex: 1; }
  @media (max-width: 640px) { .ad-page { padding: 18px 14px 48px; } }
  .ad-ptitle { font-family: 'Lora', serif; font-size: 1.3rem; font-weight: 600; color: #111827; }
  .ad-psub   { font-size: .77rem; color: #9ca3af; margin-top: 3px; font-weight: 300; }

  /* Card */
  .ad-card { background: #fff; border: 1px solid #f3f4f6; border-radius: 12px; overflow: visible; min-width: 0; }
  .ad-card-head { display: flex; align-items: center; justify-content: space-between; padding: 13px 18px; border-bottom: 1px solid #f9fafb; flex-wrap: wrap; gap: 10px; }
  .ad-card-title { font-size: .84rem; font-weight: 500; color: #111827; }

  /* Table */
  .ad-table { width: 100%; border-collapse: collapse; }
  .ad-table thead th { font-size: .64rem; letter-spacing: .1em; text-transform: uppercase; color: #9ca3af; font-weight: 500; padding: 9px 18px; text-align: left; border-bottom: 1px solid #f3f4f6; white-space: nowrap; background: #fafafa; }
  .ad-table tbody tr { border-bottom: 1px solid #f9fafb; transition: background .1s; }
  .ad-table tbody tr:last-child { border-bottom: none; }
  .ad-table tbody tr:hover { background: #fafafa; }
  .ad-table tbody td { padding: 11px 18px; font-size: .81rem; color: #111827; }
  .td-m { color: #9ca3af !important; font-size: .76rem !important; }

  /* Search */
  .pg-search { display: flex; align-items: center; gap: 8px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 0 10px; height: 34px; }
  .pg-search input { border: none; background: none; outline: none; font-family: 'DM Sans', sans-serif; font-size: .8rem; color: #111827; width: 180px; }
  .pg-search input::placeholder { color: #d1d5db; }

  /* Buttons */
  .btn-prim { display: inline-flex; align-items: center; gap: 6px; padding: 0 14px; height: 34px; border-radius: 8px; background: #1a3a2a; color: #fff; font-family: 'DM Sans', sans-serif; font-size: .8rem; font-weight: 500; border: none; cursor: pointer; transition: background .15s; white-space: nowrap; }
  .btn-prim:hover { background: #14422f; }
  .btn-sm { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 6px; font-size: .74rem; font-family: 'DM Sans', sans-serif; border: 1px solid #e5e7eb; background: #fff; color: #374151; cursor: pointer; transition: all .12s; white-space: nowrap; }
  .btn-sm:hover { background: #f9fafb; border-color: #d1d5db; }
  .btn-sm.danger { color: #dc2626; border-color: #fecaca; }
  .btn-sm.danger:hover { background: #fef2f2; }
  .btn-sm.primary { color: #1a3a2a; border-color: #bbf7d0; }
  .btn-sm.primary:hover { background: #f0fdf4; }

  /* Modal */
  .modal-ov { position: fixed; inset: 0; background: rgba(0,0,0,.4); z-index: 60; display: flex; align-items: center; justify-content: center; padding: 16px; animation: fadeIn .15s ease; }
  @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
  .modal-box { background: #fff; border-radius: 14px; width: 100%; max-width: 560px; box-shadow: 0 8px 40px rgba(0,0,0,.15); animation: slideUp .2s ease; overflow: hidden; }
  @keyframes slideUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
  .modal-head { padding: 18px 22px 14px; border-bottom: 1px solid #f3f4f6; display: flex; align-items: center; justify-content: space-between; }
  .modal-title { font-family: 'Lora', serif; font-size: 1rem; font-weight: 600; color: #111827; }
  .modal-close { width: 28px; height: 28px; border-radius: 6px; border: none; background: none; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #9ca3af; }
  .modal-close:hover { background: #f9fafb; color: #374151; }
  .modal-body { padding: 20px 22px; display: flex; flex-direction: column; gap: 14px; max-height: 72vh; overflow-y: auto; }
  .modal-foot { padding: 14px 22px; border-top: 1px solid #f3f4f6; display: flex; gap: 8px; justify-content: flex-end; }

  /* Form */
  .fm-group { display: flex; flex-direction: column; gap: 5px; }
  .fm-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  @media (max-width: 480px) { .fm-row { grid-template-columns: 1fr; } }
  .fm-label { font-size: .73rem; font-weight: 500; color: #374151; }
  .fm-label .req { color: #dc2626; margin-left: 2px; }
  .fm-input { height: 36px; border: 1.5px solid #e5e7eb; border-radius: 8px; padding: 0 11px; font-family: 'DM Sans', sans-serif; font-size: .82rem; color: #111827; outline: none; transition: border-color .15s; width: 100%; }
  .fm-input:focus { border-color: #1a3a2a; }
  .fm-select { height: 36px; border: 1.5px solid #e5e7eb; border-radius: 8px; padding: 0 11px; font-family: 'DM Sans', sans-serif; font-size: .82rem; color: #111827; outline: none; transition: border-color .15s; width: 100%; background: #fff; cursor: pointer; }
  .fm-select:focus { border-color: #1a3a2a; }
  .fm-textarea { border: 1.5px solid #e5e7eb; border-radius: 8px; padding: 9px 11px; font-family: 'DM Sans', sans-serif; font-size: .82rem; color: #111827; outline: none; transition: border-color .15s; width: 100%; resize: vertical; min-height: 72px; line-height: 1.5; }
  .fm-textarea:focus { border-color: #1a3a2a; }
  .fm-hint { font-size: .68rem; color: #9ca3af; }
  .fm-error { font-size: .68rem; color: #dc2626; }

  /* Upload box */
  .upload-box { border: 1.5px dashed #d1d5db; border-radius: 8px; padding: 12px; display: flex; align-items: center; gap: 10px; cursor: pointer; transition: border-color .15s, background .15s; }
  .upload-box:hover { border-color: #1a3a2a; background: #f9fafb; }
  .upload-preview { width: 44px; height: 44px; border-radius: 7px; object-fit: cover; border: 1px solid #f3f4f6; flex-shrink: 0; }
  .upload-placeholder { width: 44px; height: 44px; border-radius: 7px; background: #f9fafb; border: 1px solid #f3f4f6; display: flex; align-items: center; justify-content: center; color: #d1d5db; flex-shrink: 0; }

  /* Confirm modal */
  .confirm-box { background: #fff; border-radius: 14px; width: 100%; max-width: 380px; box-shadow: 0 8px 40px rgba(0,0,0,.15); animation: slideUp .2s ease; overflow: hidden; }
  .confirm-head { padding: 18px 22px 14px; }
  .confirm-icon { width: 38px; height: 38px; border-radius: 10px; background: #fef2f2; display: flex; align-items: center; justify-content: center; color: #dc2626; margin-bottom: 10px; }
  .confirm-title { font-family: 'Lora', serif; font-size: .96rem; font-weight: 600; color: #111827; margin-bottom: 4px; }
  .confirm-body { font-size: .8rem; color: #6b7280; line-height: 1.5; }
  .confirm-foot { padding: 12px 22px 18px; display: flex; gap: 8px; justify-content: flex-end; }
  .btn-cancel { padding: 0 14px; height: 34px; border-radius: 8px; border: 1.5px solid #e5e7eb; background: #fff; color: #374151; font-family: 'DM Sans', sans-serif; font-size: .8rem; cursor: pointer; }
  .btn-cancel:hover { background: #f9fafb; }
  .btn-danger { padding: 0 14px; height: 34px; border-radius: 8px; border: none; background: #dc2626; color: #fff; font-family: 'DM Sans', sans-serif; font-size: .8rem; font-weight: 500; cursor: pointer; }
  .btn-danger:hover { background: #b91c1c; }
  .btn-save { padding: 0 18px; height: 34px; border-radius: 8px; border: none; background: #1a3a2a; color: #fff; font-family: 'DM Sans', sans-serif; font-size: .8rem; font-weight: 500; cursor: pointer; }
  .btn-save:hover { background: #14422f; }

  /* Tab assign */
  .assign-tab { display: flex; gap: 4px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 3px; }
  .assign-tab-btn { flex: 1; padding: 5px 10px; border-radius: 6px; font-size: .75rem; font-family: 'DM Sans', sans-serif; border: none; background: none; color: #6b7280; cursor: pointer; transition: all .12s; white-space: nowrap; }
  .assign-tab-btn.act { background: #fff; color: #111827; font-weight: 500; box-shadow: 0 1px 4px rgba(0,0,0,.08); }

  /* Sekolah card grid */
  .sch-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px; padding: 18px; }
  @media (max-width: 640px) { .sch-grid { grid-template-columns: 1fr; padding: 12px; } }
  .sch-card { border-radius: 11px; border: 1.5px solid #f3f4f6; background: #fff; overflow: hidden; transition: box-shadow .15s, border-color .15s; }
  .sch-card:hover { box-shadow: 0 4px 20px rgba(0,0,0,.07); border-color: #e5e7eb; }
  .sch-card-top { height: 80px; display: flex; align-items: center; justify-content: center; position: relative; }
  .sch-card-foto { width: 100%; height: 100%; object-fit: cover; }
  .sch-card-logo { width: 44px; height: 44px; border-radius: 10px; border: 2px solid #fff; box-shadow: 0 2px 8px rgba(0,0,0,.12); object-fit: cover; position: absolute; bottom: -18px; left: 16px; background: #fff; display: flex; align-items: center; justify-content: center; font-family: 'Lora', serif; font-size: .9rem; font-weight: 600; }
  .sch-card-body { padding: 26px 16px 14px; }
  .sch-card-nama { font-family: 'Lora', serif; font-size: .92rem; font-weight: 600; color: #111827; margin-bottom: 3px; }
  .sch-card-meta { font-size: .72rem; color: #9ca3af; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 6px; }
  .sch-card-foot { padding: 10px 16px; border-top: 1px solid #f9fafb; display: flex; gap: 6px; justify-content: flex-end; }

  /* List/table view toggle */
  .view-toggle { display: flex; gap: 3px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 7px; padding: 2px; }
  .vt-btn { width: 28px; height: 28px; border-radius: 5px; border: none; background: none; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #9ca3af; transition: all .12s; }
  .vt-btn.act { background: #fff; color: #111827; box-shadow: 0 1px 4px rgba(0,0,0,.08); }

  /* Admin assign badge */
  .admin-chip { display: inline-flex; align-items: center; gap: 5px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 20px; padding: 2px 8px 2px 5px; font-size: .7rem; color: #166534; }
  .no-admin-chip { display: inline-flex; align-items: center; gap: 5px; background: #fef3c7; border: 1px solid #fde68a; border-radius: 20px; padding: 2px 8px; font-size: .7rem; color: #92400e; }


  /* WYSIWYG */
  .ed-wysiwyg-wrap { border: 1.5px solid #e5e7eb; border-radius: 8px; overflow: hidden; transition: border-color .14s; }
  .ed-wysiwyg-wrap:focus-within { border-color: #1a3a2a; }
  .ed-toolbar { display: flex; align-items: center; gap: 2px; padding: 6px 8px; border-bottom: 1px solid #f3f4f6; background: #fafaf8; flex-wrap: wrap; }
  .ed-tb-btn { width: 28px; height: 26px; border-radius: 5px; background: none; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #6b7280; transition: all .12s; }
  .ed-tb-btn:hover { background: #f3f4f6; color: #111827; }
  .ed-tb-btn.active { background: #f0fdf4; color: #1a3a2a; }
  .ed-tb-div { width: 1px; height: 16px; background: #e5e7eb; margin: 0 3px; }
  .ed-tb-select { height: 26px; border: 1px solid #e5e7eb; border-radius: 5px; font-size: .72rem; font-family: 'DM Sans', sans-serif; color: #374151; background: #fff; padding: 0 4px; outline: none; cursor: pointer; }
  .ed-tb-select:hover { border-color: #d1d5db; background: #f3f4f6; }
  .ed-content { min-height: 200px; max-height: 340px; overflow-y: auto; padding: 14px 16px; font-size: .86rem; font-family: 'DM Sans', sans-serif; line-height: 1.75; color: #374151; outline: none; }
  .ed-content h1 { font-family: 'Lora', serif; font-size: 1.15rem; font-weight: 600; color: #111827; margin: 14px 0 6px; }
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
  .ed-char-count { font-size: .65rem; color: #9ca3af; text-align: right; padding: 4px 12px 6px; border-top: 1px solid #f9fafb; background: #fafaf8; }
  /* Empty */
  .empty-state { padding: 56px 20px; text-align: center; color: #d1d5db; }
  .empty-icon { font-size: 2rem; margin-bottom: 8px; }
  .empty-text { font-size: .82rem; }

  /* Toast */
  .toast { position: fixed; bottom: 24px; right: 24px; background: #1a3a2a; color: #f0fdf4; padding: 10px 18px; border-radius: 9px; font-size: .8rem; z-index: 100; animation: toastIn .2s ease; box-shadow: 0 4px 16px rgba(0,0,0,.15); }
  @keyframes toastIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
  .fu { animation: fadeUp .28s ease both; }
`;

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
function Sidebar({ col, mob, onCloseMob, active, onNav, onExpandForDropdown }) {
  const [ddOpen, setDdOpen] = useState(false);
  const ddRef = useRef(null);
  const vis = NAV.filter((n) => isSA || !n.saOnly);
  const initials = MOCK_ADMIN.nama
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  useEffect(() => {
    if (!ddOpen) return;
    const fn = (e) => {
      if (ddRef.current && !ddRef.current.contains(e.target)) setDdOpen(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, [ddOpen]);

  return (
    <>
      <div
        className={`ad-sidebar-ov ${mob ? "mob" : ""}`}
        onClick={onCloseMob}
      />
      <aside className={`ad-sidebar ${col ? "col" : ""} ${mob ? "mob" : ""}`}>
        <div className="ad-sb-top">
          <div className="ad-sb-logo">
            <svg width="16" height="16" viewBox="0 0 48 48" fill="none">
              <path
                d="M14 34V14h6l4 12 4-12h6v20h-4V22l-4 10h-4l-4-10v12h-4z"
                fill="#f5f0e8"
                fillOpacity="0.9"
              />
            </svg>
          </div>
          {!col && (
            <div
              className="ad-sb-brand"
              style={{ flex: 1, overflow: "hidden" }}
            >
              <div className="ad-sb-name">LPIH</div>
              <div className="ad-sb-sub">Malinau</div>
            </div>
          )}
        </div>
        <nav className="ad-nav">
          {!col && <div className="ad-nav-sec">Menu Utama</div>}
          {vis
            .filter((n) => !n.saOnly)
            .map((n) => (
              <button
                key={n.id}
                className={`ad-nav-item ${active === n.id ? "act" : ""}`}
                onClick={() => onNav(n.id)}
              >
                <span className="ad-nav-icon">
                  <n.Icon />
                </span>
                <span className="ad-nav-label">{n.label}</span>
              </button>
            ))}
          {isSA && (
            <>
              {!col && (
                <div className="ad-nav-sec" style={{ marginTop: 8 }}>
                  Superadmin
                </div>
              )}
              {vis
                .filter((n) => n.saOnly)
                .map((n) => (
                  <button
                    key={n.id}
                    className={`ad-nav-item ${active === n.id ? "act" : ""}`}
                    onClick={() => onNav(n.id)}
                  >
                    <span className="ad-nav-icon">
                      <n.Icon />
                    </span>
                    <span className="ad-nav-label">{n.label}</span>
                  </button>
                ))}
            </>
          )}
        </nav>
        <div className="ad-sb-user" ref={ddRef}>
          {ddOpen && (
            <div className="ad-dd">
              <div className="ad-dd-head">
                <div className="ad-dd-hname">{MOCK_ADMIN.nama}</div>
                <div className="ad-dd-hrole">
                  {isSA ? "Superadmin" : "Admin Sekolah"}
                </div>
              </div>
              {isSA && (
                <>
                  <button
                    className="ad-dd-item"
                    onClick={() => setDdOpen(false)}
                  >
                    <Ic.download /> Backup Data
                  </button>
                  <button
                    className="ad-dd-item"
                    onClick={() => setDdOpen(false)}
                  >
                    <Ic.upload /> Restore Data
                  </button>
                  <div className="ad-dd-div" />
                </>
              )}
              <button
                className="ad-dd-item danger"
                onClick={() => setDdOpen(false)}
              >
                <Ic.logout /> Keluar
              </button>
            </div>
          )}
          <button
            className="ad-user-btn"
            onClick={() => {
              if (col) {
                onExpandForDropdown && onExpandForDropdown();
                setTimeout(() => setDdOpen(true), 240);
              } else {
                setDdOpen((d) => !d);
              }
            }}
          >
            <div className="ad-user-av">{initials}</div>
            {!col && (
              <>
                <div
                  className="ad-user-info"
                  style={{ flex: 1, overflow: "hidden" }}
                >
                  <div className="ad-user-name">{MOCK_ADMIN.nama}</div>
                  <div className="ad-user-role">
                    {isSA ? "Superadmin" : "Admin Sekolah"}
                  </div>
                </div>
                <span
                  className="ad-user-chev"
                  style={{
                    color: "#9ca3af",
                    display: "flex",
                    transition: "transform .18s",
                    transform: ddOpen ? "rotate(180deg)" : "none",
                  }}
                >
                  <Ic.chevron />
                </span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}

// ─── WYSIWYG TOOLBAR ─────────────────────────────────────────────────────────
function WysiwygToolbar({ editorRef }) {
  const exec = (cmd, val = null) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, val);
  };
  const insertLink = () => {
    editorRef.current?.focus();
    const url = prompt("Masukkan URL:", "https://");
    if (url && url !== "https://") exec("createLink", url);
  };
  const insertImage = () => {
    editorRef.current?.focus();
    const url = prompt("Masukkan URL gambar:");
    if (url) exec("insertImage", url);
  };
  const TbBtn = ({ title, onMD, children }) => (
    <button
      className="ed-tb-btn"
      title={title}
      onMouseDown={(e) => {
        e.preventDefault();
        onMD();
      }}
    >
      {children}
    </button>
  );
  return (
    <div className="ed-toolbar">
      {/* Undo / Redo */}
      <TbBtn title="Undo (Ctrl+Z)" onMD={() => exec("undo")}>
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
          <path d="M3 7v6h6" />
          <path d="M3 13C3 8.029 7.029 4 12 4a9 9 0 0 1 9 9" />
        </svg>
      </TbBtn>
      <TbBtn title="Redo (Ctrl+Y)" onMD={() => exec("redo")}>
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
          <path d="M21 7v6h-6" />
          <path d="M21 13C21 8.029 16.971 4 12 4a9 9 0 0 0-9 9" />
        </svg>
      </TbBtn>
      <div className="ed-tb-div" />
      {/* Block format */}
      <select
        className="ed-tb-select"
        title="Format blok"
        defaultValue=""
        onChange={(e) => {
          if (e.target.value) {
            editorRef.current?.focus();
            document.execCommand("formatBlock", false, e.target.value);
          }
          e.target.value = "";
        }}
      >
        <option value="" disabled>
          Format
        </option>
        <option value="p">Paragraph</option>
        <option value="h1">Heading 1</option>
        <option value="h2">Heading 2</option>
        <option value="h3">Heading 3</option>
        <option value="blockquote">Blockquote</option>
      </select>
      <div className="ed-tb-div" />
      {/* Text formatting */}
      <TbBtn title="Bold (Ctrl+B)" onMD={() => exec("bold")}>
        <Ic.bold />
      </TbBtn>
      <TbBtn title="Italic (Ctrl+I)" onMD={() => exec("italic")}>
        <Ic.italic />
      </TbBtn>
      <TbBtn title="Underline (Ctrl+U)" onMD={() => exec("underline")}>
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
          <path d="M6 4v6a6 6 0 0 0 12 0V4" />
          <line x1="4" y1="20" x2="20" y2="20" />
        </svg>
      </TbBtn>
      <TbBtn title="Strikethrough" onMD={() => exec("strikeThrough")}>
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
          <path d="M17.3 12H6.7" />
          <path d="M10 7.7C10 6.2 10.9 5 12.5 5S15 6.2 15 7.7" />
          <path d="M14 16.3C14 17.8 13.1 19 11.5 19S9 17.8 9 16.3" />
        </svg>
      </TbBtn>
      <div className="ed-tb-div" />
      {/* Lists */}
      <TbBtn title="Bullet list" onMD={() => exec("insertUnorderedList")}>
        <Ic.listUl />
      </TbBtn>
      <TbBtn title="Numbered list" onMD={() => exec("insertOrderedList")}>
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
          <line x1="10" y1="6" x2="21" y2="6" />
          <line x1="10" y1="12" x2="21" y2="12" />
          <line x1="10" y1="18" x2="21" y2="18" />
          <path d="M4 6h1v4" />
          <path d="M4 10h2" />
          <path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />
        </svg>
      </TbBtn>
      <div className="ed-tb-div" />
      {/* Alignment */}
      <TbBtn title="Rata kiri" onMD={() => exec("justifyLeft")}>
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="15" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </TbBtn>
      <TbBtn title="Rata tengah" onMD={() => exec("justifyCenter")}>
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="6" y1="12" x2="18" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </TbBtn>
      <TbBtn title="Rata kanan" onMD={() => exec("justifyRight")}>
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="9" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </TbBtn>
      <TbBtn title="Rata penuh" onMD={() => exec("justifyFull")}>
        <svg
          width="13"
          height="13"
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
      </TbBtn>
      <div className="ed-tb-div" />
      {/* Link & Image */}
      <TbBtn title="Insert Link" onMD={insertLink}>
        <Ic.link />
      </TbBtn>
      <TbBtn title="Insert Image (URL)" onMD={insertImage}>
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
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      </TbBtn>
    </div>
  );
}

// ─── IMAGE UPLOAD HELPER ───────────────────────────────────────────────────────
function ImageUpload({ label, value, onChange, hint }) {
  const ref = useRef(null);
  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onChange(ev.target.result);
    reader.readAsDataURL(file);
  };
  return (
    <div className="fm-group">
      <label className="fm-label">{label}</label>
      <div className="upload-box" onClick={() => ref.current.click()}>
        {value ? (
          <img src={value} alt="preview" className="upload-preview" />
        ) : (
          <div className="upload-placeholder">
            <Ic.image />
          </div>
        )}
        <div>
          <div
            style={{ fontSize: ".78rem", color: "#374151", fontWeight: 500 }}
          >
            {value ? "Ganti gambar" : "Upload gambar"}
          </div>
          {hint && (
            <div className="fm-hint" style={{ marginTop: 2 }}>
              {hint}
            </div>
          )}
        </div>
      </div>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handleFile}
      />
    </div>
  );
}

// ─── MODAL TAMBAH / EDIT SEKOLAH ──────────────────────────────────────────────
function ModalSekolah({ mode, data, adminUsers, onClose, onSave }) {
  const isEdit = mode === "edit";
  const [form, setForm] = useState({
    nama: data?.nama || "",
    jenjang: data?.jenjang || "SD",
    logo: data?.logo || "",
    foto: data?.foto || "",
    deskripsi: data?.deskripsi || "",
    no_admin_wa: data?.no_admin_wa || "",
    admin_id: data?.admin_id || "",
  });
  // Tab assign: "existing" | "new"
  const [assignTab, setAssignTab] = useState("existing");
  const [newAdmin, setNewAdmin] = useState({
    nama: "",
    username: "",
    password: "",
  });
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setNA = (k, v) => setNewAdmin((f) => ({ ...f, [k]: v }));

  // Admin yg belum ter-assign (sekolah_id null, role admin_sekolah)
  const availableAdmins = adminUsers.filter(
    (a) =>
      a.role === "admin_sekolah" &&
      (!a.sekolah_id || a.sekolah_id === data?.id),
  );

  const validate = () => {
    const e = {};
    if (!form.nama.trim()) e.nama = "Nama sekolah wajib diisi";
    if (!form.jenjang) e.jenjang = "Jenjang wajib dipilih";
    if (assignTab === "new") {
      if (!newAdmin.nama.trim()) e.newNama = "Nama admin wajib diisi";
      if (!newAdmin.username.trim()) e.newUsername = "Username wajib diisi";
      if (!newAdmin.password || newAdmin.password.length < 6)
        e.newPassword = "Password minimal 6 karakter";
    }
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }
    onSave({ form, assignTab, newAdmin });
  };

  return (
    <div
      className="modal-ov"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-box">
        <div className="modal-head">
          <span className="modal-title">
            {isEdit ? "Edit Sekolah" : "Tambah Sekolah Baru"}
          </span>
          <button className="modal-close" onClick={onClose}>
            <Ic.x />
          </button>
        </div>
        <div className="modal-body">
          {/* Nama + Jenjang */}
          <div className="fm-row">
            <div className="fm-group">
              <label className="fm-label">
                Nama Sekolah <span className="req">*</span>
              </label>
              <input
                className="fm-input"
                value={form.nama}
                onChange={(e) => set("nama", e.target.value)}
                placeholder="cth. SD Integral Malinau"
              />
              {errors.nama && <span className="fm-error">{errors.nama}</span>}
            </div>
            <div className="fm-group">
              <label className="fm-label">
                Jenjang <span className="req">*</span>
              </label>
              <select
                className="fm-select"
                value={form.jenjang}
                onChange={(e) => set("jenjang", e.target.value)}
              >
                <option value="TK">TK</option>
                <option value="SD">SD</option>
                <option value="SMP">SMP</option>
                <option value="SMA">SMA</option>
              </select>
            </div>
          </div>

          {/* Logo + Foto */}
          <div className="fm-row">
            <ImageUpload
              label="Logo Sekolah"
              value={form.logo}
              onChange={(v) => set("logo", v)}
              hint="JPG/PNG, tampil di kartu siswa"
            />
            <ImageUpload
              label="Foto Sekolah"
              value={form.foto}
              onChange={(v) => set("foto", v)}
              hint="Tampil di halaman publik"
            />
          </div>

          {/* Deskripsi — WysiwygEditor */}
          <div className="fm-group">
            <label className="fm-label">Deskripsi</label>
            <WysiwygEditor
              value={form.deskripsi}
              onChange={(v) => set("deskripsi", v)}
              placeholder="Deskripsi sekolah — bisa pakai heading, list, link, gambar…"
              minHeight="120px"
              showCharCount={false}
            />
            <span className="fm-hint">
              Konten ini akan tampil di halaman detail sekolah publik.
            </span>
          </div>

          {/* No WA */}
          <div className="fm-group">
            <label className="fm-label">No. WhatsApp Admin</label>
            <input
              className="fm-input"
              value={form.no_admin_wa}
              onChange={(e) => set("no_admin_wa", e.target.value)}
              placeholder="628xxxxxxxxxx"
            />
            <span className="fm-hint">
              Format internasional tanpa + (cth. 6281234567890)
            </span>
          </div>

          {/* Assign Admin */}
          <div className="fm-group">
            <label className="fm-label">Assign Admin Sekolah</label>
            <div className="assign-tab" style={{ marginBottom: 10 }}>
              <button
                className={`assign-tab-btn ${assignTab === "existing" ? "act" : ""}`}
                onClick={() => setAssignTab("existing")}
              >
                Pilih Admin Ada
              </button>
              <button
                className={`assign-tab-btn ${assignTab === "new" ? "act" : ""}`}
                onClick={() => setAssignTab("new")}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <Ic.userPlus /> Buat Admin Baru
                </span>
              </button>
            </div>

            {assignTab === "existing" ? (
              <>
                <select
                  className="fm-select"
                  value={form.admin_id}
                  onChange={(e) => set("admin_id", e.target.value)}
                >
                  <option value="">— Tanpa Admin (assign nanti) —</option>
                  {availableAdmins.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.nama} ({a.username})
                    </option>
                  ))}
                </select>
                <span className="fm-hint">
                  Hanya admin sekolah yang belum ter-assign ditampilkan
                </span>
              </>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                  background: "#f9fafb",
                  border: "1px solid #f3f4f6",
                  borderRadius: 9,
                  padding: "12px 14px",
                }}
              >
                <div
                  style={{
                    fontSize: ".72rem",
                    color: "#6b7280",
                    marginBottom: 2,
                  }}
                >
                  Akun admin baru akan dibuat otomatis dan di-assign ke sekolah
                  ini.
                </div>
                <div className="fm-group">
                  <label className="fm-label">
                    Nama Lengkap <span className="req">*</span>
                  </label>
                  <input
                    className="fm-input"
                    value={newAdmin.nama}
                    onChange={(e) => setNA("nama", e.target.value)}
                    placeholder="Nama lengkap admin"
                  />
                  {errors.newNama && (
                    <span className="fm-error">{errors.newNama}</span>
                  )}
                </div>
                <div className="fm-row">
                  <div className="fm-group">
                    <label className="fm-label">
                      Username <span className="req">*</span>
                    </label>
                    <input
                      className="fm-input"
                      value={newAdmin.username}
                      onChange={(e) => setNA("username", e.target.value)}
                      placeholder="username unik"
                    />
                    {errors.newUsername && (
                      <span className="fm-error">{errors.newUsername}</span>
                    )}
                  </div>
                  <div className="fm-group">
                    <label className="fm-label">
                      Password <span className="req">*</span>
                    </label>
                    <input
                      className="fm-input"
                      type="password"
                      value={newAdmin.password}
                      onChange={(e) => setNA("password", e.target.value)}
                      placeholder="Min. 6 karakter"
                    />
                    {errors.newPassword && (
                      <span className="fm-error">{errors.newPassword}</span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn-cancel" onClick={onClose}>
            Batal
          </button>
          <button className="btn-save" onClick={handleSave}>
            {isEdit ? "Simpan Perubahan" : "Tambah Sekolah"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── MODAL HAPUS ──────────────────────────────────────────────────────────────
function ModalHapus({ data, onClose, onConfirm }) {
  return (
    <div
      className="modal-ov"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="confirm-box">
        <div className="confirm-head">
          <div className="confirm-icon">
            <Ic.trash />
          </div>
          <div className="confirm-title">Hapus Sekolah</div>
          <div className="confirm-body">
            Hapus <strong>{data.nama}</strong>? Semua data terkait (siswa,
            tagihan, PPDB) akan ikut terhapus. Tindakan ini tidak bisa
            dibatalkan.
          </div>
        </div>
        <div className="confirm-foot">
          <button className="btn-cancel" onClick={onClose}>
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

// ─── SEKOLAH PAGE ─────────────────────────────────────────────────────────────
function SekolahPage() {
  const navigate = useNavigate();
  const [sekolah, setSekolah] = useState(MOCK_SEKOLAH_INIT);
  const [adminUsers, setAdminUsers] = useState(MOCK_ADMIN_USERS);
  const [search, setSearch] = useState("");
  const [filterJenjang, setFilterJenjang] = useState("semua");
  const [view, setView] = useState("grid"); // "grid" | "table"
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const filtered = sekolah.filter((s) => {
    const matchSearch =
      !search || s.nama.toLowerCase().includes(search.toLowerCase());
    const matchJenjang =
      filterJenjang === "semua" || s.jenjang === filterJenjang;
    return matchSearch && matchJenjang;
  });

  const getAdminNama = (admin_id) => {
    if (!admin_id) return null;
    const a = adminUsers.find((x) => x.id === admin_id);
    return a ? a.nama : null;
  };

  const handleSave = ({ form, assignTab, newAdmin }) => {
    let admin_id = form.admin_id || null;

    // Buat akun admin baru jika dipilih tab "new"
    if (assignTab === "new" && newAdmin.nama) {
      const newId = `adm${Date.now()}`;
      setAdminUsers((prev) => [
        ...prev,
        {
          id: newId,
          nama: newAdmin.nama,
          username: newAdmin.username,
          role: "admin_sekolah",
          sekolah_id: null,
        },
      ]);
      admin_id = newId;
    }

    if (modal.type === "tambah") {
      const baru = {
        ...form,
        id: `sch${Date.now()}`,
        admin_id,
        siswa_aktif: 0,
        created_at: new Date().toISOString().slice(0, 10),
      };
      setSekolah((prev) => [...prev, baru]);
      showToast("Sekolah berhasil ditambahkan");
    } else {
      setSekolah((prev) =>
        prev.map((s) =>
          s.id === modal.data.id ? { ...s, ...form, admin_id } : s,
        ),
      );
      showToast("Data sekolah berhasil diperbarui");
    }
    setModal(null);
  };

  const handleHapus = () => {
    setSekolah((prev) => prev.filter((s) => s.id !== modal.data.id));
    showToast("Sekolah berhasil dihapus");
    setModal(null);
  };

  // ── Stats
  const totalSiswa = sekolah.reduce((a, s) => a + s.siswa_aktif, 0);

  return (
    <div className="ad-page fu">
      {/* Page header */}
      <div style={{ marginBottom: 20 }}>
        <div className="ad-ptitle">Manajemen Sekolah</div>
        <div className="ad-psub">
          Kelola unit sekolah dalam naungan Yayasan LPIH Malinau
        </div>
      </div>

      {/* Stats mini */}
      <div
        style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}
      >
        {[
          {
            label: "Total Sekolah",
            val: sekolah.length,
            color: "#1a3a2a",
            bg: "#f0fdf4",
            border: "#bbf7d0",
          },
          {
            label: "Total Siswa Aktif",
            val: totalSiswa,
            color: "#1e40af",
            bg: "#eff6ff",
            border: "#bfdbfe",
          },
          {
            label: "TK",
            val: sekolah.filter((s) => s.jenjang === "TK").length,
            color: "#6d28d9",
            bg: "#f5f3ff",
            border: "#ede9fe",
          },
          {
            label: "SD",
            val: sekolah.filter((s) => s.jenjang === "SD").length,
            color: "#166534",
            bg: "#f0fdf4",
            border: "#bbf7d0",
          },
          {
            label: "SMP",
            val: sekolah.filter((s) => s.jenjang === "SMP").length,
            color: "#1e40af",
            bg: "#eff6ff",
            border: "#bfdbfe",
          },
          {
            label: "SMA",
            val: sekolah.filter((s) => s.jenjang === "SMA").length,
            color: "#92400e",
            bg: "#fffbeb",
            border: "#fde68a",
          },
        ].map((s) => (
          <div
            key={s.label}
            style={{
              background: s.bg,
              border: `1px solid ${s.border}`,
              borderRadius: 10,
              padding: "9px 16px",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <span
              style={{
                fontFamily: "Lora, serif",
                fontSize: "1.2rem",
                fontWeight: 600,
                color: s.color,
              }}
            >
              {s.val}
            </span>
            <span style={{ fontSize: ".75rem", color: s.color, opacity: 0.75 }}>
              {s.label}
            </span>
          </div>
        ))}
      </div>

      {/* Main card */}
      <div className="ad-card">
        <div className="ad-card-head">
          <span className="ad-card-title">Daftar Sekolah</span>
          <div
            style={{
              display: "flex",
              gap: 8,
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            {/* Search */}
            <div className="pg-search">
              <Ic.search />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama sekolah…"
              />
            </div>
            {/* Filter jenjang */}
            <select
              style={{
                height: 34,
                border: "1px solid #e5e7eb",
                borderRadius: 8,
                padding: "0 10px",
                fontFamily: "DM Sans, sans-serif",
                fontSize: ".8rem",
                color: "#374151",
                background: "#fff",
                cursor: "pointer",
                outline: "none",
              }}
              value={filterJenjang}
              onChange={(e) => setFilterJenjang(e.target.value)}
            >
              <option value="semua">Semua Jenjang</option>
              <option value="TK">TK</option>
              <option value="SD">SD</option>
              <option value="SMP">SMP</option>
              <option value="SMA">SMA</option>
            </select>
            {/* View toggle */}
            <div className="view-toggle">
              <button
                className={`vt-btn ${view === "grid" ? "act" : ""}`}
                onClick={() => setView("grid")}
                title="Grid view"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                </svg>
              </button>
              <button
                className={`vt-btn ${view === "table" ? "act" : ""}`}
                onClick={() => setView("table")}
                title="Table view"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              </button>
            </div>
            {/* Tambah */}
            <button
              className="btn-prim"
              onClick={() => navigate("/admin/sekolah/tambah")}
            >
              <Ic.plus /> Tambah Sekolah
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏫</div>
            <div className="empty-text">Tidak ada sekolah ditemukan</div>
          </div>
        ) : view === "grid" ? (
          /* ── GRID VIEW ── */
          <div className="sch-grid">
            {filtered.map((s) => {
              const js = JENJANG_STYLE[s.jenjang] || JENJANG_STYLE.SD;
              const adminNama = getAdminNama(s.admin_id);
              return (
                <div key={s.id} className="sch-card">
                  {/* Top / foto */}
                  <div
                    className="sch-card-top"
                    style={{
                      background: js.card,
                      borderBottom: `1.5px solid ${js.cardBorder}`,
                    }}
                  >
                    {s.foto ? (
                      <img
                        src={getFotoUrl(s.foto, "sekolah")}
                        alt={s.nama}
                        className="sch-card-foto"
                      />
                    ) : (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: 4,
                          opacity: 0.4,
                        }}
                      >
                        <svg
                          width="22"
                          height="22"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke={js.dot}
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                          <polyline points="9 22 9 12 15 12 15 22" />
                        </svg>
                      </div>
                    )}
                    {/* Logo */}
                    <div
                      className="sch-card-logo"
                      style={{
                        background: js.bg,
                        borderColor: js.cardBorder,
                        color: js.color,
                      }}
                    >
                      {s.logo ? (
                        <img
                          src={s.logo}
                          alt="logo"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            borderRadius: 8,
                          }}
                        />
                      ) : (
                        s.nama.charAt(0)
                      )}
                    </div>
                  </div>
                  {/* Body */}
                  <div className="sch-card-body">
                    <div
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        gap: 8,
                      }}
                    >
                      <div className="sch-card-nama">{s.nama}</div>
                      <JBadge j={s.jenjang} />
                    </div>
                    <div className="sch-card-meta">
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 3,
                        }}
                      >
                        <Ic.users /> {s.siswa_aktif} siswa aktif
                      </span>
                      {s.no_admin_wa && (
                        <span
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 3,
                          }}
                        >
                          <Ic.phone /> WA terdaftar
                        </span>
                      )}
                    </div>
                    <div style={{ marginTop: 8 }}>
                      {adminNama ? (
                        <span className="admin-chip">
                          <Ic.check /> {adminNama}
                        </span>
                      ) : (
                        <span className="no-admin-chip">
                          <Ic.alertCircle /> Belum ada admin
                        </span>
                      )}
                    </div>
                    {s.deskripsi &&
                      (() => {
                        // strip HTML tags untuk preview singkat di kartu
                        const plainText = s.deskripsi
                          .replace(/<[^>]*>/g, " ")
                          .replace(/\s+/g, " ")
                          .trim();
                        return (
                          <div
                            style={{
                              marginTop: 8,
                              fontSize: ".73rem",
                              color: "#9ca3af",
                              lineHeight: 1.5,
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                              overflow: "hidden",
                            }}
                          >
                            {plainText}
                          </div>
                        );
                      })()}
                  </div>
                  {/* Footer aksi */}
                  <div className="sch-card-foot">
                    <button
                      className="btn-sm primary"
                      onClick={() => navigate(`/admin/sekolah/edit/${s.id}`)}
                    >
                      <Ic.edit /> Edit
                    </button>
                    <button
                      className="btn-sm danger"
                      onClick={() => setModal({ type: "hapus", data: s })}
                    >
                      <Ic.trash /> Hapus
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* ── TABLE VIEW ── */
          <div style={{ overflowX: "auto", borderRadius: "0 0 12px 12px" }}>
            <table className="ad-table">
              <thead>
                <tr>
                  <th>Nama Sekolah</th>
                  <th>Jenjang</th>
                  <th>Admin</th>
                  <th>Siswa Aktif</th>
                  <th>No. WA</th>
                  <th>Dibuat</th>
                  <th style={{ textAlign: "right" }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => {
                  const adminNama = getAdminNama(s.admin_id);
                  return (
                    <tr key={s.id}>
                      <td>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 9,
                          }}
                        >
                          {/* Mini logo */}
                          <div
                            style={{
                              width: 30,
                              height: 30,
                              borderRadius: 7,
                              flexShrink: 0,
                              background:
                                JENJANG_STYLE[s.jenjang]?.bg || "#f0fdf4",
                              border: `1px solid ${JENJANG_STYLE[s.jenjang]?.border || "#bbf7d0"}`,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: ".7rem",
                              fontWeight: 700,
                              color:
                                JENJANG_STYLE[s.jenjang]?.color || "#1a3a2a",
                              overflow: "hidden",
                            }}
                          >
                            {s.logo ? (
                              <img
                                src={s.logo}
                                alt=""
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                }}
                              />
                            ) : (
                              s.nama.charAt(0)
                            )}
                          </div>
                          <span style={{ fontWeight: 500 }}>{s.nama}</span>
                        </div>
                      </td>
                      <td>
                        <JBadge j={s.jenjang} />
                      </td>
                      <td>
                        {adminNama ? (
                          <span className="admin-chip">
                            <Ic.check /> {adminNama}
                          </span>
                        ) : (
                          <span className="no-admin-chip">
                            <Ic.alertCircle /> Belum ada admin
                          </span>
                        )}
                      </td>
                      <td className="td-m">{s.siswa_aktif}</td>
                      <td className="td-m">{s.no_admin_wa || "—"}</td>
                      <td className="td-m">{formatTgl(s.created_at)}</td>
                      <td>
                        <div
                          style={{
                            display: "flex",
                            gap: 5,
                            justifyContent: "flex-end",
                          }}
                        >
                          <button
                            className="btn-sm primary"
                            onClick={() => navigate(`/admin/sekolah/edit/${s.id}`)}
                          >
                            <Ic.edit /> Edit
                          </button>
                          <button
                            className="btn-sm danger"
                            onClick={() => setModal({ type: "hapus", data: s })}
                          >
                            <Ic.trash /> Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      {modal?.type === "hapus" && (
        <ModalHapus
          data={modal.data}
          onClose={() => setModal(null)}
          onConfirm={handleHapus}
        />
      )}

      {/* Toast */}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}


// ─── PAGE CSS (konten only) ───────────────────────────────────────────────────
const pageCss = `
  @keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
  .fu { animation: fadeUp .28s ease both; }
  .ad-page { padding: 26px 26px 56px; flex: 1; }
  @media (max-width: 640px) { .ad-page { padding: 18px 14px 48px; } }
  .ad-ptitle { font-family: 'Lora', serif; font-size: 1.3rem; font-weight: 600; color: #111827; }
  .ad-psub { font-size: .77rem; color: #9ca3af; margin-top: 3px; font-weight: 300; }
  .ad-card { background: #fff; border: 1px solid #f3f4f6; border-radius: 12px; overflow: visible; min-width: 0; }
  .ad-card-head { display: flex; align-items: center; justify-content: space-between; padding: 13px 18px; border-bottom: 1px solid #f9fafb; flex-wrap: wrap; gap: 10px; }
  .ad-card-title { font-size: .84rem; font-weight: 500; color: #111827; }
  .ad-table { width: 100%; border-collapse: collapse; }
  .ad-table thead th { font-size: .64rem; letter-spacing: .1em; text-transform: uppercase; color: #9ca3af; font-weight: 500; padding: 9px 18px; text-align: left; border-bottom: 1px solid #f3f4f6; white-space: nowrap; background: #fafafa; }
  .ad-table tbody tr { border-bottom: 1px solid #f9fafb; transition: background .1s; }
  .ad-table tbody tr:last-child { border-bottom: none; }
  .ad-table tbody tr:hover { background: #fafafa; }
  .ad-table tbody td { padding: 11px 18px; font-size: .81rem; color: #111827; }
  .td-m { color: #9ca3af !important; font-size: .76rem !important; }
  .pg-search { display: flex; align-items: center; gap: 8px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 0 10px; height: 34px; }
  .pg-search input { border: none; background: none; outline: none; font-family: 'DM Sans', sans-serif; font-size: .8rem; color: #111827; width: 180px; }
  .pg-search input::placeholder { color: #d1d5db; }
  .btn-prim { display: inline-flex; align-items: center; gap: 6px; padding: 0 14px; height: 34px; border-radius: 8px; background: #1a3a2a; color: #fff; font-family: 'DM Sans', sans-serif; font-size: .8rem; font-weight: 500; border: none; cursor: pointer; transition: background .15s; white-space: nowrap; }
  .btn-prim:hover { background: #14422f; }
  .btn-sm { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 6px; font-size: .74rem; font-family: 'DM Sans', sans-serif; border: 1px solid #e5e7eb; background: #fff; color: #374151; cursor: pointer; transition: all .12s; white-space: nowrap; }
  .btn-sm:hover { background: #f9fafb; border-color: #d1d5db; }
  .btn-sm.danger { color: #dc2626; border-color: #fecaca; }
  .btn-sm.danger:hover { background: #fef2f2; }
  .btn-sm.primary { color: #1a3a2a; border-color: #bbf7d0; }
  .btn-sm.primary:hover { background: #f0fdf4; }
  .modal-ov { position: fixed; inset: 0; background: rgba(0,0,0,.4); z-index: 60; display: flex; align-items: center; justify-content: center; padding: 16px; animation: fadeIn .15s ease; }
  @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
  .modal-box { background: #fff; border-radius: 14px; width: 100%; max-width: 560px; box-shadow: 0 8px 40px rgba(0,0,0,.15); animation: slideUp .2s ease; overflow: hidden; }
  @keyframes slideUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
  .modal-head { padding: 18px 22px 14px; border-bottom: 1px solid #f3f4f6; display: flex; align-items: center; justify-content: space-between; }
  .modal-title { font-family: 'Lora', serif; font-size: 1rem; font-weight: 600; color: #111827; }
  .modal-close { width: 28px; height: 28px; border-radius: 6px; border: none; background: none; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #9ca3af; }
  .modal-close:hover { background: #f9fafb; color: #374151; }
  .modal-body { padding: 20px 22px; display: flex; flex-direction: column; gap: 14px; max-height: 72vh; overflow-y: auto; }
  .modal-foot { padding: 14px 22px; border-top: 1px solid #f3f4f6; display: flex; gap: 8px; justify-content: flex-end; }
  .fm-group { display: flex; flex-direction: column; gap: 5px; }
  .fm-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  @media (max-width: 480px) { .fm-row { grid-template-columns: 1fr; } }
  .fm-label { font-size: .73rem; font-weight: 500; color: #374151; }
  .fm-label .req { color: #dc2626; margin-left: 2px; }
  .fm-input { height: 36px; border: 1.5px solid #e5e7eb; border-radius: 8px; padding: 0 11px; font-family: 'DM Sans', sans-serif; font-size: .82rem; color: #111827; outline: none; transition: border-color .15s; width: 100%; }
  .fm-input:focus { border-color: #1a3a2a; }
  .fm-select { height: 36px; border: 1.5px solid #e5e7eb; border-radius: 8px; padding: 0 11px; font-family: 'DM Sans', sans-serif; font-size: .82rem; color: #111827; outline: none; transition: border-color .15s; width: 100%; background: #fff; cursor: pointer; }
  .fm-select:focus { border-color: #1a3a2a; }
  .fm-hint { font-size: .68rem; color: #9ca3af; }
  .fm-error { font-size: .68rem; color: #dc2626; }
  .upload-box { border: 1.5px dashed #d1d5db; border-radius: 8px; padding: 12px; display: flex; align-items: center; gap: 10px; cursor: pointer; transition: border-color .15s, background .15s; }
  .upload-box:hover { border-color: #1a3a2a; background: #f9fafb; }
  .upload-preview { width: 44px; height: 44px; border-radius: 7px; object-fit: cover; border: 1px solid #f3f4f6; flex-shrink: 0; }
  .upload-placeholder { width: 44px; height: 44px; border-radius: 7px; background: #f9fafb; border: 1px solid #f3f4f6; display: flex; align-items: center; justify-content: center; color: #d1d5db; flex-shrink: 0; }
  .confirm-box { background: #fff; border-radius: 14px; width: 100%; max-width: 380px; box-shadow: 0 8px 40px rgba(0,0,0,.15); animation: slideUp .2s ease; overflow: hidden; }
  .confirm-head { padding: 18px 22px 14px; }
  .confirm-icon { width: 38px; height: 38px; border-radius: 10px; background: #fef2f2; display: flex; align-items: center; justify-content: center; color: #dc2626; margin-bottom: 10px; }
  .confirm-title { font-family: 'Lora', serif; font-size: .96rem; font-weight: 600; color: #111827; margin-bottom: 4px; }
  .confirm-body { font-size: .8rem; color: #6b7280; line-height: 1.5; }
  .confirm-foot { padding: 12px 22px 18px; display: flex; gap: 8px; justify-content: flex-end; }
  .btn-cancel { padding: 0 14px; height: 34px; border-radius: 8px; border: 1.5px solid #e5e7eb; background: #fff; color: #374151; font-family: 'DM Sans', sans-serif; font-size: .8rem; cursor: pointer; }
  .btn-cancel:hover { background: #f9fafb; }
  .btn-danger { padding: 0 14px; height: 34px; border-radius: 8px; border: none; background: #dc2626; color: #fff; font-family: 'DM Sans', sans-serif; font-size: .8rem; font-weight: 500; cursor: pointer; }
  .btn-danger:hover { background: #b91c1c; }
  .btn-save { padding: 0 18px; height: 34px; border-radius: 8px; border: none; background: #1a3a2a; color: #fff; font-family: 'DM Sans', sans-serif; font-size: .8rem; font-weight: 500; cursor: pointer; }
  .btn-save:hover { background: #14422f; }
  .assign-tab { display: flex; gap: 4px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 3px; }
  .assign-tab-btn { flex: 1; padding: 5px 10px; border-radius: 6px; font-size: .75rem; font-family: 'DM Sans', sans-serif; border: none; background: none; color: #6b7280; cursor: pointer; transition: all .12s; white-space: nowrap; }
  .assign-tab-btn.act { background: #fff; color: #111827; font-weight: 500; box-shadow: 0 1px 4px rgba(0,0,0,.08); }
  .sch-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px; padding: 18px; }
  @media (max-width: 640px) { .sch-grid { grid-template-columns: 1fr; padding: 12px; } }
  .sch-card { border-radius: 11px; border: 1.5px solid #f3f4f6; background: #fff; overflow: hidden; transition: box-shadow .15s, border-color .15s; }
  .sch-card:hover { box-shadow: 0 4px 20px rgba(0,0,0,.07); border-color: #e5e7eb; }
  .sch-card-top { height: 80px; display: flex; align-items: center; justify-content: center; position: relative; }
  .sch-card-foto { width: 100%; height: 100%; object-fit: cover; }
  .sch-card-logo { width: 44px; height: 44px; border-radius: 10px; border: 2px solid #fff; box-shadow: 0 2px 8px rgba(0,0,0,.12); object-fit: cover; position: absolute; bottom: -18px; left: 16px; background: #fff; display: flex; align-items: center; justify-content: center; font-family: 'Lora', serif; font-size: .9rem; font-weight: 600; }
  .sch-card-body { padding: 26px 16px 14px; }
  .sch-card-nama { font-family: 'Lora', serif; font-size: .92rem; font-weight: 600; color: #111827; margin-bottom: 3px; }
  .sch-card-meta { font-size: .72rem; color: #9ca3af; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 6px; }
  .sch-card-foot { padding: 10px 16px; border-top: 1px solid #f9fafb; display: flex; gap: 6px; justify-content: flex-end; }
  .view-toggle { display: flex; gap: 3px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 7px; padding: 2px; }
  .vt-btn { width: 28px; height: 28px; border-radius: 5px; border: none; background: none; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #9ca3af; transition: all .12s; }
  .vt-btn.act { background: #fff; color: #111827; box-shadow: 0 1px 4px rgba(0,0,0,.08); }
  .admin-chip { display: inline-flex; align-items: center; gap: 5px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 20px; padding: 2px 8px 2px 5px; font-size: .7rem; color: #166534; }
  .no-admin-chip { display: inline-flex; align-items: center; gap: 5px; background: #fef3c7; border: 1px solid #fde68a; border-radius: 20px; padding: 2px 8px; font-size: .7rem; color: #92400e; }
  .empty-state { padding: 56px 20px; text-align: center; color: #d1d5db; }
  .empty-icon { font-size: 2rem; margin-bottom: 8px; }
  .empty-text { font-size: .82rem; }
  .toast { position: fixed; bottom: 24px; right: 24px; background: #1a3a2a; color: #f0fdf4; padding: 10px 18px; border-radius: 9px; font-size: .8rem; z-index: 100; animation: toastIn .2s ease; box-shadow: 0 4px 16px rgba(0,0,0,.15); }
  @keyframes toastIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
`;

// ─── PAGE EXPORT ─────────────────────────────────────────────────────────────
export default function AdminSekolahPage() {
  const navigate = useNavigate();
  const { isAuthenticated, requireSuperAdmin, getAdminSession, logout } = useAdminAuth();

  useEffect(() => {
    if (!isAuthenticated()) navigate("/admin", { replace: true });
    else if (!requireSuperAdmin()) navigate("/admin/dashboard", { replace: true });
  }, []);

  const session = getAdminSession();
  const admin = session
    ? { nama: session.nama, role: session.role, sekolah_id: session.sekolah_id }
    : { nama: "Admin", role: "superadmin", sekolah_id: null };

  function handleLogout() {
    logout();
    navigate("/admin", { replace: true });
  }

  return (
    <>
      <style>{pageCss}</style>
      <AdminLayout admin={admin} onLogout={handleLogout}>
        <SekolahPage />
      </AdminLayout>
    </>
  );
}
