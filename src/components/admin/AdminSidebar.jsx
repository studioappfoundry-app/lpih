import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Ic = {
  dash: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
    </svg>
  ),
  siswa: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  spp: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  ),
  ppdb: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  ),
  sekolah: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  artikel: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16v16H4z" /><line x1="8" y1="8" x2="16" y2="8" />
      <line x1="8" y1="12" x2="16" y2="12" /><line x1="8" y1="16" x2="12" y2="16" />
    </svg>
  ),
  testi: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  user: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
    </svg>
  ),
  settings: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
  chevron: () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  ),
  logout: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
  download: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  ),
  upload: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  ),
};

// ─── NAV CONFIG ───────────────────────────────────────────────────────────────
const NAV = [
  { id: "dashboard",  label: "Dashboard",   Icon: Ic.dash,     saOnly: false, path: "/admin/dashboard" },
  { id: "siswa",      label: "Siswa",        Icon: Ic.siswa,    saOnly: false, path: "/admin/siswa" },
  { id: "spp",        label: "SPP",          Icon: Ic.spp,      saOnly: false, path: "/admin/spp" },
  { id: "ppdb",       label: "PPDB",         Icon: Ic.ppdb,     saOnly: false, path: "/admin/ppdb" },
  { id: "sekolah",    label: "Sekolah",      Icon: Ic.sekolah,  saOnly: true,  path: "/admin/sekolah" },
  { id: "artikel",    label: "Artikel",      Icon: Ic.artikel,  saOnly: true,  path: "/admin/artikel" },
  { id: "testimoni",  label: "Testimoni",    Icon: Ic.testi,    saOnly: true,  path: "/admin/testimoni" },
  { id: "pengguna",   label: "Pengguna",     Icon: Ic.user,     saOnly: true,  path: "/admin/pengguna" },
  { id: "settings",   label: "Pengaturan",   Icon: Ic.settings, saOnly: true,  path: "/admin/settings" },
];

/**
 * AdminSidebar
 * Props:
 *   - col      {boolean}  - apakah sidebar dalam mode collapsed (icon only)
 *   - mob      {boolean}  - apakah sidebar ditampilkan sebagai overlay mobile
 *   - onCol    {function} - toggle collapse (desktop)
 *   - onCloseMob {function} - tutup overlay mobile
 *   - admin    {object}   - { nama, role, sekolah_id } dari useAdminAuth
 *   - ppdbCount    {number} - jumlah PPDB pending (untuk badge)
 *   - testimoniCount {number} - jumlah testimoni pending (untuk badge)
 *   - onLogout {function} - handler logout
 *   - onBackup {function} - handler backup data (SA only)
 *   - onRestore {function} - handler restore data (SA only)
 */
export default function AdminSidebar({
  col = false,
  mob = false,
  onCol,
  onCloseMob,
  admin = { nama: "Admin", role: "admin_sekolah", sekolah_id: null },
  ppdbCount = 0,
  testimoniCount = 0,
  onLogout,
  onBackup,
  onRestore,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [ddOpen, setDdOpen] = useState(false);
  const ddRef = useRef(null);

  const isSA = admin.role === "superadmin";
  const vis = NAV.filter((n) => isSA || !n.saOnly);

  // Tentukan active page dari path saat ini
  const activePage = NAV.find((n) => location.pathname.startsWith(n.path))?.id || "dashboard";

  const initials = (admin.nama || "A")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  // Tutup dropdown saat klik luar
  useEffect(() => {
    if (!ddOpen) return;
    const fn = (e) => {
      if (ddRef.current && !ddRef.current.contains(e.target)) setDdOpen(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, [ddOpen]);

  const handleNav = (path) => {
    navigate(path);
    if (mob && onCloseMob) onCloseMob();
  };

  const handleLogout = () => {
    setDdOpen(false);
    if (onLogout) onLogout();
  };

  return (
    <>
      {/* Overlay mobile */}
      <div
        className={`ad-sidebar-ov ${mob ? "mob" : ""}`}
        onClick={onCloseMob}
      />

      <aside className={`ad-sidebar ${col ? "col" : ""} ${mob ? "mob" : ""}`}>
        {/* Brand */}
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
            <div className="ad-sb-brand" style={{ flex: 1, overflow: "hidden" }}>
              <div className="ad-sb-name">LPIH</div>
              <div className="ad-sb-sub">Malinau</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="ad-nav">
          {!col && <div className="ad-nav-sec">Menu Utama</div>}
          {vis
            .filter((n) => !n.saOnly)
            .map((n) => (
              <button
                key={n.id}
                className={`ad-nav-item ${activePage === n.id ? "act" : ""}`}
                onClick={() => handleNav(n.path)}
              >
                <span className="ad-nav-icon"><n.Icon /></span>
                <span className="ad-nav-label">{n.label}</span>
                {n.id === "ppdb" && ppdbCount > 0 && (
                  <span className="ad-nav-badge nb-amber">{ppdbCount}</span>
                )}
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
                    className={`ad-nav-item ${activePage === n.id ? "act" : ""}`}
                    onClick={() => handleNav(n.path)}
                  >
                    <span className="ad-nav-icon"><n.Icon /></span>
                    <span className="ad-nav-label">{n.label}</span>
                    {n.id === "testimoni" && testimoniCount > 0 && (
                      <span className="ad-nav-badge nb-red">{testimoniCount}</span>
                    )}
                  </button>
                ))}
            </>
          )}
        </nav>

        {/* User */}
        <div className="ad-sb-user" ref={ddRef}>
          {ddOpen && (
            <div className="ad-dd">
              <div className="ad-dd-head">
                <div className="ad-dd-hname">{admin.nama}</div>
                <div className="ad-dd-hrole">
                  {isSA ? "Superadmin" : "Admin Sekolah"}
                </div>
              </div>
              {isSA && (
                <>
                  <button
                    className="ad-dd-item"
                    onClick={() => { setDdOpen(false); if (onBackup) onBackup(); }}
                  >
                    <Ic.download /> Backup Data
                  </button>
                  <button
                    className="ad-dd-item"
                    onClick={() => { setDdOpen(false); if (onRestore) onRestore(); }}
                  >
                    <Ic.upload /> Restore Data
                  </button>
                  <div className="ad-dd-div" />
                </>
              )}
              <button className="ad-dd-item danger" onClick={handleLogout}>
                <Ic.logout /> Keluar
              </button>
            </div>
          )}

          <button className="ad-user-btn" onClick={() => {
            // Jika sidebar sedang collapsed, expand dulu lalu buka dropdown
            // dengan sedikit delay agar transisi CSS selesai sebelum dropdown render
            if (col && onCol) {
              onCol();
              setTimeout(() => setDdOpen(true), 180);
            } else {
              setDdOpen((d) => !d);
            }
          }}>
            <div className="ad-user-av">{initials}</div>
            {!col && (
              <>
                <div className="ad-user-info" style={{ flex: 1, overflow: "hidden" }}>
                  <div className="ad-user-name">{admin.nama}</div>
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
