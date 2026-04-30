import { useNavigate } from "react-router-dom";

/**
 * PortalNavbar — navbar khusus portal siswa.
 *
 * Design token (dikunci — BERBEDA dari navbar publik):
 *   bg: bg-emerald-950 (GELAP)
 *   height: h-14
 *   logo text: font-serif font-bold text-sm text-white/90
 *
 * Props:
 *   siswa: { nama, nisn } — data siswa yang sedang login
 *   onLogout: () => void — callback saat klik keluar
 */
export default function PortalNavbar({ siswa, onLogout }) {
  return (
    <nav className="bg-emerald-950 text-white px-4 sm:px-6 h-14 flex items-center justify-between sticky top-0 z-40 shadow-lg shadow-emerald-950/30">
      {/* Kiri — Brand */}
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="2"
          >
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
        </div>
        <span className="font-serif font-bold text-sm text-white/90">
          LPIH Malinau
        </span>
        <span className="hidden sm:inline text-white/30 text-xs">
          · Portal Siswa
        </span>
      </div>

      {/* Kanan — Info siswa + tombol keluar */}
      <div className="flex items-center gap-3">
        {/* Nama siswa (hidden di mobile kecil) */}
        <div className="text-right hidden sm:block">
          <p className="text-xs font-semibold text-white/90 leading-none">
            {siswa?.nama}
          </p>
          <p className="text-xs text-white/40 leading-none mt-0.5">
            NISN {siswa?.nisn}
          </p>
        </div>

        {/* Avatar inisial */}
        <div className="w-8 h-8 rounded-full bg-emerald-700 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
          {siswa?.nama
            ?.split(" ")
            .map((w) => w[0])
            .slice(0, 2)
            .join("")
            .toUpperCase() || "S"}
        </div>

        {/* Tombol keluar */}
        <button
          onClick={onLogout}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white text-xs font-medium transition-all"
          aria-label="Keluar dari portal"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span className="hidden sm:inline">Keluar</span>
        </button>
      </div>
    </nav>
  );
}
