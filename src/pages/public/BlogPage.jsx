import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Navbar from "../../components/shared/Navbar";
import Footer from "../../components/shared/Footer";
import useDB from "../../hooks/useDB";

// ── Fallback data (ditampilkan jika DB masih kosong) ─────────────────────────
const ARTICLES_FALLBACK = [
  {
    slug: "ppdb-2026-2027-resmi-dibuka",
    cat: "Pengumuman",
    title: "PPDB Tahun Ajaran 2026/2027 Resmi Dibuka untuk Semua Jenjang",
    date: "23 Apr 2026",
    author: "Admin Yayasan",
    tags: ["ppdb", "pendaftaran", "informasi"],
    excerpt: "Yayasan LPIH Malinau mengumumkan pembukaan resmi PPDB untuk tahun ajaran 2026/2027. Pendaftaran dibuka mulai 1 April hingga 30 Juni 2026 untuk semua jenjang dari TK hingga SMA.",
    content: `<p>Yayasan LPIH Malinau dengan bangga mengumumkan pembukaan resmi Penerimaan Peserta Didik Baru (PPDB) untuk tahun ajaran 2026/2027.</p><h3>Jadwal Pendaftaran</h3><p>Pendaftaran dibuka mulai <strong>1 April 2026</strong> hingga <strong>30 Juni 2026</strong>.</p><h3>Dokumen yang Diperlukan</h3><ul><li>Akta kelahiran (fotokopi)</li><li>Kartu keluarga (fotokopi)</li><li>Rapor atau ijazah jenjang sebelumnya</li><li>Pas foto terbaru 3×4 (2 lembar)</li></ul>`,
  },
  {
    slug: "olimpiade-sains-3-siswa-juara",
    cat: "Prestasi",
    title: "3 Siswa SMP IT Al-Hikmah Raih Juara di Olimpiade Sains Kabupaten",
    date: "10 Apr 2026",
    author: "Tim Humas",
    tags: ["prestasi", "olimpiade", "sains", "smp"],
    excerpt: "Tiga siswa SMP IT Al-Hikmah berhasil menorehkan prestasi membanggakan di ajang Olimpiade Sains Kabupaten Malinau tahun 2026.",
    content: `<p>Kebanggaan kembali hadir dari SMP IT Al-Hikmah.</p><h3>Perjalanan Panjang Menuju Juara</h3><p>Mereka berlatih setiap hari setelah shalat Ashar, menggabungkan semangat belajar dengan nilai-nilai keislaman.</p>`,
  },
  {
    slug: "wisuda-tahfidz-angkatan-8",
    cat: "Kegiatan",
    title: "Wisuda Tahfidz Angkatan ke-8 Dihadiri 300 Wali Murid",
    date: "5 Mar 2026",
    author: "Tim Humas",
    tags: ["tahfidz", "wisuda", "quran"],
    excerpt: "Prosesi wisuda tahfidz Al-Quran angkatan ke-8 berlangsung khidmat dan penuh haru. Sebanyak 47 siswa berhasil menuntaskan target hafalan.",
    content: `<p>Suasana haru dan bangga menyelimuti Aula Yayasan LPIH Malinau. Sebanyak 47 siswa dari jenjang SD, SMP, dan SMA resmi diwisuda sebagai hafidz dan hafidzah Al-Quran angkatan ke-8.</p>`,
  },
  {
    slug: "kurikulum-baru-semester-genap",
    cat: "Akademik",
    title: "Kurikulum Baru Diterapkan Mulai Semester Genap 2026",
    date: "20 Feb 2026",
    author: "Bagian Akademik",
    tags: ["kurikulum", "akademik"],
    excerpt: "Yayasan LPIH Malinau resmi menerapkan pembaruan kurikulum pada semester genap 2026 yang menyentuh metode pembelajaran dan integrasi nilai Islam.",
    content: `<p>Memasuki semester genap tahun ajaran 2025/2026, Yayasan LPIH Malinau secara resmi meluncurkan pembaruan kurikulum yang telah dipersiapkan selama satu tahun penuh.</p>`,
  },
  {
    slug: "alumni-masuk-ptn-2026",
    cat: "Prestasi",
    title: "Alumni SMA IT Berhasil Masuk 5 PTN Terkemuka Indonesia",
    date: "1 Feb 2026",
    author: "Tim Humas",
    tags: ["prestasi", "alumni", "ptn"],
    excerpt: "Angkatan 2025 SMA IT Malinau mencatat rekor baru dengan 85% lulusan berhasil diterima di perguruan tinggi negeri terkemuka.",
    content: `<p>Tahun 2026 membawa kabar membanggakan dari para alumni SMA IT Malinau angkatan 2025. Sebanyak 85% lulusan berhasil diterima di PTN terkemuka di seluruh Indonesia.</p>`,
  },
  {
    slug: "tips-belajar-anak-di-rumah",
    cat: "Tips Belajar",
    title: "5 Cara Efektif Mendampingi Anak Belajar di Rumah",
    date: "15 Jan 2026",
    author: "Tim Psikologi",
    tags: ["tips", "belajar", "parenting"],
    excerpt: "Peran aktif orang tua dalam mendampingi belajar anak di rumah terbukti meningkatkan prestasi akademik secara signifikan.",
    content: `<p>Mendampingi anak belajar di rumah bukan sekadar duduk di sampingnya saat mengerjakan PR.</p><h3>1. Buat Jadwal Belajar yang Konsisten</h3><p>Anak-anak berkembang dengan rutinitas yang terprediksi.</p>`,
  },
  {
    slug: "karakter-islami-anak-usia-dini",
    cat: "Parenting",
    title: "Membangun Karakter Islami Anak Sejak Usia Dini",
    date: "8 Jan 2026",
    author: "Ustadz Ahmad Fauzi",
    tags: ["parenting", "karakter", "islami"],
    excerpt: "Usia 0–7 tahun adalah masa emas pembentukan karakter. Inilah waktu terbaik menanamkan adab dan nilai-nilai yang menjadi fondasi sepanjang hidup.",
    content: `<p>Rasulullah SAW bersabda, <em>"Setiap anak dilahirkan dalam keadaan fitrah."</em></p>`,
  },
  {
    slug: "jadwal-semester-genap-2026",
    cat: "Kalender",
    title: "Jadwal Kegiatan Semester Genap 2025/2026 Telah Dirilis",
    date: "3 Jan 2026",
    author: "Admin Yayasan",
    tags: ["jadwal", "kalender", "akademik"],
    excerpt: "Kalender akademik resmi semester genap tahun ajaran 2025/2026 kini telah tersedia.",
    content: `<p>Yayasan LPIH Malinau dengan senang hati menyampaikan bahwa kalender akademik resmi telah diterbitkan.</p>`,
  },
  {
    slug: "fasilitas-lab-baru-sd-integral",
    cat: "Fasilitas",
    title: "SD Integral Malinau Resmikan Laboratorium Sains Baru",
    date: "20 Des 2025",
    author: "Tim Humas",
    tags: ["fasilitas", "laboratorium", "sd"],
    excerpt: "SD Integral Malinau kini memiliki laboratorium sains yang modern dan lengkap untuk mendukung pembelajaran berbasis eksperimen.",
    content: `<p>Sebuah tonggak baru dalam perjalanan SD Integral Malinau. Laboratorium sains baru resmi dibuka oleh Ketua Yayasan.</p>`,
  },
  {
    slug: "pekan-olahraga-yayasan-2025",
    cat: "Kegiatan",
    title: "Pekan Olahraga Yayasan LPIH 2025 Berlangsung Meriah",
    date: "10 Des 2025",
    author: "Tim Humas",
    tags: ["olahraga", "kegiatan", "lomba"],
    excerpt: "Pekan Olahraga tahunan Yayasan LPIH Malinau kembali digelar. Ratusan siswa dari empat unit sekolah bertanding dalam berbagai cabang.",
    content: `<p>Selama tiga hari penuh kawasan yayasan dipenuhi semangat sportivitas yang tinggi.</p>`,
  },
];

const PER_PAGE = 9;

const CAT_META = {
  Pengumuman: { bg: "bg-emerald-100", text: "text-emerald-800", dot: "bg-emerald-500" },
  Prestasi:   { bg: "bg-amber-100",   text: "text-amber-800",   dot: "bg-amber-500" },
  Kegiatan:   { bg: "bg-sky-100",     text: "text-sky-800",     dot: "bg-sky-500" },
  Akademik:   { bg: "bg-violet-100",  text: "text-violet-800",  dot: "bg-violet-500" },
  "Tips Belajar": { bg: "bg-teal-100", text: "text-teal-800",   dot: "bg-teal-500" },
  Parenting:  { bg: "bg-rose-100",    text: "text-rose-800",    dot: "bg-rose-500" },
  Kalender:   { bg: "bg-orange-100",  text: "text-orange-800",  dot: "bg-orange-500" },
  Fasilitas:  { bg: "bg-cyan-100",    text: "text-cyan-800",    dot: "bg-cyan-500" },
  Opini:      { bg: "bg-stone-100",   text: "text-stone-700",   dot: "bg-stone-400" },
};
const catMeta = (cat) => CAT_META[cat] || { bg: "bg-stone-100", text: "text-stone-700", dot: "bg-stone-400" };

const IMG_PALETTES = [
  "from-emerald-900 to-emerald-950",
  "from-stone-700 to-stone-900",
  "from-sky-900 to-sky-950",
  "from-violet-900 to-violet-950",
  "from-amber-900 to-amber-950",
  "from-teal-900 to-teal-950",
  "from-rose-900 to-rose-950",
];
const imgPalette = (i) => IMG_PALETTES[i % IMG_PALETTES.length];

// ── Sub-components ────────────────────────────────────────────────────────────

function CatBadge({ cat, size = "sm" }) {
  const m = catMeta(cat);
  return (
    <span className={`inline-flex items-center gap-1.5 font-semibold rounded-full ${m.bg} ${m.text} ${size === "sm" ? "text-xs px-2.5 py-1" : "text-xs px-3 py-1.5"}`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${m.dot}`} />
      {cat}
    </span>
  );
}

function ImgPlaceholder({ idx, className }) {
  return (
    <div className={`bg-gradient-to-br ${imgPalette(idx)} ${className} flex items-center justify-center relative overflow-hidden`}>
      <div className="absolute inset-0 opacity-30"
        style={{ backgroundImage: "radial-gradient(circle at 25% 75%, rgba(255,255,255,0.12) 0%, transparent 55%)" }} />
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <path d="M21 15l-5-5L5 21" />
      </svg>
    </div>
  );
}

function Pagination({ current, total, onChange }) {
  const pages = Array.from({ length: total }, (_, i) => i + 1);
  return (
    <div className="flex items-center justify-center gap-1.5 mt-20">
      <button onClick={() => onChange(current - 1)} disabled={current === 1}
        className="w-9 h-9 rounded-xl border border-stone-200 flex items-center justify-center text-stone-400 hover:border-emerald-700 hover:text-emerald-700 disabled:opacity-25 transition-all">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" /></svg>
      </button>
      {pages.map((p) => {
        const near = Math.abs(p - current) <= 1 || p === 1 || p === total;
        const ellipsis = !near && (p === current - 2 || p === current + 2);
        if (ellipsis) return <span key={p} className="text-stone-300 text-sm w-6 text-center">…</span>;
        if (!near) return null;
        return (
          <button key={p} onClick={() => onChange(p)}
            className={`w-9 h-9 rounded-xl text-sm font-semibold transition-all ${p === current ? "bg-emerald-900 text-white" : "border border-stone-200 text-stone-500 hover:border-emerald-700 hover:text-emerald-700"}`}>
            {p}
          </button>
        );
      })}
      <button onClick={() => onChange(current + 1)} disabled={current === total}
        className="w-9 h-9 rounded-xl border border-stone-200 flex items-center justify-center text-stone-400 hover:border-emerald-700 hover:text-emerald-700 disabled:opacity-25 transition-all">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6" /></svg>
      </button>
    </div>
  );
}

// ── Helper: normalise artikel dari DB ke shape yang dipakai UI ────────────────
function normalizeArtikel(a, index) {
  return {
    slug: a.slug || `artikel-${a.id}`,
    cat: a.kategori || "Artikel",
    title: a.judul || a.title || "",
    date: a.tanggal || a.date || "",
    author: a.penulis || a.author || "Admin",
    tags: a.tags || (a.tag ? [a.tag] : []),
    excerpt: a.ringkasan || a.excerpt || (a.konten_wysiwyg || a.konten || a.content || "").replace(/<[^>]*>/g, "").slice(0, 200),
    content: a.konten_wysiwyg || a.konten || a.content || "",
    _idx: index,
  };
}

// ══════════════════════════════════════════════════════════════════════════════
// BLOG INDEX
// ══════════════════════════════════════════════════════════════════════════════
function BlogIndex() {
  const navigate = useNavigate();
  const db = useDB();

  const [page, setPage] = useState(1);
  const [activeTag, setActiveTag] = useState(() => {
    if (typeof window !== "undefined") {
      return window.location.hash.replace("#", "").trim() || "";
    }
    return "";
  });
  const [articles, setArticles] = useState([]);

  useEffect(() => {
    const dbArtikel = db.getAll("artikel");
    const published = dbArtikel.filter((a) => !a.status || a.status === "published");
    if (published.length > 0) {
      const sorted = published
        .sort((a, b) => new Date(b.tanggal || b.created_at || 0) - new Date(a.tanggal || a.created_at || 0))
        .map(normalizeArtikel);
      setArticles(sorted);
    } else {
      setArticles(ARTICLES_FALLBACK);
    }
  }, []);

  // Sync hash URL → activeTag saat hash berubah (back/forward)
  useEffect(() => {
    const onHashChange = () => {
      const tag = window.location.hash.replace("#", "").trim();
      setActiveTag(tag);
      setPage(1);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const filteredArticles = activeTag
    ? articles.filter((a) => a.tags && a.tags.includes(activeTag))
    : articles;

  const totalPages = Math.max(1, Math.ceil(filteredArticles.length / PER_PAGE));
  const start = (page - 1) * PER_PAGE;
  const pageArts = filteredArticles.slice(start, start + PER_PAGE);
  const hero = pageArts[0];
  const rest = pageArts.slice(1);

  function handlePage(p) {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleTagClick(tag) {
    setActiveTag(tag);
    setPage(1);
    window.history.replaceState(null, "", tag ? `#${tag}` : window.location.pathname);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="min-h-screen bg-white font-sans antialiased">
      <style>{`
        .article-body p  { font-size:15px; line-height:2; color:#57534e; margin-bottom:1.5rem; }
        .article-body h3 { font-family:'Lora',serif; font-size:20px; font-weight:700; color:#1c1917; margin:2.5rem 0 1rem; }
        .article-body ul { padding-left:0; margin-bottom:1.5rem; }
        .article-body li { font-size:15px; line-height:1.8; color:#57534e; margin-bottom:6px; list-style:none; padding-left:1.5rem; position:relative; }
        .article-body li::before { content:''; position:absolute; left:2px; top:12px; width:4px; height:4px; border-radius:50%; background:#059669; }
        .article-body strong { font-weight:600; color:#1c1917; }
        .article-body em { font-style:italic; color:#374151; }
      `}</style>

      <Navbar activePage="blog" />

      {/* ── PAGE HEADER ── */}
      <div className="border-b border-stone-100">
        <div className="max-w-6xl mx-auto px-6 pt-10 pb-0">
          {/* breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-stone-400 mb-8">
            <Link to="/" className="hover:text-stone-600 transition-colors">Beranda</Link>
            <span className="text-stone-200">/</span>
            <span className="text-stone-600">Blog & Berita</span>
          </div>

          {/* Tag filter indicator */}
          {activeTag && (
            <div className="mb-6 flex items-center gap-3 flex-wrap">
              <span className="text-sm text-stone-500">Menampilkan artikel dengan tag:</span>
              <span className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold px-3 py-1 rounded-full">
                #{activeTag}
                <button onClick={() => handleTagClick("")}
                  className="text-emerald-500 hover:text-emerald-900 transition-colors font-bold leading-none" title="Hapus filter">
                  ×
                </button>
              </span>
              <span className="text-xs text-stone-400">{filteredArticles.length} artikel ditemukan</span>
            </div>
          )}

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10">
            <div className="max-w-xl">
              <p className="text-xs font-semibold tracking-widest uppercase text-emerald-700 mb-3">Blog & Berita</p>
              <h1 className="font-serif text-5xl md:text-6xl font-bold text-stone-900 leading-none tracking-tight">
                Kabar &amp;<br />
                <em className="not-italic text-emerald-800">Inspirasi</em>
              </h1>
            </div>
            <div className="md:text-right pb-1">
              <p className="text-sm text-stone-400 leading-relaxed max-w-xs md:ml-auto">
                Informasi terkini, cerita prestasi, dan panduan parenting islami dari Yayasan LPIH Malinau.
              </p>
              <p className="text-xs text-stone-300 mt-2">
                {filteredArticles.length} artikel{activeTag ? ` dengan tag #${activeTag}` : ""} · Halaman {page}/{totalPages}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6">
        {/* ── BLANK STATE ── */}
        {filteredArticles.length === 0 && (
          <div className="py-24 text-center">
            <div className="w-16 h-16 rounded-2xl bg-stone-50 border border-stone-100 flex items-center justify-center mx-auto mb-5">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.5">
                <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
              </svg>
            </div>
            <p className="font-serif text-2xl font-bold text-stone-300 mb-2">Tidak ada artikel dengan tag ini</p>
            <p className="text-sm text-stone-400 mb-6">
              Tidak ada artikel yang memiliki tag <strong className="text-stone-500">#{activeTag}</strong> saat ini.
            </p>
            <button onClick={() => handleTagClick("")}
              className="inline-flex items-center gap-2 bg-emerald-900 text-white text-sm font-semibold px-5 py-2.5 rounded-full hover:bg-emerald-800 transition-colors">
              ← Lihat semua artikel
            </button>
          </div>
        )}

        {/* ── HERO ARTIKEL ── */}
        {hero && (
          <div onClick={() => navigate(`/blog/${hero.slug}`)}
            className="group cursor-pointer py-12 md:py-16 border-b border-stone-100">
            <div className="grid md:grid-cols-[1fr_1.15fr] gap-8 md:gap-14 items-center">
              <div className="order-2 md:order-1 flex flex-col gap-5">
                <div className="flex items-center gap-3">
                  <CatBadge cat={hero.cat} />
                  {page === 1 && (
                    <span className="text-xs font-bold tracking-widest uppercase text-amber-600">— Terbaru</span>
                  )}
                </div>
                <h2 className="font-serif text-3xl md:text-4xl font-bold text-stone-900 leading-tight group-hover:text-emerald-900 transition-colors duration-300">
                  {hero.title}
                </h2>
                <p className="text-stone-500 text-sm leading-relaxed line-clamp-3 max-w-md">{hero.excerpt}</p>
                <div className="flex items-center gap-3 pt-1">
                  <div className="w-7 h-7 rounded-full bg-emerald-900 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {(hero.author || "A")[0]}
                  </div>
                  <span className="text-xs text-stone-500 font-medium">{hero.author}</span>
                  <span className="text-stone-200">·</span>
                  <span className="text-xs text-stone-400">{hero.date}</span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 group-hover:gap-3 transition-all duration-300 w-fit">
                  Baca artikel lengkap
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </span>
              </div>

              <div className="order-1 md:order-2 relative">
                <ImgPlaceholder idx={start} className="w-full rounded-2xl h-72 md:h-80" />
                <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm rounded-xl px-3 py-2 shadow-sm border border-stone-100">
                  <p className="text-xs font-semibold text-stone-700">{hero.date}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── GRID ARTIKEL ── */}
        {rest.length > 0 && (
          <div className="py-12 md:py-16">
            <div className="flex items-center gap-4 mb-10">
              <div className="h-px flex-1 bg-stone-100" />
              <span className="text-xs font-bold tracking-widest uppercase text-stone-300">Artikel Lainnya</span>
              <div className="h-px flex-1 bg-stone-100" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-12">
              {rest.map((a, i) => {
                const artIdx = start + 1 + i;
                const imgH = i % 3 === 0 ? "h-44" : i % 3 === 1 ? "h-52" : "h-40";
                const headingSize = i % 3 === 1 ? "text-lg" : "text-base";
                return (
                  <div key={a.slug} onClick={() => navigate(`/blog/${a.slug}`)}
                    className="group cursor-pointer flex flex-col gap-4">
                    <div className="relative overflow-hidden rounded-xl">
                      <ImgPlaceholder idx={artIdx} className={`w-full ${imgH} transition-transform duration-500 group-hover:scale-105`} />
                      <div className="absolute top-3 left-3">
                        <CatBadge cat={a.cat} />
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5 flex-1">
                      <p className="text-xs text-stone-400">{a.date}</p>
                      <h3 className={`font-serif font-bold text-stone-900 leading-snug group-hover:text-emerald-800 transition-colors line-clamp-2 ${headingSize}`}>
                        {a.title}
                      </h3>
                      <p className="text-xs text-stone-500 leading-relaxed line-clamp-2 flex-1">{a.excerpt}</p>
                      <div className="flex items-center justify-between pt-3 mt-auto border-t border-stone-50">
                        <span className="text-xs text-stone-400">{a.author}</span>
                        <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1 group-hover:underline underline-offset-2 transition-all">
                          Baca
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M5 12h14M12 5l7 7-7 7" />
                          </svg>
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <Pagination current={page} total={totalPages} onChange={handlePage} />
        <p className="text-center text-xs text-stone-300 mt-3 pb-16">{articles.length} artikel tersedia</p>
      </div>

      <Footer />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// BLOG DETAIL
// ══════════════════════════════════════════════════════════════════════════════
function BlogDetail({ slug }) {
  const navigate = useNavigate();
  const db = useDB();
  const [articles, setArticles] = useState([]);

  useEffect(() => {
    const dbArtikel = db.getAll("artikel");
    const published = dbArtikel.filter((a) => !a.status || a.status === "published");
    if (published.length > 0) {
      setArticles(published.map(normalizeArtikel));
    } else {
      setArticles(ARTICLES_FALLBACK);
    }
  }, []);

  const artIdx = articles.findIndex((a) => a.slug === slug);
  const article = artIdx >= 0 ? articles[artIdx] : ARTICLES_FALLBACK.find((a) => a.slug === slug) || ARTICLES_FALLBACK[0];
  const displayIdx = artIdx >= 0 ? artIdx : 0;

  const sameCat = articles.filter((a) => a.slug !== slug && a.cat === article.cat);
  const others  = articles.filter((a) => a.slug !== slug && a.cat !== article.cat);
  const related = [...sameCat, ...others].slice(0, 3);

  function handleTagClick(tag) {
    // Kembali ke index dengan hash tag — sama seperti perilaku asli
    window.history.replaceState(null, "", `#${tag}`);
    navigate("/blog");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="min-h-screen bg-white font-sans antialiased">
      <style>{`
        .article-body p  { font-size:15px; line-height:2; color:#57534e; margin-bottom:1.5rem; }
        .article-body h3 { font-family:'Lora',serif; font-size:20px; font-weight:700; color:#1c1917; margin:2.5rem 0 1rem; }
        .article-body ul { padding-left:0; margin-bottom:1.5rem; }
        .article-body li { font-size:15px; line-height:1.8; color:#57534e; margin-bottom:6px; list-style:none; padding-left:1.5rem; position:relative; }
        .article-body li::before { content:''; position:absolute; left:2px; top:12px; width:4px; height:4px; border-radius:50%; background:#059669; }
        .article-body strong { font-weight:600; color:#1c1917; }
        .article-body em { font-style:italic; color:#374151; }
      `}</style>

      <Navbar activePage="blog" />

      {/* ── HERO FULL-WIDTH ── */}
      <div className="relative w-full h-64 md:h-96 overflow-hidden">
        <ImgPlaceholder idx={displayIdx} className="w-full h-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
        <div className="absolute top-6 left-6">
          <CatBadge cat={article.cat} size="md" />
        </div>
      </div>

      {/* ── CONTENT ── */}
      <div className="max-w-6xl mx-auto px-6 py-10 md:py-14">
        <div className="grid md:grid-cols-[1fr_280px] gap-12 md:gap-16 items-start">
          {/* artikel */}
          <article>
            <div className="flex items-center gap-2 text-xs text-stone-400 mb-8">
              <Link to="/" className="hover:text-stone-600 transition-colors">Beranda</Link>
              <span className="text-stone-200">/</span>
              <Link to="/blog" className="hover:text-stone-600 transition-colors">Blog</Link>
              <span className="text-stone-200">/</span>
              <span className="text-stone-500 line-clamp-1 max-w-[180px]">{article.title}</span>
            </div>

            <h1 className="font-serif text-3xl md:text-[2.6rem] font-bold text-stone-900 leading-tight md:leading-snug mb-6">
              {article.title}
            </h1>

            <div className="flex items-center gap-4 pb-8 mb-8 border-b border-stone-100">
              <div className="w-10 h-10 rounded-full bg-emerald-900 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                {(article.author || "A").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-semibold text-stone-900">{article.author}</p>
                <p className="text-xs text-stone-400 mt-0.5">{article.date}</p>
              </div>
              <div className="ml-auto">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(article.title)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-stone-400 hover:text-stone-700 border border-stone-200 hover:border-stone-300 px-3 py-2 rounded-lg transition-all"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="#25d366">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12 0C5.373 0 0 5.373 0 12c0 2.117.554 4.103 1.523 5.83L.057 23.928a.5.5 0 00.61.612l6.131-1.457A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" />
                  </svg>
                  Bagikan
                </a>
              </div>
            </div>

            <div className="article-body" dangerouslySetInnerHTML={{ __html: article.content }} />

            {/* TAGS */}
            {article.tags && article.tags.length > 0 && (
              <div className="mt-10 pt-8 border-t border-stone-100">
                <p className="text-xs font-semibold tracking-widest uppercase text-stone-300 mb-4">Tag</p>
                <div className="flex flex-wrap gap-2">
                  {article.tags.map((tag) => (
                    <button key={tag} onClick={() => handleTagClick(tag)}
                      className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 hover:border-emerald-200 px-3 py-1.5 rounded-full transition-all">
                      <span className="text-emerald-400 font-bold">#</span>
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-10 pt-8 border-t border-stone-100">
              <Link to="/blog"
                className="inline-flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-stone-900 transition-colors">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
                Kembali ke Blog
              </Link>
            </div>
          </article>

          {/* sidebar */}
          <aside className="space-y-10 md:sticky md:top-24">
            <div>
              <p className="text-xs font-bold tracking-widest uppercase text-stone-300 mb-6">Baca Juga</p>
              <div className="flex flex-col">
                {related.map((a, i) => {
                  const rIdx = articles.findIndex((x) => x.slug === a.slug);
                  return (
                    <div key={a.slug} onClick={() => navigate(`/blog/${a.slug}`)}
                      className={`group cursor-pointer flex gap-4 py-4 ${i < related.length - 1 ? "border-b border-stone-100" : ""}`}>
                      <ImgPlaceholder idx={rIdx >= 0 ? rIdx : i} className="w-16 h-16 rounded-xl flex-shrink-0" />
                      <div className="min-w-0">
                        <CatBadge cat={a.cat} />
                        <h4 className="text-sm font-semibold text-stone-900 leading-snug mt-1.5 line-clamp-2 group-hover:text-emerald-800 transition-colors">
                          {a.title}
                        </h4>
                        <p className="text-xs text-stone-400 mt-1">{a.date}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CTA PPDB */}
            <div className="relative overflow-hidden rounded-2xl bg-emerald-950 p-6">
              <div className="absolute top-0 right-0 w-28 h-28 rounded-full bg-emerald-800/30 -translate-y-6 translate-x-6" />
              <div className="relative z-10">
                <p className="text-xs font-bold tracking-widest uppercase text-emerald-500 mb-3">Penerimaan Siswa Baru</p>
                <p className="font-serif text-xl font-bold text-white leading-snug mb-2">Tertarik<br />bergabung?</p>
                <p className="text-stone-400 text-xs leading-relaxed mb-5">Daftarkan putra/putri Anda di LPIH Malinau sekarang.</p>
                <Link to="/ppdb"
                  className="block text-center bg-amber-400 text-stone-900 text-sm font-bold py-3 rounded-xl hover:bg-amber-300 transition-colors">
                  Daftar PPDB →
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <Footer />
    </div>
  );
}

// ── Main export — routing via react-router useParams ─────────────────────────
export default function BlogPage() {
  const { slug } = useParams();

  if (slug) {
    return <BlogDetail slug={slug} />;
  }
  return <BlogIndex />;
}
