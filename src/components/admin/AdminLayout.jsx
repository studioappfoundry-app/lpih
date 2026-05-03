import { useState, useEffect } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";

// ─── CSS (diangkat dari AdminDashboard.jsx) ───────────────────────────────────
const css = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  .ad-root {
    display: flex; min-height: 100vh;
    background: #f9f7f4;
    font-family: 'DM Sans', sans-serif; color: #111827;
    overflow-x: hidden; /* cegah scroll horizontal di seluruh panel admin */
  }

  /* ── SIDEBAR ── */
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

  /* Desktop (≥1024px) */
  .ad-main { flex: 1; min-width: 0; margin-left: 224px; display: flex; flex-direction: column; min-height: 100vh; transition: margin-left .24s ease; }
  .ad-main.col { margin-left: 64px; }

  /* Tablet (768–1023px) */
  @media (max-width: 1023px) and (min-width: 768px) {
    .ad-main { margin-left: 64px; }
    .ad-main.col { margin-left: 64px; }
    .ad-main.tab-exp { margin-left: 224px; }
    .ad-mob-btn { display: none !important; }
    .ad-tab-btn { display: flex !important; }
    .ad-desk-btn { display: none !important; }
  }

  /* Mobile (<768px) */
  @media (max-width: 767px) {
    .ad-main, .ad-main.col, .ad-main.tab-exp { margin-left: 0 !important; }
    .ad-sidebar { transform: translateX(-100%); width: 224px !important; }
    .ad-sidebar.mob { transform: translateX(0); }
    .ad-sidebar-ov.mob { display: block; }
    .ad-mob-btn { display: flex !important; }
    .ad-tab-btn { display: none !important; }
    .ad-desk-btn { display: none !important; }
  }

  /* sidebar brand area */
  .ad-sb-top { height: 56px; display: flex; align-items: center; padding: 0 14px; border-bottom: 1px solid #f3f4f6; gap: 10px; flex-shrink: 0; }
  .ad-sb-logo { width: 30px; height: 30px; border-radius: 7px; background: #1a3a2a; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .ad-sb-name { font-family: 'Lora', serif; font-size: .88rem; font-weight: 600; color: #111827; white-space: nowrap; line-height: 1.1; }
  .ad-sb-sub  { font-size: .58rem; color: #9ca3af; letter-spacing: .08em; text-transform: uppercase; white-space: nowrap; }
  .ad-sidebar.col .ad-sb-brand { display: none; }
  .ad-sidebar.col .ad-sb-top { justify-content: center; padding: 0 10px; }

  /* nav */
  .ad-nav { flex: 1; overflow-y: auto; padding: 10px 8px; }
  .ad-nav::-webkit-scrollbar { width: 0; }
  .ad-nav-sec { font-size: .58rem; letter-spacing: .12em; text-transform: uppercase; color: #d1d5db; font-weight: 500; padding: 8px 10px 3px; }
  .ad-sidebar.col .ad-nav-sec { display: none; }
  .ad-nav-item { display: flex; align-items: center; gap: 9px; padding: 8px 10px; border-radius: 8px; width: 100%; background: none; border: none; cursor: pointer; font-family: 'DM Sans', sans-serif; font-size: .82rem; color: #6b7280; text-align: left; transition: background .12s, color .12s; white-space: nowrap; }
  .ad-nav-item:hover { background: #f9fafb; color: #111827; }
  .ad-nav-item.act { background: #f0fdf4; color: #1a3a2a; font-weight: 500; }
  .ad-nav-icon { display: flex; flex-shrink: 0; }
  .ad-nav-label { flex: 1; }
  .ad-nav-badge { font-size: .6rem; padding: 1px 6px; border-radius: 20px; font-weight: 500; flex-shrink: 0; }
  .nb-amber { background: #fef3c7; color: #92400e; }
  .nb-red   { background: #fee2e2; color: #991b1b; }
  .ad-sidebar.col .ad-nav-label, .ad-sidebar.col .ad-nav-badge { display: none; }
  .ad-sidebar.col .ad-nav-item { justify-content: center; padding: 8px 0; }

  /* user */
  .ad-sb-user { border-top: 1px solid #f3f4f6; padding: 8px 8px; flex-shrink: 0; position: relative; }
  .ad-user-btn { display: flex; align-items: center; gap: 9px; padding: 8px 10px; border-radius: 8px; width: 100%; background: none; border: none; cursor: pointer; font-family: 'DM Sans', sans-serif; text-align: left; transition: background .12s; }
  .ad-user-btn:hover { background: #f9fafb; }
  .ad-user-av { width: 29px; height: 29px; border-radius: 7px; background: #f0fdf4; border: 1px solid #bbf7d0; display: flex; align-items: center; justify-content: center; font-size: .68rem; font-weight: 600; color: #1a3a2a; flex-shrink: 0; }
  .ad-user-name { font-size: .79rem; font-weight: 500; color: #111827; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ad-user-role { font-size: .64rem; color: #9ca3af; }
  .ad-sidebar.col .ad-user-info, .ad-sidebar.col .ad-user-chev { display: none; }
  .ad-sidebar.col .ad-user-btn { justify-content: center; padding: 8px 0; }

  /* dropdown user */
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

  /* topbar / header */
  .ad-header { height: 56px; display: flex; align-items: center; justify-content: space-between; padding: 0 16px 0 20px; background: #fff; border-bottom: 1px solid #f3f4f6; position: sticky; top: 0; z-index: 30; flex-shrink: 0; }
  .ad-header-l { display: flex; align-items: center; gap: 10px; }
  .ad-header-title { font-family: 'Lora', serif; font-size: 1rem; font-weight: 600; color: #111827; }
  .ad-header-sub { font-size: .67rem; color: #9ca3af; }
  .ad-icon-btn { width: 34px; height: 34px; border-radius: 7px; background: none; border: 1.5px solid #e5e7eb; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #6b7280; transition: all .15s; flex-shrink: 0; }
  .ad-icon-btn:hover { background: #f9fafb; border-color: #d1d5db; color: #111827; }

  /* toggle button visibility per device */
  .ad-mob-btn  { display: none; }
  .ad-tab-btn  { display: none; }
  .ad-desk-btn { display: flex; }
  @media (max-width: 767px)  { .ad-mob-btn { display: flex; } .ad-desk-btn { display: none; } }
  @media (min-width: 768px) and (max-width: 1023px) { .ad-tab-btn { display: flex; } .ad-desk-btn { display: none; } }

  /* badge */
  .badge { display: inline-flex; align-items: center; padding: 2px 7px; border-radius: 20px; font-size: .62rem; font-weight: 500; }
  .b-tk  { background: #f5f3ff; color: #6d28d9; border: 1px solid #ede9fe; }
  .b-sd  { background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; }
  .b-smp { background: #eff6ff; color: #1e40af; border: 1px solid #bfdbfe; }
  .b-sma { background: #fffbeb; color: #92400e; border: 1px solid #fde68a; }
  .b-sa  { background: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
  .b-warn { background: #fee2e2; color: #991b1b; border: 1px solid #fecaca; }

  /* page content area */
  .ad-page { padding: 26px 26px 56px; flex: 1; }
  @media (max-width: 640px) { .ad-page { padding: 18px 14px 48px; } }
  .ad-ptitle { font-family: 'Lora', serif; font-size: 1.3rem; font-weight: 600; color: #111827; }
  .ad-psub   { font-size: .77rem; color: #9ca3af; margin-top: 3px; font-weight: 300; }

  /* stat grid */
  .ad-stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin: 18px 0 22px; }
  @media (max-width: 1100px) { .ad-stat-grid { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 480px)  { .ad-stat-grid { grid-template-columns: 1fr; } }
  .ad-stat { background: #fff; border: 1px solid #f3f4f6; border-radius: 12px; padding: 16px 18px; transition: box-shadow .15s, border-color .15s; }
  .ad-stat:hover { border-color: #e5e7eb; box-shadow: 0 2px 10px rgba(0,0,0,.05); }
  .ad-stat-top { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 10px; }
  .ad-stat-icon { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; }
  .ad-stat-val  { font-family: 'Lora', serif; font-size: 1.45rem; font-weight: 600; color: #111827; line-height: 1; }
  .ad-stat-lbl  { font-size: .73rem; color: #6b7280; margin-top: 3px; }
  .ad-stat-meta { font-size: .67rem; margin-top: 10px; display: flex; align-items: center; gap: 4px; }

  /* 2-col layout */
  .ad-2col { display: grid; gap: 16px; margin-bottom: 18px; }

  /* card */
  .ad-card { background: #fff; border: 1px solid #f3f4f6; border-radius: 12px; overflow: hidden; }
  .ad-card-head { display: flex; align-items: center; justify-content: space-between; padding: 13px 18px; border-bottom: 1px solid #f9fafb; }
  .ad-card-title { font-size: .84rem; font-weight: 500; color: #111827; }
  .ad-card-sub   { font-size: .7rem; color: #9ca3af; margin-top: 1px; }
  .ad-card-body  { padding: 18px; }

  /* chart */
  .ad-chart-outer { position: relative; user-select: none; }
  .ad-chart-svg { display: block; width: 100%; }
  .ad-chart-x { display: flex; padding-top: 6px; }
  .ad-chart-xlbl { flex: 1; text-align: center; font-size: .58rem; color: #d1d5db; }
  .ad-chart-xlbl.hi { color: #1a3a2a; font-weight: 500; }
  .ad-chart-tip {
    position: absolute; background: #1a3a2a; color: #f9f7f4;
    font-size: .7rem; padding: 4px 10px; border-radius: 6px;
    pointer-events: none; white-space: nowrap;
    transform: translate(-50%, -100%) translateY(-8px);
    box-shadow: 0 2px 8px rgba(0,0,0,.15);
  }
  .ad-chart-tip::after {
    content: ''; position: absolute; top: 100%; left: 50%;
    transform: translateX(-50%);
    border: 5px solid transparent; border-top-color: #1a3a2a;
  }

  /* table */
  .ad-table { width: 100%; border-collapse: collapse; }
  .ad-table thead th { font-size: .64rem; letter-spacing: .1em; text-transform: uppercase; color: #9ca3af; font-weight: 500; padding: 9px 18px; text-align: left; border-bottom: 1px solid #f3f4f6; white-space: nowrap; background: #fafafa; }
  .ad-table tbody tr { border-bottom: 1px solid #f9fafb; transition: background .1s; }
  .ad-table tbody tr:last-child { border-bottom: none; }
  .ad-table tbody tr:hover { background: #fafafa; }
  .ad-table tbody td { padding: 11px 18px; font-size: .81rem; color: #111827; }
  .td-m { color: #9ca3af !important; }
  .td-r { text-align: right !important; }

  /* progress bar */
  .ad-prog { height: 3px; background: #f3f4f6; border-radius: 3px; overflow: hidden; margin-top: 4px; }
  .ad-prog-fill { height: 100%; border-radius: 3px; }

  /* misc */
  .ad-placeholder { padding: 60px 20px; text-align: center; color: #d1d5db; }
  @keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
  .fu  { animation: fadeUp .28s ease both; }
  .fu1 { animation-delay: .03s; }
  .fu2 { animation-delay: .07s; }
  .fu3 { animation-delay: .11s; }
  .fu4 { animation-delay: .15s; }
`;

// ─── PAGE LABEL MAP ────────────────────────────────────────────────────────────
const PAGE_LABEL = {
  "/admin/dashboard":  "Dashboard",
  "/admin/siswa":      "Manajemen Siswa",
  "/admin/spp":        "SPP & Pembayaran",
  "/admin/ppdb":       "PPDB",
  "/admin/sekolah":    "Manajemen Sekolah",
  "/admin/artikel":    "Artikel Blog",
  "/admin/testimoni":  "Testimoni",
  "/admin/pengguna":   "Pengguna",
  "/admin/settings":   "Pengaturan",
};

/**
 * AdminLayout
 * Wrapper utama seluruh halaman admin (kecuali AdminLogin).
 *
 * Props:
 *   - children     {ReactNode} - konten halaman
 *   - title        {string}    - judul halaman (override auto-detect dari path)
 *   - admin        {object}    - { nama, role, sekolah_id } dari useAdminAuth
 *   - ppdbCount    {number}    - jumlah PPDB pending (badge sidebar)
 *   - testimoniCount {number}  - jumlah testimoni pending (badge sidebar)
 *   - onLogout     {function}  - handler logout
 *   - onBackup     {function}  - handler backup (SA only)
 *   - onRestore    {function}  - handler restore (SA only)
 */
export default function AdminLayout({
  children,
  title,
  admin = { nama: "Admin", role: "admin_sekolah", sekolah_id: null },
  ppdbCount = 0,
  testimoniCount = 0,
  onLogout,
  onBackup,
  onRestore,
}) {
  const [col, setCol] = useState(false);       // desktop: full ↔ collapsed
  const [tabExp, setTabExp] = useState(false); // tablet: minimized ↔ expanded
  const [mob, setMob] = useState(false);       // mobile overlay
  const [isTablet, setIsTablet] = useState(false);

  useEffect(() => {
    const check = () => {
      const w = window.innerWidth;
      setIsTablet(w >= 768 && w < 1024);
      if (w < 768) setMob(false);
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Sidebar collapse logic per breakpoint
  const sidebarCol = isTablet ? !tabExp : col;

  // CSS class untuk ad-main
  const mainCls = [
    "ad-main",
    !isTablet && col ? "col" : "",
    isTablet && tabExp ? "tab-exp" : "",
    isTablet && !tabExp ? "col" : "",
  ].filter(Boolean).join(" ");

  // Auto-detect judul dari pathname jika prop title tidak diisi
  const pageTitle = title || PAGE_LABEL[window.location.pathname] || "Dashboard";

  return (
    <>
      <style>{css}</style>
      <div className="ad-root">
        <AdminSidebar
          col={sidebarCol}
          mob={mob}
          onCol={isTablet ? () => setTabExp((e) => !e) : () => setCol((c) => !c)}
          onCloseMob={() => setMob(false)}
          admin={admin}
          ppdbCount={ppdbCount}
          testimoniCount={testimoniCount}
          onLogout={onLogout}
          onBackup={onBackup}
          onRestore={onRestore}
        />

        <div className={mainCls}>
          <AdminTopbar
            title={pageTitle}
            role={admin.role}
            adminNama={admin.nama}
            col={col}
            tabExp={tabExp}
            mob={mob}
            onToggleMob={() => setMob((o) => !o)}
            onToggleTab={() => setTabExp((e) => !e)}
            onToggleDesk={() => setCol((c) => !c)}
          />

          {/* Konten halaman */}
          {children}
        </div>
      </div>
    </>
  );
}
