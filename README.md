# LPIH Malinau — Web App

Platform web Yayasan LPIH Malinau. Dibangun dengan React + Vite + Tailwind CSS.

---

## 🚀 Cara Menjalankan

### 1. Install dependencies

```bash
npm install
```

### 2. Jalankan development server

```bash
npm run dev
```

Buka browser di `http://localhost:3000`

### 3. Build production

```bash
npm run build
```

---

## 🔑 Akun Default (Seed Data)

| Role       | Username     | Password   |
| ---------- | ------------ | ---------- |
| Superadmin | `superadmin` | `lpih2026` |

> Admin sekolah dibuat oleh superadmin dari menu Pengguna.

---

## 📁 Struktur Folder

```
src/
├── main.jsx              ← Entry point
├── App.jsx               ← Router + route guards
├── index.css             ← Tailwind + base styles
├── assets/               ← Gambar & aset static
├── components/
│   ├── shared/           ← Navbar publik, Footer
│   ├── admin/            ← AdminSidebar, AdminTopbar, AdminLayout
│   ├── ui/               ← Badge, Modal, Toast, WysiwygEditor, ConfirmDialog
│   └── portal/           ← PortalNavbar
├── hooks/                ← useDB, useAuth, useAdminAuth, useSiswa, dll
├── utils/                ← formatters, tokenHelper, cardGenerator, exportHelper
├── data/                 ← seedData.js
└── pages/
    ├── public/           ← HomePage, SekolahPage, BlogPage, PPDBPage
    ├── portal/           ← PortalLoginPage, PortalHomePage, PortalNotaPage
    └── admin/            ← AdminLoginPage, AdminDashboardPage, dll
```

---

## 🗺️ Route Map

| URL                         | Halaman             | Akses         |
| --------------------------- | ------------------- | ------------- |
| `/`                         | Homepage            | Publik        |
| `/sekolah`                  | Daftar Sekolah      | Publik        |
| `/sekolah/:slug`            | Detail Sekolah      | Publik        |
| `/blog`                     | Blog                | Publik        |
| `/blog/:slug`               | Detail Artikel      | Publik        |
| `/ppdb`                     | Pendaftaran PPDB    | Publik        |
| `/portal-siswa`             | Login Portal Siswa  | Publik        |
| `/portal-siswa/home`        | Dashboard Siswa     | 🔒 Siswa      |
| `/portal-siswa/nota/:token` | Nota Pembayaran     | 🔒 Siswa      |
| `/admin`                    | Login Admin         | Publik        |
| `/admin/dashboard`          | Dashboard Admin     | 🔒 Admin      |
| `/admin/siswa`              | Manajemen Siswa     | 🔒 Admin      |
| `/admin/spp`                | Manajemen SPP       | 🔒 Admin      |
| `/admin/ppdb`               | Manajemen PPDB      | 🔒 Admin      |
| `/admin/sekolah`            | Manajemen Sekolah   | 🔒 Superadmin |
| `/admin/artikel`            | Manajemen Artikel   | 🔒 Superadmin |
| `/admin/testimoni`          | Manajemen Testimoni | 🔒 Superadmin |
| `/admin/pengguna`           | Manajemen Pengguna  | 🔒 Superadmin |
| `/admin/settings`           | Pengaturan          | 🔒 Superadmin |

---

## 🛠️ Tech Stack

- **React 18** + **Vite 5**
- **Tailwind CSS 3**
- **react-router-dom v6**
- **SplideJS** — carousel/slider testimoni
- **SheetJS (xlsx)** — export Excel
- **JSZip** — bulk download kartu siswa
- **html2pdf.js** — cetak bukti PPDB
- **LocalStorage** — database sementara V1

---

## 📦 Status Migrasi Batch

Lihat `MIGRATION_GUIDE.md` untuk status lengkap setiap batch.

| Batch | Deskripsi                          | Status     |
| ----- | ---------------------------------- | ---------- |
| **1** | Fondasi Project (config + routing) | ✅ SELESAI |
| 2     | Shared Components                  | ✅ SELESAI |
| 3     | UI Components                      | ✅ SELESAI |
| 4–6   | Hooks, Utils, Seed Data            | ✅ SELESAI |
| 7–9   | Halaman Publik + Portal            | ✅ SELESAI |
| 10–13 | Admin Pages                        | ✅ SELESAI |
| 14    | Final Integration                  | ✅ SELESAI |
