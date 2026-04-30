/**
 * AdminTopbar
 * Props:
 *   - title     {string}   - judul halaman saat ini (e.g. "Dashboard", "Manajemen Siswa")
 *   - role      {string}   - "superadmin" | "admin_sekolah"
 *   - adminNama {string}   - nama admin untuk avatar
 *   - col       {boolean}  - apakah sidebar sedang collapsed (desktop)
 *   - tabExp    {boolean}  - apakah sidebar sedang expanded di tablet
 *   - mob       {boolean}  - apakah overlay mobile sidebar sedang terbuka
 *   - onToggleMob   {function} - toggle sidebar overlay (mobile)
 *   - onToggleTab   {function} - toggle sidebar expand (tablet)
 *   - onToggleDesk  {function} - toggle sidebar collapse (desktop)
 */
export default function AdminTopbar({
  title = "Dashboard",
  role = "admin_sekolah",
  adminNama = "Admin",
  col = false,
  tabExp = false,
  mob = false,
  onToggleMob,
  onToggleTab,
  onToggleDesk,
}) {
  const isSA = role === "superadmin";

  const initials = (adminNama || "A")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="ad-header">
      <div className="ad-header-l">
        {/* Mobile: hamburger */}
        <button
          className="ad-icon-btn ad-mob-btn"
          onClick={onToggleMob}
          aria-label="Buka menu"
        >
          {mob ? (
            // X icon
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          ) : (
            // Hamburger icon
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          )}
        </button>

        {/* Tablet: expand/collapse sidebar */}
        <button
          className="ad-icon-btn ad-tab-btn"
          onClick={onToggleTab}
          aria-label={tabExp ? "Ciutkan sidebar" : "Perluas sidebar"}
          title={tabExp ? "Ciutkan sidebar" : "Perluas sidebar"}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            {tabExp ? (
              <>
                <path d="M11 19l-7-7 7-7" />
                <path d="M21 12H4" />
              </>
            ) : (
              <>
                <path d="M13 5l7 7-7 7" />
                <path d="M3 12h18" />
              </>
            )}
          </svg>
        </button>

        {/* Desktop: collapse/expand sidebar */}
        <button
          className="ad-icon-btn ad-desk-btn"
          onClick={onToggleDesk}
          aria-label={col ? "Perluas sidebar" : "Ciutkan sidebar"}
          title={col ? "Perluas sidebar" : "Ciutkan sidebar"}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            {col ? (
              <>
                <path d="M13 5l7 7-7 7" />
                <path d="M3 12h18" />
              </>
            ) : (
              <>
                <path d="M11 19l-7-7 7-7" />
                <path d="M21 12H4" />
              </>
            )}
          </svg>
        </button>

        <div>
          <div className="ad-header-title">{title}</div>
          <div className="ad-header-sub">LPIH Malinau · Panel Admin</div>
        </div>
      </div>

      {/* Right side: badge + avatar */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {isSA && (
          <span
            className="badge b-sa"
            style={{ fontSize: ".61rem" }}
          >
            Superadmin
          </span>
        )}
        <div
          style={{
            width: 29,
            height: 29,
            borderRadius: 7,
            background: "#f0fdf4",
            border: "1px solid #bbf7d0",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: ".67rem",
            fontWeight: 600,
            color: "#1a3a2a",
          }}
        >
          {initials}
        </div>
      </div>
    </header>
  );
}
