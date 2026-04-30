import { Link, useNavigate, useLocation } from "react-router-dom";

/**
 * Footer publik — dipakai di semua halaman publik.
 *
 * Design token (dikunci):
 *   bg: bg-stone-950
 *   border-top: border-t border-white/5
 *   logo text: font-serif text-sm text-stone-400 + emerald-400 untuk "Malinau"
 *   copyright: text-xs text-stone-600
 *   admin link: text-xs text-stone-700 hover:text-stone-500
 */
export default function Footer() {
  const navigate = useNavigate();
  const location = useLocation();

  function handleProfilClick(e) {
    e.preventDefault();
    if (location.pathname === "/") {
      document.getElementById("profil")?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/#profil");
    }
  }

  const quickLinks = [
    { label: "Profil Yayasan", to: "/#profil", isAnchor: true },
    { label: "Unit Sekolah", to: "/sekolah" },
    { label: "Blog & Berita", to: "/blog" },
    { label: "PPDB / SPMB", to: "/ppdb" },
    { label: "Portal Siswa", to: "/portal-siswa" },
  ];

  const contacts = [
    {
      icon: "M22 16.92v3a2 2 0 01-2.18 2A19.79 19.79 0 0113 18.93a19.5 19.5 0 01-6-6A19.79 19.79 0 013.07 6.18 2 2 0 015.05 4h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.91 11.5a16 16 0 006.29 6.29z",
      text: "+62 xxx-xxxx-xxxx",
    },
    {
      icon: "M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z",
      text: "info@lpihmalinau.sch.id",
    },
    {
      icon: "M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0zM12 10m-3 0a3 3 0 106 0 3 3 0 00-6 0z",
      text: "Jl. Pendidikan No. xx, Malinau Kota, Kalimantan Utara 77511",
    },
  ];

  return (
    <footer className="bg-stone-950 pt-16 pb-0">
      <div className="max-w-6xl mx-auto px-6">
        {/* 3-kolom grid */}
        <div className="flex flex-wrap gap-10 pb-12 border-b border-white/5 [&>div]:w-full [&>div]:sm:w-[calc(50%-1.25rem)] [&>div]:lg:w-[calc(33.333%-1.75rem)]">
          {/* Kolom 1 — Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 bg-emerald-900 rounded-md flex items-center justify-center flex-shrink-0">
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="2.2"
                >
                  <path d="M12 3L2 9l10 6 10-6-10-6z" />
                  <path d="M2 17l10 6 10-6" />
                </svg>
              </div>
              <p className="font-serif text-sm text-stone-400">
                LPIH <span className="text-emerald-400">Malinau</span>
              </p>
            </div>
            <p className="text-sm text-stone-500 leading-relaxed mb-6">
              Yayasan pendidikan Islam terpadu yang berkomitmen melahirkan
              generasi Qurani berprestasi di Malinau.
            </p>
            {/* Sosmed */}
            <div className="flex gap-2">
              <a
                href="#"
                className="w-9 h-9 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 flex items-center justify-center transition-all"
                aria-label="WhatsApp"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="rgba(255,255,255,0.5)"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12 0C5.373 0 0 5.373 0 12c0 2.117.554 4.103 1.523 5.83L.057 23.928a.5.5 0 00.61.612l6.131-1.457A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" />
                </svg>
              </a>
              <a
                href="#"
                className="w-9 h-9 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 flex items-center justify-center transition-all"
                aria-label="Instagram"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="rgba(255,255,255,0.5)"
                >
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Kolom 2 — Navigasi Cepat */}
          <div>
            <p className="text-xs font-bold tracking-widest uppercase text-stone-500 mb-5">
              Navigasi Cepat
            </p>
            <ul className="space-y-3">
              {quickLinks.map((l) => (
                <li key={l.label}>
                  {l.isAnchor ? (
                    <a
                      href={l.to}
                      onClick={handleProfilClick}
                      className="text-sm text-stone-500 hover:text-emerald-400 transition-colors"
                    >
                      {l.label}
                    </a>
                  ) : (
                    <Link
                      to={l.to}
                      className="text-sm text-stone-500 hover:text-emerald-400 transition-colors"
                    >
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 3 — Kontak */}
          <div>
            <p className="text-xs font-bold tracking-widest uppercase text-stone-500 mb-5">
              Kontak Kami
            </p>
            <div className="space-y-4">
              {contacts.map((c, i) => (
                <div key={i} className="flex gap-3">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="rgba(255,255,255,0.25)"
                    strokeWidth="1.5"
                    className="flex-shrink-0 mt-0.5"
                  >
                    <path d={c.icon} />
                  </svg>
                  <span className="text-xs text-stone-500 leading-relaxed">
                    {c.text}
                  </span>
                </div>
              ))}
              <a
                href="#"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-500 hover:text-amber-400 transition-colors"
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                Lihat di Google Maps
              </a>
            </div>
          </div>
        </div>

        {/* Last footer */}
        <div className="flex items-center justify-between py-5">
          <p className="text-xs text-stone-600">
            © 2026 Yayasan LPIH Malinau. Hak cipta dilindungi.
          </p>
          <Link
            to="/admin"
            className="text-xs text-stone-700 hover:text-stone-500 transition-colors"
          >
            Admin Dashboard
          </Link>
        </div>
      </div>
    </footer>
  );
}
