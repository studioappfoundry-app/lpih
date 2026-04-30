import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useEffect } from 'react'

// ─── ScrollToTop ──────────────────────────────────────────────────────────────
// Setiap kali route berganti, scroll otomatis ke paling atas halaman.
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

// ─── Public Pages ───────────────────────────────────────────────────────────
import HomePage from './pages/public/HomePage.jsx'
import SekolahPage from './pages/public/SekolahPage.jsx'
import BlogPage from './pages/public/BlogPage.jsx'
import PPDBPage from './pages/public/PPDBPage.jsx'

// ─── Portal Siswa Pages ──────────────────────────────────────────────────────
import PortalLoginPage from './pages/portal/PortalLoginPage.jsx'
import PortalHomePage from './pages/portal/PortalHomePage.jsx'
import PortalNotaPage from './pages/portal/PortalNotaPage.jsx'

// ─── Dev Pages ───────────────────────────────────────────────────────────────
import DevKartuPage from './pages/dev/DevKartuPage.jsx'

// ─── Admin Pages ─────────────────────────────────────────────────────────────
import AdminLoginPage from './pages/admin/AdminLoginPage.jsx'
import AdminDashboardPage from './pages/admin/AdminDashboardPage.jsx'
import AdminSekolahPage from './pages/admin/AdminSekolahPage.jsx'
import AdminSiswaPage from './pages/admin/AdminSiswaPage.jsx'
import AdminSppPage from './pages/admin/AdminSppPage.jsx'
import AdminPpdbPage from './pages/admin/AdminPpdbPage.jsx'
import AdminArtikelPage from './pages/admin/AdminArtikelPage.jsx'
import AdminArtikelFormPage from './pages/admin/AdminArtikelFormPage.jsx'
import AdminTestimoniPage from './pages/admin/AdminTestimoniPage.jsx'
import AdminPenggunaPage from './pages/admin/AdminPenggunaPage.jsx'
import AdminSettingPage from './pages/admin/AdminSettingPage.jsx'
import AdminSekolahFormPage from './pages/admin/AdminSekolahFormPage.jsx'

// ─── Route Guards ────────────────────────────────────────────────────────────

/**
 * PortalGuard — Proteksi halaman portal siswa.
 * Redirect ke /portal-siswa jika session siswa tidak aktif / expired.
 */
function PortalGuard({ children }) {
  const session = (() => {
    try {
      const raw = sessionStorage.getItem('siswa_session')
      if (!raw) return null
      const parsed = JSON.parse(raw)
      if (Date.now() > parsed.expired_at) {
        sessionStorage.removeItem('siswa_session')
        return null
      }
      return parsed
    } catch {
      return null
    }
  })()

  if (!session) {
    return <Navigate to="/portal-siswa" replace />
  }
  return children
}

/**
 * AdminGuard — Proteksi halaman admin.
 * Redirect ke /admin jika tidak login.
 * Param `saOnly`: jika true, admin sekolah di-redirect ke /admin/dashboard.
 */
function AdminGuard({ children, saOnly = false }) {
  const session = (() => {
    try {
      const raw = sessionStorage.getItem('admin_session')
      if (!raw) return null
      const parsed = JSON.parse(raw)
      if (Date.now() > parsed.expired_at) {
        sessionStorage.removeItem('admin_session')
        return null
      }
      return parsed
    } catch {
      return null
    }
  })()

  if (!session) {
    return <Navigate to="/admin" replace />
  }

  if (saOnly && session.role !== 'superadmin') {
    return <Navigate to="/admin/dashboard" replace />
  }

  return children
}

// ─── App ─────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>

        {/* ── Public Routes ─────────────────────────────────── */}
        <Route path="/" element={<HomePage />} />
        <Route path="/sekolah" element={<SekolahPage />} />
        <Route path="/sekolah/:slug" element={<SekolahPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/tag/:tag" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogPage />} />
        <Route path="/ppdb" element={<PPDBPage />} />

        {/* ── Portal Siswa Routes ────────────────────────────── */}
        <Route path="/portal-siswa" element={<PortalLoginPage />} />
        <Route
          path="/portal-siswa/home"
          element={
            <PortalGuard>
              <PortalHomePage />
            </PortalGuard>
          }
        />
        <Route
          path="/portal-siswa/nota/:token"
          element={
            <PortalGuard>
              <PortalNotaPage />
            </PortalGuard>
          }
        />

        {/* ── Admin Routes ───────────────────────────────────── */}
        <Route path="/admin" element={<AdminLoginPage />} />

        <Route
          path="/admin/dashboard"
          element={
            <AdminGuard>
              <AdminDashboardPage />
            </AdminGuard>
          }
        />
        <Route
          path="/admin/siswa"
          element={
            <AdminGuard>
              <AdminSiswaPage />
            </AdminGuard>
          }
        />
        <Route
          path="/admin/spp"
          element={
            <AdminGuard>
              <AdminSppPage />
            </AdminGuard>
          }
        />
        <Route
          path="/admin/ppdb"
          element={
            <AdminGuard>
              <AdminPpdbPage />
            </AdminGuard>
          }
        />

        {/* ── Superadmin Only Routes ─────────────────────────── */}
        <Route
          path="/admin/sekolah"
          element={
            <AdminGuard saOnly>
              <AdminSekolahPage />
            </AdminGuard>
          }
        />
        <Route
          path="/admin/sekolah/tambah"
          element={
            <AdminGuard saOnly>
              <AdminSekolahFormPage />
            </AdminGuard>
          }
        />
        <Route
          path="/admin/sekolah/edit/:id"
          element={
            <AdminGuard saOnly>
              <AdminSekolahFormPage />
            </AdminGuard>
          }
        />
        <Route
          path="/admin/artikel"
          element={
            <AdminGuard saOnly>
              <AdminArtikelPage />
            </AdminGuard>
          }
        />
        <Route
          path="/admin/artikel/tambah"
          element={
            <AdminGuard saOnly>
              <AdminArtikelFormPage />
            </AdminGuard>
          }
        />
        <Route
          path="/admin/artikel/edit/:id"
          element={
            <AdminGuard saOnly>
              <AdminArtikelFormPage />
            </AdminGuard>
          }
        />
        <Route
          path="/admin/testimoni"
          element={
            <AdminGuard saOnly>
              <AdminTestimoniPage />
            </AdminGuard>
          }
        />
        <Route
          path="/admin/pengguna"
          element={
            <AdminGuard saOnly>
              <AdminPenggunaPage />
            </AdminGuard>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <AdminGuard saOnly>
              <AdminSettingPage />
            </AdminGuard>
          }
        />

        {/* ── Dev Routes (tanpa guard) ────────────────────────── */}
        <Route path="/dev-kartu" element={<DevKartuPage />} />

        {/* ── 404 Fallback ──────────────────────────────────── */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  )
}
