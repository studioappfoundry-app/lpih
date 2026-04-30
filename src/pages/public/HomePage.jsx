import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import Navbar from "../../components/shared/Navbar";
import Footer from "../../components/shared/Footer";
import useDB from "../../hooks/useDB";

// ── tiny carousel ─────────────────────────────────────────────────────────────
function Carousel({ children, perView = 3, gap = 24 }) {
  const [idx, setIdx] = useState(0);
  const [activePerView, setActivePerView] = useState(perView);

  // Responsive: mobile=1, tablet=2 (max perView), desktop=perView
  useEffect(() => {
    function updatePerView() {
      const w = window.innerWidth;
      if (w < 768) setActivePerView(1);
      else if (w < 1024) setActivePerView(Math.min(2, perView));
      else setActivePerView(perView);
    }
    updatePerView();
    window.addEventListener("resize", updatePerView);
    return () => window.removeEventListener("resize", updatePerView);
  }, [perView]);

  const total = children.length;
  const max = Math.max(0, total - activePerView);
  const prev = () => setIdx((i) => Math.max(0, i - 1));
  const next = () => setIdx((i) => Math.min(max, i + 1));
  useEffect(() => {
    setIdx((i) => Math.min(i, max));
  }, [max]);
  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i >= max ? 0 : i + 1)), 5000);
    return () => clearInterval(t);
  }, [max]);
  return (
    <div className="relative">
      <div className="overflow-hidden">
        <div
          className="flex transition-transform duration-500 ease-in-out"
          style={{
            transform: `translateX(calc(-${idx * (100 / activePerView)}% - ${(idx * gap) / activePerView}px))`,
            gap,
          }}
        >
          {children.map((child, i) => (
            <div
              key={i}
              style={{
                minWidth: `calc(${100 / activePerView}% - ${(gap * (activePerView - 1)) / activePerView}px)`,
              }}
            >
              {child}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-center mt-6">
        <div className="flex gap-2">
          {Array.from({ length: max + 1 }).map((_, i) => (
            <button
              key={i}
              onClick={() => setIdx(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === idx ? "w-8 bg-emerald-800" : "w-1.5 bg-stone-200"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
function pencarian(data, sumber, val) {
  return sumber.find((s) => s[val] === data);
}
// ── static data (tidak dari DB — data struktural UI) ──────────────────────────
const SCHOOLS = [
  {
    level: "TK",
    name: "TK Islam Terpadu",
    range: "Usia 4–6 Tahun",
    desc: "Fondasi karakter islami dan kecerdasan dasar dalam suasana bermain yang bermakna.",
    color: "bg-emerald-50",
    accent: "text-emerald-700",
    border: "border-emerald-100",
  },
  {
    level: "SD",
    name: "SD Integral Malinau",
    range: "Kelas 1–6",
    desc: "Full day school berbasis Islam terpadu dengan program tahfidz dan kurikulum merdeka.",
    color: "bg-sky-50",
    accent: "text-sky-700",
    border: "border-sky-100",
  },
  {
    level: "SMP",
    name: "SMP IT Al-Hikmah",
    range: "Kelas 7–9",
    desc: "Tahfidz intensif, pembinaan prestasi akademik, dan pengembangan potensi diri menyeluruh.",
    color: "bg-amber-50",
    accent: "text-amber-700",
    border: "border-amber-100",
  },
  {
    level: "SMA",
    name: "SMA IT Malinau",
    range: "Kelas 10–12",
    desc: "Jurusan IPA & IPS, program tahfidz, dan bimbingan menuju perguruan tinggi negeri.",
    color: "bg-violet-50",
    accent: "text-violet-700",
    border: "border-violet-100",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Isi Formulir Online",
    desc: "Lengkapi data diri calon siswa melalui halaman PPDB",
  },
  {
    n: "02",
    title: "Verifikasi via WhatsApp",
    desc: "Tim kami menghubungi untuk konfirmasi dan jadwal seleksi",
  },
  {
    n: "03",
    title: "Daftar Ulang",
    desc: "Hasil seleksi diumumkan, siswa resmi terdaftar",
  },
];

const KEUNIKAN = [
  {
    title: "Program Tahfidz Quran",
    desc: "Hafalan Al-Quran terintegrasi dalam kurikulum harian setiap jenjang pendidikan.",
  },
  {
    title: "Kurikulum Terpadu",
    desc: "Kurikulum Merdeka dipadukan dengan muatan keislaman yang komprehensif dan aplikatif.",
  },
  {
    title: "Full Day School",
    desc: "Siswa terbimbing optimal sepanjang hari dalam lingkungan yang islami dan kondusif.",
  },
  {
    title: "Tenaga Pendidik Terlatih",
    desc: "Guru berpengalaman, tersertifikasi, dan berdedikasi penuh dalam mendidik generasi.",
  },
  {
    title: "Lingkungan Aman Terpadu",
    desc: "Satu kawasan terpadu yang aman, nyaman, dan mendukung tumbuh kembang anak.",
  },
  {
    title: "Prestasi Berkelanjutan",
    desc: "Ratusan prestasi di bidang sains, seni, dan olahraga tingkat kabupaten hingga nasional.",
  },
];

// ── sub-components ────────────────────────────────────────────────────────────

function Tag({ children }) {
  return (
    <span className="inline-block text-xs font-semibold tracking-widest uppercase text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full mb-4">
      {children}
    </span>
  );
}

function SectionTitle({ children, light }) {
  return (
    <h2
      className={`font-serif text-3xl leading-snug font-bold ${light ? "text-white" : "text-stone-900"} mb-3`}
    >
      {children}
    </h2>
  );
}
function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "") // hapus karakter aneh
    .replace(/\s+/g, "-") // spasi jadi -
    .replace(/-+/g, "-"); // rapikan --
}
function SchoolCard({ s }) {
  return (
    <Link to={`/sekolah/${slugify(s.nama)}`}>
      <div
        className={`group rounded-2xl border ${s.border} ${s.color} p-6 flex flex-col gap-4 hover:-translate-y-1 transition-transform duration-300 cursor-pointer`}
      >
        <div className="flex items-start justify-between">
          <span
            className={`text-xs font-bold tracking-widest uppercase ${s.accent} ${s.color} px-3 py-1 rounded-full border ${s.border}`}
          >
            {s.jenjang}
          </span>
          <svg
            className={`w-4 h-4 ${s.accent} opacity-0 group-hover:opacity-100 transition-opacity`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M7 17L17 7M17 7H7M17 7v10" />
          </svg>
        </div>
        <div>
          <h3 className="font-semibold text-stone-900 text-base mb-1">
            {s.nama}
          </h3>
          <p
            className="text-sm text-stone-500 leading-relaxed line-clamp-3"
            dangerouslySetInnerHTML={{ __html: s.deskripsi }}
          />
        </div>
      </div>
    </Link>
  );
}

function ArticleCard({ a, big }) {
  return big ? (
    <div className="group cursor-pointer h-full">
      <div className="h-56 rounded-2xl bg-emerald-900 mb-4 relative overflow-hidden flex items-end p-5">
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/80 via-transparent to-transparent" />
        <span className="relative z-10 text-xs font-bold tracking-widest uppercase text-emerald-300 border border-emerald-600 px-3 py-1 rounded-full">
          {a.cat}
        </span>
      </div>
      <p className="text-xs text-stone-400 mb-2">{a.date}</p>
      <h3 className="font-serif text-xl font-bold text-stone-900 leading-snug mb-2 group-hover:text-emerald-800 transition-colors">
        {a.title}
      </h3>
      <p className="text-sm text-stone-500 leading-relaxed mb-4 line-clamp-3">
        {a.desc}
      </p>
      <Link
        to={a.slug ? `/blog/${a.slug}` : "/blog"}
        className="text-sm font-semibold text-emerald-700 inline-flex items-center gap-1 group-hover:gap-2 transition-all"
      >
        Baca selanjutnya
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </Link>
    </div>
  ) : (
    <div className="group cursor-pointer">
      <div className="h-36 rounded-xl bg-emerald-900 mb-3 relative overflow-hidden flex items-end p-4">
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/80 via-transparent to-transparent" />
        <span className="relative z-10 text-xs font-bold tracking-widest uppercase text-emerald-300 border border-emerald-600 px-2 py-0.5 rounded-full">
          {a.cat}
        </span>
      </div>
      <p className="text-xs text-stone-400 mb-1.5">{a.date}</p>
      <h4 className="font-semibold text-stone-900 text-sm leading-snug mb-2 line-clamp-2 group-hover:text-emerald-800 transition-colors">
        {a.title}
      </h4>
      <p className="text-xs text-stone-500 leading-relaxed line-clamp-2 mb-3">
        {a.desc}
      </p>
      <Link
        to={a.slug ? `/blog/${a.slug}` : "/blog"}
        className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1 group-hover:gap-1.5 transition-all"
      >
        Baca selanjutnya{" "}
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </Link>
    </div>
  );
}

function TestiCard({ t, s }) {
  const pencarian = s.find((k) => k.id === t.sekolah_id);
  return (
    <div className="bg-white border border-stone-100 rounded-2xl p-6 h-full flex flex-col gap-4">
      <div className="flex gap-0.5">
        {[...Array(5)].map((_, i) => (
          <span key={i} className="text-amber-400 text-sm">
            ★
          </span>
        ))}
      </div>
      <p className="text-sm text-stone-600 leading-relaxed italic flex-1">
        "{t.ulasan || t.teks || t.text}"
      </p>
      <div className="flex items-center gap-3 pt-2 border-t border-stone-50">
        <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold flex-shrink-0">
          {(t.nama || t.name || "")
            .split(" ")
            .map((w) => w[0])
            .slice(0, 2)
            .join("")
            .toUpperCase() || t.init}
        </div>
        <div>
          <p className="text-sm font-semibold text-stone-900">{t.nama}</p>
          <p className="text-xs text-stone-400">
            Wali Murid {pencarian?.nama || ""}
          </p>
        </div>
      </div>
    </div>
  );
}

function ProfilTabs() {
  const [active, setActive] = useState("sejarah");
  const tabs = [
    { id: "sejarah", label: "Sejarah" },
    { id: "visi", label: "Visi & Misi" },
    { id: "nilai", label: "Nilai" },
  ];
  return (
    <div>
      <div className="flex gap-1 bg-stone-100 p-1 rounded-xl w-fit mb-6">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActive(t.id)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
              active === t.id
                ? "bg-white text-emerald-800 shadow-sm"
                : "text-stone-500 hover:text-stone-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {active === "sejarah" && (
        <div className="space-y-3">
          <p className="text-sm text-stone-600 leading-relaxed">
            Yayasan LPIH Malinau didirikan pada 2008 dengan semangat
            menghadirkan pendidikan Islam terpadu berkualitas di Kabupaten
            Malinau, Kalimantan Utara.
          </p>
          <p className="text-sm text-stone-600 leading-relaxed">
            Kini mengelola 4 unit sekolah dari jenjang TK hingga SMA, dipercaya
            oleh ratusan keluarga Muslim di Malinau.
          </p>
          <div className="flex gap-8 pt-4">
            {[
              ["4", "Unit Sekolah"],
              ["850+", "Siswa Aktif"],
              ["60+", "Tenaga Didik"],
            ].map(([n, l]) => (
              <div key={l}>
                <p className="font-serif text-2xl font-bold text-emerald-800">
                  {n}
                </p>
                <p className="text-xs text-stone-400 font-medium">{l}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      {active === "visi" && (
        <div className="space-y-4">
          {[
            [
              "Visi",
              "Menjadi lembaga pendidikan Islam terpadu terbaik di Kalimantan Utara yang melahirkan generasi Qurani berprestasi.",
            ],
            [
              "Misi 1",
              "Menyelenggarakan pendidikan berbasis nilai Islam terintegrasi dengan Kurikulum Merdeka.",
            ],
            [
              "Misi 2",
              "Membentuk karakter siswa yang berakhlak mulia, mandiri, dan berdaya saing global.",
            ],
          ].map(([label, text]) => (
            <div key={label} className="flex gap-3">
              <span className="text-xs font-bold text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full h-fit mt-0.5 whitespace-nowrap">
                {label}
              </span>
              <p className="text-sm text-stone-600 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      )}
      {active === "nilai" && (
        <div className="space-y-3">
          {[
            [
              "Integritas",
              "Jujur, amanah, dan bertanggung jawab dalam setiap tindakan.",
            ],
            [
              "Kolaborasi",
              "Sinergi antara sekolah, orang tua, dan masyarakat.",
            ],
            [
              "Inovasi",
              "Terus berkembang mengikuti zaman tanpa meninggalkan nilai Islam.",
            ],
          ].map(([title, desc]) => (
            <div
              key={title}
              className="flex gap-3 p-3 rounded-xl bg-stone-50 border border-stone-100"
            >
              <div className="w-1.5 h-full min-h-[2.5rem] rounded-full bg-emerald-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-stone-900">{title}</p>
                <p className="text-xs text-stone-500 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StarRating({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          onClick={() => onChange(i)}
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(0)}
          className={`text-2xl transition-colors ${i <= (hover || value) ? "text-amber-400" : "text-stone-200"}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

// ── main page ─────────────────────────────────────────────────────────────────
export default function HomePage() {
  const db = useDB();
  const location = useLocation();

  // Scroll ke #profil saat navigate dari halaman lain via /#profil
  useEffect(() => {
    if (location.hash === "#profil") {
      // Slight delay agar DOM sudah render
      const t = setTimeout(() => {
        document
          .getElementById("profil")
          ?.scrollIntoView({ behavior: "smooth" });
      }, 100);
      return () => clearTimeout(t);
    }
  }, [location.hash]);

  // ── data dari DB ────────────────────────────────────────────────────────────
  const [testimonials, setTestimonials] = useState([]);
  const [artikelList, setArtikelList] = useState([]);
  const [settings, setSettings] = useState({});
  const [schools, setSchools] = useState([]);

  // ── form ulasan ─────────────────────────────────────────────────────────────
  const [formNama, setFormNama] = useState("");
  const [formSekolah, setFormSekolah] = useState("");
  const [formRating, setFormRating] = useState(0);
  const [formUlasan, setFormUlasan] = useState("");
  const [formSent, setFormSent] = useState(false);

  const SCHOOL_STYLES = {
    TK: {
      color: "bg-emerald-50",
      accent: "text-emerald-700",
      border: "border-emerald-100",
    },
    SD: {
      color: "bg-sky-50",
      accent: "text-sky-700",
      border: "border-sky-100",
    },
    SMP: {
      color: "bg-amber-50",
      accent: "text-amber-700",
      border: "border-amber-100",
    },
    SMA: {
      color: "bg-violet-50",
      accent: "text-violet-700",
      border: "border-violet-100",
    },
  };

  useEffect(() => {
    // Testimoni yang sudah disetujui (status: 'approved' atau tanpa status = tampilkan)
    const allTestimoni = db.getAll("testimoni");
    const approved = allTestimoni.filter(
      (t) => !t.status || t.status === "approved",
    );
    setTestimonials(approved);

    // Artikel: ambil 4 terbaru (published)
    const allArtikel = db.getAll("artikel");
    const published = allArtikel
      .filter((a) => !a.status || a.status === "published")
      .sort(
        (a, b) =>
          new Date(b.tanggal || b.created_at || 0) -
          new Date(a.tanggal || a.created_at || 0),
      )
      .slice(0, 4);
    setArtikelList(published);

    // Settings (untuk info PPDB aktif dll)
    const s = db.getSettings();
    setSettings(s);

    const sekolah = db.getAll("sekolah");
    const sorted = sekolah.sort((a, b) => a.id - b.id);
    const withStyle = sorted.map((s) => ({
      ...s,
      ...(SCHOOL_STYLES[s.jenjang] || {}),
    }));

    setSchools(withStyle);
  }, []);

  // Tentukan artikel yang akan ditampilkan
  const artikelUtama = artikelList[0]
    ? {
        cat: artikelList[0].kategori || "Artikel",
        date: artikelList[0].tanggal || "",
        title: artikelList[0].judul,
        desc:
          artikelList[0].ringkasan ||
          artikelList[0].konten?.replace(/<[^>]*>/g, "").slice(0, 200),
        slug: artikelList[0].slug,
      }
    : null;

  const artikelSide =
    artikelList.length > 1
      ? artikelList.slice(1, 4).map((a) => ({
          cat: a.kategori || "Artikel",
          title: a.judul,
          date: a.tanggal || "",
          slug: a.slug,
        }))
      : [];

  const artikelCarousel =
    artikelList.length > 0
      ? artikelList.map((a) => ({
          cat: a.kategori || "Artikel",
          title: a.judul,
          date: a.tanggal || "",
          desc: a.ringkasan || a.konten?.replace(/<[^>]*>/g, "").slice(0, 150),
          slug: a.slug,
        }))
      : [];

  const displayTestimonials = testimonials;

  // PPDB info dari settings
  const spmbAktif = settings.spmb_aktif !== false; // default aktif
  const spmbTanggal = settings.spmb_tanggal || "1 April – 30 Juni 2026";
  const spmbTA = settings.spmb_ta || "2026/2027";

  // ── submit ulasan ────────────────────────────────────────────────────────────
  const handleSubmitUlasan = () => {
    if (!formNama.trim() || !formUlasan.trim() || formRating === 0) return;
    const selected = schools.find((s) => s.id === formSekolah);
    const newTestimoni = {
      id: db.generateId("t"),
      nama: formNama.trim(),
      sekolah_id: selected?.id || null,
      ulasan: formUlasan.trim(),
      rating: formRating,
      status: "pending", // menunggu persetujuan admin
      created_at: new Date().toISOString(),
    };
    db.insert("testimoni", newTestimoni);
    setFormNama("");
    setFormSekolah("");
    setFormRating(0);
    setFormUlasan("");
    setFormSent(true);
    setTimeout(() => setFormSent(false), 4000);
  };

  return (
    <div className="min-h-screen bg-white font-sans antialiased">
      {/* ── NAVBAR ── */}
      <Navbar activePage="home" />

      {/* ── HERO ── */}
      <section className="bg-emerald-950 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 50%, #6ee7a0 0%, transparent 50%), radial-gradient(circle at 80% 20%, #fbbf24 0%, transparent 40%)",
          }}
        />
        <div
          className="absolute top-0 right-0 w-1/3 h-full opacity-5"
          style={{
            backgroundImage:
              "repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 0, transparent 50%)",
            backgroundSize: "20px 20px",
          }}
        />
        <div className="max-w-6xl mx-auto px-6 py-20 md:py-28 relative z-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 border border-emerald-700/50 text-emerald-400 text-xs font-medium px-4 py-1.5 rounded-full mb-8 tracking-wide">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Yayasan Pendidikan Islam Terpadu — Malinau
            </div>
            <h1 className="font-serif text-4xl md:text-5xl font-bold text-white leading-tight mb-6">
              Tumbuh dalam <em className="text-emerald-400 not-italic">Ilmu</em>
              ,<br />
              Kokoh dalam Akhlak
            </h1>
            <p className="text-stone-400 text-base leading-relaxed mb-10 max-w-lg">
              Mendidik generasi Muslim yang cerdas dan berkarakter mulia — dari
              TK hingga SMA di Kabupaten Malinau, Kalimantan Utara.
            </p>
            <div className="flex flex-wrap gap-3 mb-12">
              <Link
                to="/ppdb"
                className="bg-emerald-500 text-white text-sm font-semibold px-7 py-3 rounded-full hover:bg-emerald-400 transition-colors"
              >
                Daftar PPDB Sekarang
              </Link>
              <a
                href="#profil"
                className="border border-white/20 text-white text-sm font-medium px-7 py-3 rounded-full hover:bg-white/5 transition-colors"
              >
                Kenali Kami
              </a>
            </div>
            {/* SPMB Bar */}
            {spmbAktif && (
              <div className="inline-flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl px-5 py-4">
                <span className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0 animate-pulse" />
                <div>
                  <p className="text-stone-400 text-xs mb-0.5">
                    Pendaftaran Dibuka
                  </p>
                  <p className="text-white text-sm font-semibold">
                    PPDB / SPMB {spmbTA}
                  </p>
                </div>
                <Link
                  to="/ppdb"
                  className="ml-2 bg-amber-400 text-stone-900 text-xs font-bold px-4 py-2 rounded-full whitespace-nowrap hover:bg-amber-300 transition-colors"
                >
                  Daftar Kini
                </Link>
              </div>
            )}
          </div>
        </div>
        {/* stat strip */}
        <div className="border-t border-white/5 bg-white/3">
          <div className="max-w-6xl mx-auto px-6 py-5 flex flex-wrap gap-10">
            {[
              ["4", "Unit Sekolah"],
              ["850+", "Siswa Aktif"],
              ["60+", "Tenaga Didik"],
              ["15+", "Tahun Berdiri"],
            ].map(([n, l]) => (
              <div key={l} className="flex items-center gap-3 flex-shrink-0">
                <span className="font-serif text-2xl font-bold text-white">
                  {n}
                </span>
                <span className="text-stone-500 text-xs leading-tight max-w-[60px]">
                  {l}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PROFIL ── */}
      <section id="profil" className="py-20 md:py-28">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <div className="aspect-[4/3] rounded-3xl bg-emerald-50 border border-emerald-100 relative overflow-hidden flex items-center justify-center">
                <svg
                  width="80"
                  height="80"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#6ee7a0"
                  strokeWidth="1"
                  opacity="0.4"
                >
                  <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                </svg>
                <div className="absolute bottom-4 right-4 bg-amber-400 rounded-2xl px-5 py-3 shadow-lg">
                  <p className="font-serif text-2xl font-bold text-stone-900">
                    2008
                  </p>
                  <p className="text-xs font-semibold text-stone-600">
                    Berdiri Sejak
                  </p>
                </div>
              </div>
            </div>
            <div>
              <Tag>Profil Lembaga</Tag>
              <SectionTitle>
                Mengenal Yayasan
                <br />
                LPIH Malinau
              </SectionTitle>
              <ProfilTabs />
            </div>
          </div>
        </div>
      </section>

      {/* ── KEUNIKAN ── */}
      <section className="bg-emerald-950 py-20 md:py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <Tag>Keunggulan Kami</Tag>
              <h2 className="font-serif text-3xl font-bold text-white leading-snug">
                Mengapa Memilih
                <br />
                LPIH Malinau?
              </h2>
            </div>
            <p className="text-stone-500 text-sm leading-relaxed max-w-xs">
              Bukan sekadar sekolah biasa — kami memadukan ilmu dan nilai Islam
              dalam setiap aspek.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {KEUNIKAN.map((k, i) => (
              <div
                key={i}
                className="group p-5 rounded-2xl border border-white/5 bg-white/3 hover:bg-white/6 hover:border-emerald-700/40 transition-all duration-300 cursor-default"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-900 border border-emerald-800 flex items-center justify-center mb-4">
                  <span className="text-emerald-400 font-mono text-xs font-bold">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-white mb-2 leading-snug">
                  {k.title}
                </h3>
                <p className="text-xs text-stone-500 leading-relaxed">
                  {k.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ARTIKEL TERBARU ── */}
      <section id="blog" className="py-20 md:py-28 bg-stone-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-end justify-between mb-10">
            <div>
              <Tag>Blog & Berita</Tag>
              <SectionTitle>Artikel Terbaru</SectionTitle>
            </div>
            <Link
              to="/blog"
              className="text-sm font-semibold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 transition-colors"
            >
              Lihat Semua
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          {/* 2 kolom: artikel utama | 3 artikel side */}
          <div className="flex flex-col md:flex-row gap-8 mb-10">
            {/* Artikel utama */}
            <div className="md:w-1/2">
              {artikelUtama ? (
                <ArticleCard big a={artikelUtama} />
              ) : (
                <div className="text-sm text-stone-400">
                  Belum ada artikel dipublikasikan.
                </div>
              )}
            </div>

            {/* 3 artikel side */}
            <div className="md:w-1/2 flex flex-col gap-5 justify-between">
              {artikelSide.length > 0 ? (
                artikelSide.map((a, i) => (
                  <Link
                    key={i}
                    to={a.slug ? `/blog/${a.slug}` : "/blog"}
                    className="group flex gap-4 cursor-pointer p-4 rounded-xl hover:bg-white border border-transparent hover:border-stone-100 transition-all"
                  >
                    <div className="w-20 h-20 flex-shrink-0 rounded-xl bg-emerald-900/10 flex items-center justify-center">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#6ee7a0"
                        strokeWidth="1.5"
                      >
                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                        <path d="M14 2v6h6M16 13H8" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold tracking-wide uppercase text-emerald-700">
                        {a.cat}
                      </span>
                      <h4 className="text-sm font-semibold text-stone-900 leading-snug mt-0.5 mb-1 line-clamp-2 group-hover:text-emerald-800 transition-colors">
                        {a.title}
                      </h4>
                      <span className="text-xs text-stone-400">{a.date}</span>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="text-sm text-stone-400">
                  Belum ada artikel lainnya.
                </div>
              )}
            </div>
          </div>

          {/* Carousel 4 artikel */}
          {artikelCarousel.length >= 3 && (
            <Carousel perView={3} gap={20}>
              {artikelCarousel.map((a, i) => (
                <ArticleCard key={i} a={a} />
              ))}
            </Carousel>
          )}
        </div>
      </section>

      {/* ── SEKOLAH ── */}
      <section id="sekolah" className="py-20 md:py-28 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-end justify-between mb-10">
            <div>
              <Tag>Unit Sekolah</Tag>
              <SectionTitle>Jenjang Pendidikan</SectionTitle>
              <p className="text-stone-500 text-sm max-w-sm">
                Dari TK hingga SMA — satu naungan, satu standar Islam terpadu.
              </p>
            </div>
            <Link
              to="/sekolah"
              className="text-sm font-semibold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 transition-colors"
            >
              Lihat Semua
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* {console.log(schools), console.log(SCHOOLS)} */}
            {schools.length > 0 ? (
              schools.map((s, i) => <SchoolCard key={s.id || i} s={s} />)
            ) : (
              <div className="col-span-2 md:col-span-4 text-center text-sm text-stone-400">
                Belum ada data sekolah.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── SPMB / PPDB ── */}
      <section
        id="ppdb"
        className="py-20 md:py-24 bg-stone-50 border-y border-stone-100"
      >
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <Tag>Penerimaan Siswa Baru</Tag>
              <SectionTitle>
                Bergabung Bersama
                <br />
                Kami di {spmbTA}
              </SectionTitle>
              <p className="text-stone-500 text-sm leading-relaxed mb-8">
                Daftarkan putra/putri Anda melalui satu pintu pendaftaran
                yayasan. Mudah, cepat, dan transparan.
              </p>
              <div className="space-y-4">
                {STEPS.map((s, i) => (
                  <div key={i} className="flex gap-4 items-start">
                    <span className="font-serif text-2xl font-bold text-stone-200 leading-none flex-shrink-0 w-8">
                      {s.n}
                    </span>
                    <div className="pt-0.5">
                      <p className="text-sm font-semibold text-stone-900 mb-0.5">
                        {s.title}
                      </p>
                      <p className="text-xs text-stone-500">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-emerald-950 rounded-3xl p-8 md:p-10 text-center">
              <div className="inline-block border border-amber-500/30 text-amber-400 text-xs font-medium px-4 py-1.5 rounded-full mb-6">
                Pendaftaran: {spmbTanggal}
              </div>
              <h3 className="font-serif text-2xl font-bold text-white leading-snug mb-3">
                Daftar Sekarang,
                <br />
                Masa Depan Cerah
                <br />
                Dimulai di Sini
              </h3>
              <p className="text-stone-400 text-sm mb-8">
                Kuota terbatas — segera daftarkan sebelum penuh!
              </p>
              <Link
                to="/ppdb"
                className="block bg-amber-400 text-stone-900 text-sm font-bold py-3.5 rounded-2xl hover:bg-amber-300 transition-colors"
              >
                Mulai Pendaftaran →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONI ── */}
      <section className="py-20 md:py-28 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <Tag>Testimoni</Tag>
            <SectionTitle>Kata Orang Tua Siswa</SectionTitle>
            <p className="text-stone-500 text-sm">
              Kepercayaan ribuan keluarga adalah motivasi terbesar kami.
            </p>
          </div>
          {displayTestimonials.length > 0 ? (
            displayTestimonials.length >= 3 ? (
              <Carousel perView={3} gap={20}>
                {displayTestimonials.map((t, i) => (
                  <TestiCard key={t.id || i} t={t} s={schools} />
                ))}
              </Carousel>
            ) : (
              <div className="grid md:grid-cols-3 gap-5">
                {displayTestimonials.map((t, i) => (
                  <TestiCard key={t.id || i} t={t} s={schools} />
                ))}
              </div>
            )
          ) : (
            <div className="text-center text-sm text-stone-400">
              Belum ada ulasan dari orang tua.
            </div>
          )}
        </div>
      </section>

      {/* ── FORM ULASAN ── */}
      <section className="py-20 md:py-24 bg-stone-50 border-t border-stone-100">
        <div className="max-w-xl mx-auto px-6">
          <div className="text-center mb-8">
            <Tag>Bagikan Pengalaman</Tag>
            <SectionTitle>Tulis Ulasan Anda</SectionTitle>
            <p className="text-stone-500 text-sm">
              Ulasan Anda sangat berarti bagi kami dan calon wali murid lainnya.
            </p>
          </div>
          <div className="bg-white rounded-3xl border border-stone-100 p-8 space-y-5">
            {formSent ? (
              <div className="py-8 text-center">
                <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#059669"
                    strokeWidth="2"
                  >
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                </div>
                <p className="font-semibold text-stone-900 mb-1">
                  Terima kasih atas ulasan Anda!
                </p>
                <p className="text-sm text-stone-500">
                  Ulasan akan ditampilkan setelah mendapat persetujuan admin.
                </p>
              </div>
            ) : (
              <>
                <div>
                  <label className="text-xs font-semibold text-stone-700 block mb-2">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    placeholder="Nama Anda"
                    value={formNama}
                    onChange={(e) => setFormNama(e.target.value)}
                    className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm text-stone-800 outline-none focus:border-emerald-400 transition-colors bg-stone-50"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-stone-700 block mb-2">
                    Sekolah
                  </label>
                  <select
                    value={formSekolah}
                    onChange={(e) => {
                      const value = e.target.value;
                      setFormSekolah(value);
                      console.log("Dipilih:", value);
                    }}
                    className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm text-stone-600 outline-none focus:border-emerald-400 transition-colors bg-stone-50"
                  >
                    <option value="">Pilih sekolah...</option>
                    {schools.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nama}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-stone-700 block mb-2">
                    Penilaian
                  </label>
                  <StarRating value={formRating} onChange={setFormRating} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-stone-700 block mb-2">
                    Ulasan
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Ceritakan pengalaman Anda bersama LPIH Malinau..."
                    value={formUlasan}
                    onChange={(e) => setFormUlasan(e.target.value)}
                    className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm text-stone-800 outline-none focus:border-emerald-400 transition-colors resize-none bg-stone-50"
                  />
                </div>
                <button
                  onClick={handleSubmitUlasan}
                  disabled={
                    !formNama.trim() || !formUlasan.trim() || formRating === 0
                  }
                  className="w-full bg-emerald-900 text-white text-sm font-semibold py-3.5 rounded-xl hover:bg-emerald-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Kirim Ulasan
                </button>
                <p className="text-center text-xs text-stone-400">
                  Ulasan akan ditampilkan setelah mendapat persetujuan admin.
                </p>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <Footer />
    </div>
  );
}
