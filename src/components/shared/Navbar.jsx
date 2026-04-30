import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";

export default function Navbar({ activePage }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Smart scroll: jika sudah di /, langsung scroll. Jika tidak, navigate dulu.
  function handleProfilClick(e) {
    e.preventDefault();
    if (location.pathname === "/") {
      document.getElementById("profil")?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/#profil");
    }
    setMobileMenuOpen(false);
  }

  const menus = [
    { name: "Home", key: "home", type: "route", to: "/" },
    { name: "Profil", key: "profil", type: "anchor" },
    { name: "Sekolah", key: "sekolah", type: "route", to: "/sekolah" },
    { name: "Blog", key: "blog", type: "route", to: "/blog" },
    { name: "PPDB", key: "ppdb", type: "route", to: "/ppdb" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-stone-100">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-900 flex items-center justify-center">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2.2"
            >
              <path d="M12 3L2 9l10 6 10-6-10-6z" />
              <path d="M2 17l10 6 10-6" />
            </svg>
          </div>
          <div>
            <span className="font-serif text-sm font-semibold text-stone-900 leading-none block">
              LPIH Malinau
            </span>
            <span className="text-xs text-stone-400 leading-none">
              Yayasan Pendidikan Islam
            </span>
          </div>
        </Link>

        {/* Desktop Menu */}
        <nav className="hidden md:flex items-center gap-1">
          {menus.map((item) => {
            const isActive = activePage === item.key;

            const className = `text-sm font-medium px-3 py-2 rounded-lg transition-all ${
              isActive
                ? "text-emerald-900 bg-emerald-50"
                : "text-stone-500 hover:text-stone-900 hover:bg-stone-50"
            }`;

            if (item.type === "anchor") {
              return (
                <a key={item.key} href="#profil" onClick={handleProfilClick} className={className}>
                  {item.name}
                </a>
              );
            }
            return (
              <Link key={item.key} to={item.to} className={className}>
                {item.name}
              </Link>
            );
          })}

          <Link
            to="/portal-siswa"
            className="ml-2 text-sm font-semibold text-white bg-emerald-900 px-5 py-2 rounded-full hover:bg-emerald-800 transition-colors"
          >
            Portal Siswa
          </Link>
        </nav>

        {/* Mobile Button */}
        <button
          className="md:hidden p-2 text-stone-500"
          onClick={() => setMobileMenuOpen((o) => !o)}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            {mobileMenuOpen ? (
              <path d="M18 6L6 18M6 6l12 12" />
            ) : (
              <>
                <path d="M3 12h18" />
                <path d="M3 6h18" />
                <path d="M3 18h18" />
              </>
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-stone-100 bg-white px-6 py-4 flex flex-col gap-1">
          {menus.map((item) => {
            const isActive = activePage === item.key;

            const className = `text-sm font-medium px-3 py-2 rounded-lg transition-all ${
              isActive
                ? "text-emerald-900 bg-emerald-50"
                : "text-stone-500 hover:text-stone-900 hover:bg-stone-50"
            }`;

            if (item.type === "anchor") {
              return (
                <a key={item.key} href="#profil" onClick={handleProfilClick} className={className}>
                  {item.name}
                </a>
              );
            }
            return (
              <Link
                key={item.key}
                to={item.to}
                className={className}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.name}
              </Link>
            );
          })}

          <Link
            to="/portal-siswa"
            className="mt-2 text-sm font-semibold text-white bg-emerald-900 px-5 py-2.5 rounded-full text-center"
            onClick={() => setMobileMenuOpen(false)}
          >
            Portal Siswa
          </Link>
        </div>
      )}
    </header>
  );
}
