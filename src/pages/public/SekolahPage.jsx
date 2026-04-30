import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Navbar from "../../components/shared/Navbar";
import Footer from "../../components/shared/Footer";
import useDB from "../../hooks/useDB";

// ── UI config per jenjang — field yang TIDAK ada di DB (tampilan saja) ─────────
// id sesuai dengan seedData.js: sch1=TK, sch2=SD, sch3=SMP, sch4=SMA
const SCHOOL_UI_CONFIG = {
  sch1: {
    slug: "tk-islam-terpadu",
    tagline: "Fondasi karakter sejak usia dini",
    accentColor: "emerald",
  },
  sch2: {
    slug: "sd-integral-malinau",
    tagline: "Full day school berbasis Islam terpadu",
    accentColor: "sky",
  },
  sch3: {
    slug: "smp-it-al-hikmah",
    tagline: "Tahfidz intensif & prestasi akademik",
    accentColor: "amber",
  },
  sch4: {
    slug: "sma-it-malinau",
    tagline: "Menuju perguruan tinggi terbaik",
    accentColor: "violet",
  },
};

// ── Gabungkan data DB + UI config menjadi shape yg dipakai komponen ────────────
// Field dari DB (seedData): id, nama, jenjang, deskripsi, no_admin_wa, logo, foto
function mergeSekolah(dbList) {
  return dbList
    .map((s) => {
      const ui = SCHOOL_UI_CONFIG[s.id] || {};
      return {
        id: s.id,
        slug: ui.slug || s.id,
        level: s.jenjang,
        name: s.nama,
        tagline: ui.tagline || s.jenjang,
        // deskripsi singkat untuk kartu — ambil dari DB, strip HTML, 200 char
        desc: s.deskripsi
          ? s.deskripsi.replace(/<[^>]*>/g, "").slice(0, 200)
          : "",
        // konten lengkap untuk halaman detail — gunakan deskripsi DB apa adanya
        content: s.deskripsi || "",
        phone: s.no_admin_wa || "",
        accentColor: ui.accentColor || "emerald",
      };
    })
    // Urutkan TK → SD → SMP → SMA
    .sort((a, b) => {
      const ORDER = { TK: 0, SD: 1, SMP: 2, SMA: 3 };
      return (ORDER[a.level] ?? 99) - (ORDER[b.level] ?? 99);
    });
}

const ACCENT = {
  emerald: {
    bg: "bg-emerald-50", border: "border-emerald-100", text: "text-emerald-700",
    badge: "bg-emerald-100 text-emerald-800", dot: "bg-emerald-500",
    btn: "bg-emerald-900 hover:bg-emerald-800", tag: "bg-emerald-900/10 text-emerald-800 border-emerald-200",
  },
  sky: {
    bg: "bg-sky-50", border: "border-sky-100", text: "text-sky-700",
    badge: "bg-sky-100 text-sky-800", dot: "bg-sky-500",
    btn: "bg-sky-900 hover:bg-sky-800", tag: "bg-sky-900/10 text-sky-800 border-sky-200",
  },
  amber: {
    bg: "bg-amber-50", border: "border-amber-100", text: "text-amber-700",
    badge: "bg-amber-100 text-amber-800", dot: "bg-amber-500",
    btn: "bg-amber-900 hover:bg-amber-800", tag: "bg-amber-900/10 text-amber-800 border-amber-200",
  },
  violet: {
    bg: "bg-violet-50", border: "border-violet-100", text: "text-violet-700",
    badge: "bg-violet-100 text-violet-800", dot: "bg-violet-500",
    btn: "bg-violet-900 hover:bg-violet-800", tag: "bg-violet-900/10 text-violet-800 border-violet-200",
  },
};

// ── Image placeholder ─────────────────────────────────────────────────────────
function ImgPlaceholder({ className, accent = "emerald" }) {
  const c = ACCENT[accent];
  return (
    <div className={`${c.bg} ${c.border} border flex items-center justify-center ${className}`}>
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className={`${c.text} opacity-30`}>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <path d="M21 15l-5-5L5 21" />
      </svg>
    </div>
  );
}

// ── Prose renderer ─────────────────────────────────────────────────────────────
function RichContent({ html }) {
  return (
    <div className="prose-custom" dangerouslySetInnerHTML={{ __html: html }} />
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// VIEW: Index (/sekolah)
// ══════════════════════════════════════════════════════════════════════════════
function SekolahIndex() {
  const navigate = useNavigate();
  const db = useDB();
  const [schools, setSchools] = useState([]);

  useEffect(() => {
    const dbList = db.getAll("sekolah");
    setSchools(mergeSekolah(dbList));
  }, []);

  return (
    <div className="min-h-screen bg-white font-sans antialiased">
      <Navbar activePage="sekolah" />

      {/* ── HERO ── */}
      <section className="bg-emerald-950 relative overflow-hidden py-16 md:py-24">
        <div
          className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle at 15% 60%, #6ee7a0 0%, transparent 45%), radial-gradient(circle at 85% 30%, #fbbf24 0%, transparent 40%)" }}
        />
        <div
          className="absolute inset-0 opacity-4"
          style={{ backgroundImage: "repeating-linear-gradient(-45deg, #fff 0, #fff 1px, transparent 0, transparent 50%)", backgroundSize: "18px 18px" }}
        />
        <div className="max-w-6xl mx-auto px-6 relative z-10">
          {/* breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-stone-500 mb-8">
            <Link to="/" className="hover:text-stone-300 transition-colors">Beranda</Link>
            <span>/</span>
            <span className="text-stone-300">Unit Sekolah</span>
          </div>
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 border border-emerald-700/40 text-emerald-400 text-xs font-medium px-4 py-1.5 rounded-full mb-6 tracking-wide">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              4 Unit Sekolah dalam Satu Naungan
            </div>
            <h1 className="font-serif text-4xl md:text-5xl font-bold text-white leading-tight mb-5">
              Jenjang Pendidikan<br />
              <em className="text-emerald-400 not-italic">Islam Terpadu</em>
            </h1>
            <p className="text-stone-400 text-base leading-relaxed max-w-lg">
              Dari TK hingga SMA, setiap jenjang dirancang sebagai satu kesatuan yang saling menguatkan — membangun generasi yang berilmu, beriman, dan berdaya saing.
            </p>
          </div>
        </div>
      </section>

      {/* ── GRID SEKOLAH ── */}
      <section className="py-20 md:py-28">
        <div className="max-w-6xl mx-auto px-6">

          {/* blank state */}
          {schools.length === 0 && (
            <div className="py-24 text-center">
              <div className="w-16 h-16 rounded-2xl bg-stone-50 border border-stone-100 flex items-center justify-center mx-auto mb-5">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.5">
                  <path d="M12 3L2 9l10 6 10-6-10-6z" /><path d="M2 17l10 6 10-6" /><path d="M2 13l10 6 10-6" />
                </svg>
              </div>
              <p className="font-serif text-2xl font-bold text-stone-300 mb-2">Belum ada data sekolah</p>
              <p className="text-sm text-stone-400">Data sekolah akan ditampilkan setelah admin menambahkannya.</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {schools.map((s) => {
              const c = ACCENT[s.accentColor];
              return (
                <div
                  key={s.slug}
                  className={`group flex flex-col rounded-3xl border ${c.border} ${c.bg} overflow-hidden hover:shadow-lg transition-all duration-300`}
                >
                  <ImgPlaceholder className="w-full h-52" accent={s.accentColor} />
                  <div className="flex-1 p-7 flex flex-col justify-between gap-5">
                    <div>
                      <div className="flex items-center gap-3 mb-3">
                        <span className={`text-xs font-bold tracking-widest uppercase px-3 py-1 rounded-full ${c.badge}`}>
                          {s.level}
                        </span>
                        <span className={`text-xs font-medium ${c.text}`}>{s.tagline}</span>
                      </div>
                      <h2 className="font-serif text-xl font-bold text-stone-900 leading-snug mb-2">{s.name}</h2>
                      <p className="text-sm text-stone-500 leading-relaxed line-clamp-3">{s.desc}</p>
                    </div>
                    <div className="flex items-center justify-between flex-wrap gap-4">
                      <div className="flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
                        <span className="text-xs text-stone-400 font-medium">Pendaftaran dibuka</span>
                      </div>
                      <button
                        onClick={() => navigate(`/sekolah/${s.slug}`)}
                        className={`inline-flex items-center gap-2 text-sm font-semibold text-white px-6 py-3 rounded-xl ${c.btn} transition-all group-hover:gap-3`}
                      >
                        Lihat Detail
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* CTA bawah */}
          <div className="mt-16 rounded-3xl bg-emerald-950 p-10 md:p-14 flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <p className="font-serif text-2xl font-bold text-white mb-2">Siap bergabung?</p>
              <p className="text-stone-400 text-sm max-w-sm">Daftarkan putra/putri Anda sekarang melalui satu pintu PPDB yayasan.</p>
            </div>
            <Link
              to="/ppdb"
              className="flex-shrink-0 bg-amber-400 text-stone-900 text-sm font-bold px-8 py-4 rounded-2xl hover:bg-amber-300 transition-colors whitespace-nowrap"
            >
              Daftar PPDB Sekarang →
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// VIEW: Detail (/sekolah/:slug)
// ══════════════════════════════════════════════════════════════════════════════
function SekolahDetail({ slug }) {
  const navigate = useNavigate();
  const db = useDB();
  const [schools, setSchools] = useState([]);

  useEffect(() => {
    const dbList = db.getAll("sekolah");
    setSchools(mergeSekolah(dbList));
  }, []);

  const school = schools.find((s) => s.slug === slug) || schools[0];

  // Belum ada data / masih loading
  if (schools.length === 0) return null;

  // Sekolah tidak ditemukan
  if (!school) {
    return (
      <div className="min-h-screen bg-white font-sans antialiased">
        <Navbar activePage="sekolah" />
        <div className="max-w-3xl mx-auto px-6 py-32 text-center">
          <p className="font-serif text-3xl font-bold text-stone-300 mb-3">Sekolah tidak ditemukan</p>
          <Link to="/sekolah" className="inline-flex items-center gap-2 bg-emerald-900 text-white text-sm font-semibold px-5 py-2.5 rounded-full hover:bg-emerald-800 transition-colors">
            ← Kembali ke Daftar Sekolah
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const c = ACCENT[school.accentColor];
  const otherSchools = schools.filter((s) => s.slug !== slug);

  return (
    <div className="min-h-screen bg-white font-sans antialiased">
      <style>{`
        .prose-custom p { font-size: 14px; line-height: 1.85; color: #57534e; margin-bottom: 1rem; }
        .prose-custom h3 { font-family: 'Lora', serif; font-size: 18px; font-weight: 700; color: #1c1917; margin: 1.75rem 0 0.75rem; }
        .prose-custom ul { padding-left: 1.25rem; margin-bottom: 1rem; }
        .prose-custom li { font-size: 14px; line-height: 1.75; color: #57534e; margin-bottom: 4px; list-style: none; padding-left: 1.25rem; position: relative; }
        .prose-custom li::before { content: ''; position: absolute; left: 0; top: 10px; width: 5px; height: 5px; border-radius: 50%; background: #059669; }
        .prose-custom em { font-style: italic; color: #1c1917; }
      `}</style>

      <Navbar activePage="sekolah" />

      {/* ── HERO DETAIL ── */}
      <section className={`${c.bg} border-b ${c.border} py-12 md:py-16`}>
        <div className="max-w-6xl mx-auto px-6">
          {/* breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-stone-400 mb-8">
            <Link to="/" className="hover:text-stone-600 transition-colors">Beranda</Link>
            <span>/</span>
            <Link to="/sekolah" className="hover:text-stone-600 transition-colors">Unit Sekolah</Link>
            <span>/</span>
            <span className="text-stone-600">{school.name}</span>
          </div>

          <div className="flex flex-col md:flex-row gap-10 md:gap-16 items-start">
            {/* logo placeholder */}
            <div className={`w-24 h-24 md:w-32 md:h-32 rounded-2xl border-2 ${c.border} ${c.bg} flex items-center justify-center flex-shrink-0`}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={c.text}>
                <path d="M12 3L2 9l10 6 10-6-10-6z" />
                <path d="M2 17l10 6 10-6" />
                <path d="M2 13l10 6 10-6" />
              </svg>
            </div>
            <div className="flex-1">
              <span className={`inline-block text-xs font-bold tracking-widest uppercase px-3 py-1 rounded-full mb-4 ${c.badge}`}>
                {school.level}
              </span>
              <h1 className="font-serif text-3xl md:text-4xl font-bold text-stone-900 leading-tight mb-3">{school.name}</h1>
              <p className="text-stone-500 text-base leading-relaxed max-w-xl">{school.desc}</p>
              <div className="flex flex-wrap gap-3 mt-7">
                <a
                  href={`https://wa.me/${school.phone}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 bg-emerald-500 text-white text-sm font-semibold px-6 py-3 rounded-xl hover:bg-emerald-400 transition-colors"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12 0C5.373 0 0 5.373 0 12c0 2.117.554 4.103 1.523 5.83L.057 23.928a.5.5 0 00.61.612l6.131-1.457A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" />
                  </svg>
                  Hubungi Sekolah
                </a>
                <Link
                  to="/ppdb"
                  className={`inline-flex items-center gap-2 text-white text-sm font-semibold px-6 py-3 rounded-xl ${c.btn} transition-colors`}
                >
                  Daftar Sekarang →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOTO + KONTEN ── */}
      <section className="py-16 md:py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-start">
            {/* foto sekolah */}
            <div className="space-y-4">
              <ImgPlaceholder className="w-full rounded-2xl aspect-[4/3]" accent={school.accentColor} />
              <div className="grid grid-cols-2 gap-4">
                <ImgPlaceholder className="w-full rounded-xl aspect-square" accent={school.accentColor} />
                <ImgPlaceholder className="w-full rounded-xl aspect-square" accent={school.accentColor} />
              </div>
            </div>

            {/* deskripsi */}
            <div>
              <span className={`inline-block text-xs font-semibold tracking-widest uppercase border px-3 py-1 rounded-full mb-5 ${c.tag}`}>
                Tentang Sekolah
              </span>
              <RichContent html={school.content} />

              {/* info strip */}
              <div className={`mt-8 rounded-2xl border ${c.border} ${c.bg} p-5 flex flex-wrap gap-6`}>
                {[
                  ["Jenjang", school.level],
                  ["Status", "Aktif"],
                  ["Sistem", "Full Day"],
                  ["Kurikulum", "Merdeka + Islam"],
                ].map(([label, val]) => (
                  <div key={label}>
                    <p className="text-xs text-stone-400 mb-0.5">{label}</p>
                    <p className={`text-sm font-semibold ${c.text}`}>{val}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SEKOLAH LAINNYA ── */}
      <section className="py-14 bg-stone-50 border-t border-stone-100">
        <div className="max-w-6xl mx-auto px-6">
          <p className="text-xs font-bold tracking-widest uppercase text-stone-400 mb-6">Unit Sekolah Lainnya</p>
          <div className="flex flex-wrap gap-4">
            {otherSchools.map((s) => {
              const oc = ACCENT[s.accentColor];
              return (
                <button
                  key={s.slug}
                  onClick={() => navigate(`/sekolah/${s.slug}`)}
                  className={`flex items-center gap-3 px-5 py-4 rounded-2xl border ${oc.border} ${oc.bg} hover:shadow-md transition-all group text-left`}
                >
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${oc.badge}`}>{s.level}</span>
                  <div>
                    <p className="text-sm font-semibold text-stone-900 leading-none mb-0.5">{s.name}</p>
                    <p className={`text-xs ${oc.text}`}>{s.tagline}</p>
                  </div>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                    className="ml-2 text-stone-300 group-hover:text-stone-500 group-hover:translate-x-0.5 transition-all">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

// ── Main export — routing via react-router useParams ─────────────────────────
export default function SekolahPage() {
  const { slug } = useParams();

  if (slug) {
    return <SekolahDetail slug={slug} />;
  }
  return <SekolahIndex />;
}
