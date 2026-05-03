import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import useAdminAuth from "../../hooks/useAdminAuth";
import useBackupRestore from "../../hooks/useBackupRestore";
import Modal from "../../components/ui/Modal";
import { useToast } from "../../components/ui/Toast";
import useDB from "../../hooks/useDB";

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const MOCK_ADMIN = {
  role: "superadmin",
  nama: "Super Admin LPIH",
  sekolah_id: null,
};
const isSA = MOCK_ADMIN.role === "superadmin";

const MOCK_SEKOLAH = [
  { id: "sch1", nama: "TK Islam Terpadu", jenjang: "TK" },
  { id: "sch2", nama: "SD Integral Malinau", jenjang: "SD" },
  { id: "sch3", nama: "SMP IT Al-Hikmah", jenjang: "SMP" },
  { id: "sch4", nama: "SMA IT Malinau", jenjang: "SMA" },
];

const INITIAL_TESTIMONI = [
  {
    id: "tm1",
    nama: "Hj. Salmah Wulandari",
    sekolah_id: "sch2",
    rating: 5,
    teks: "Alhamdulillah, anak saya sangat berkembang sejak masuk SD Integral. Gurunya sabar dan perhatian. Lingkungan belajarnya islami tapi tetap modern. Tidak menyesal mendaftarkan anak ke sini.",
    status: "pending",
    created_at: "2026-04-25",
  },
  {
    id: "tm2",
    nama: "Bapak Ridwan Hakim",
    sekolah_id: "sch3",
    rating: 5,
    teks: "SMP IT Al-Hikmah luar biasa. Program tahfidz-nya terstruktur, prestasi akademik anak saya meningkat pesat. Sangat merekomendasikan untuk orang tua yang ingin anaknya unggul di dua bidang.",
    status: "pending",
    created_at: "2026-04-24",
  },
  {
    id: "tm3",
    nama: "Ibu Nurhasanah",
    sekolah_id: "sch1",
    rating: 4,
    teks: "TK Islam Terpadu membuat anak saya cinta sekolah sejak dini. Metode bermainnya menyenangkan, anak tidak merasa tertekan. Guru-gurunya ramah dan responsif terhadap orang tua.",
    status: "approved",
    created_at: "2026-04-20",
  },
  {
    id: "tm4",
    nama: "Pak Syaifuddin",
    sekolah_id: "sch4",
    rating: 5,
    teks: "Anak saya lulus dari SMA IT Malinau dengan nilai yang memuaskan dan hafalan Al-Quran yang kuat. Sekarang kuliah di Universitas Islam Negeri. Terima kasih LPIH Malinau!",
    status: "approved",
    created_at: "2026-04-18",
  },
  {
    id: "tm5",
    nama: "Ibu Marlina Dewi",
    sekolah_id: "sch2",
    rating: 3,
    teks: "Secara umum bagus, tapi komunikasi antara guru dan orang tua perlu ditingkatkan. Fasilitas sudah cukup memadai. Semoga ke depannya bisa lebih baik lagi.",
    status: "approved",
    created_at: "2026-04-15",
  },
  {
    id: "tm6",
    nama: "Bapak Hamdan Yunus",
    sekolah_id: "sch3",
    rating: 5,
    teks: "Program ekstra kurikuler di SMP IT sangat beragam dan berkualitas. Anak saya aktif di klub robotika dan sudah juara tingkat kabupaten. Bangga sekali!",
    status: "approved",
    created_at: "2026-04-12",
  },
  {
    id: "tm7",
    nama: "Ibu Fitria Rahmawati",
    sekolah_id: "sch1",
    rating: 2,
    teks: "Lokasi agak jauh dari rumah kami. Tapi kualitas pengajaran memang tidak perlu diragukan. Semoga bisa ada transportasi antar jemput yang terjangkau.",
    status: "rejected",
    created_at: "2026-04-10",
  },
  {
    id: "tm8",
    nama: "Pak Ahmad Fauzi",
    sekolah_id: "sch4",
    rating: 5,
    teks: "LPIH adalah pilihan terbaik untuk pendidikan anak di Malinau. Komprehensif, islami, dan berprestasi. Sudah 2 anak saya sekolah di sini dan tidak pernah kecewa.",
    status: "pending",
    created_at: "2026-04-26",
  },
];

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Ic = {
  dash: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
    </svg>
  ),
  siswa: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  spp: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  ),
  ppdb: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  ),
  sekolah: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  artikel: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 4h16v16H4z" />
      <line x1="8" y1="8" x2="16" y2="8" />
      <line x1="8" y1="12" x2="16" y2="12" />
      <line x1="8" y1="16" x2="12" y2="16" />
    </svg>
  ),
  testi: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  user: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  settings: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
  menu: () => (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  ),
  x: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  ),
  chevron: () => (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  ),
  logout: () => (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
  check: () => (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  ban: () => (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
    </svg>
  ),
  trash: () => (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4h6v2" />
    </svg>
  ),
  eye: () => (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  star: (filled) => (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill={filled ? "#f59e0b" : "none"}
      stroke={filled ? "#f59e0b" : "#d1d5db"}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  filter: () => (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </svg>
  ),
  quote: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z" />
      <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z" />
    </svg>
  ),
};
function getInitials(nama) {
  return nama
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
function getSekolah(item) {
  if (item.sekolah_id) {
    return (
      MOCK_SEKOLAH.find((s) => s.id === item.sekolah_id) || {
        nama: item.peran || "—",
        jenjang: "",
      }
    );
  }
  return { nama: item.peran || "—", jenjang: "" };
}
function formatDate(str) {
  const d = new Date(str);
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
function Stars({ rating }) {
  return (
    <div className="tm-stars">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i}>{Ic.star(i <= rating)}</span>
      ))}
    </div>
  );
}

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
function Sidebar({ col, mob, active, onNav, onCloseMob }) {
  const db = useDB();
  const [ddOpen, setDdOpen] = useState(false);
  const ddRef = useRef(null);

  useEffect(() => {
    const fn = (e) => {
      if (ddRef.current && !ddRef.current.contains(e.target)) setDdOpen(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  const pendingCount = db
    .getAll("testimoni")
    .filter((t) => t.status === "pending").length;
  const sidebarCls = ["ad-sidebar", col ? "col" : "", mob ? "mob" : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <div className={sidebarCls}>
        <div className="ad-sb-top">
          <div className="ad-sb-logo">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#a7f3d0"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <div className="ad-sb-brand">
            <div className="ad-sb-name">LPIH Malinau</div>
            <div className="ad-sb-sub">Panel Admin</div>
          </div>
        </div>
        <nav className="ad-nav">
          <div className="ad-nav-sec">Utama</div>
          {NAV.filter((n) => !n.saOnly).map((n) => (
            <button
              key={n.id}
              className={`ad-nav-item${active === n.id ? " act" : ""}`}
              onClick={() => onNav(n.id)}
            >
              <span className="ad-nav-icon">
                <n.Icon />
              </span>
              <span className="ad-nav-label">{n.label}</span>
            </button>
          ))}
          <div className="ad-nav-sec">Konten</div>
          {NAV.filter(
            (n) =>
              n.saOnly && ["sekolah", "artikel", "testimoni"].includes(n.id),
          ).map((n) => (
            <button
              key={n.id}
              className={`ad-nav-item${active === n.id ? " act" : ""}`}
              onClick={() => onNav(n.id)}
            >
              <span className="ad-nav-icon">
                <n.Icon />
              </span>
              <span className="ad-nav-label">{n.label}</span>
              {n.id === "testimoni" && pendingCount > 0 && (
                <span className="ad-nav-badge nb-amber">{pendingCount}</span>
              )}
            </button>
          ))}
          <div className="ad-nav-sec">Sistem</div>
          {NAV.filter(
            (n) => n.saOnly && ["pengguna", "settings"].includes(n.id),
          ).map((n) => (
            <button
              key={n.id}
              className={`ad-nav-item${active === n.id ? " act" : ""}`}
              onClick={() => onNav(n.id)}
            >
              <span className="ad-nav-icon">
                <n.Icon />
              </span>
              <span className="ad-nav-label">{n.label}</span>
            </button>
          ))}
        </nav>
        <div className="ad-sb-user" ref={ddRef}>
          {ddOpen && (
            <div className="ad-dd">
              <div className="ad-dd-head">
                <div className="ad-dd-hname">{MOCK_ADMIN.nama}</div>
                <div className="ad-dd-hrole">Superadmin</div>
              </div>
              <button className="ad-dd-item">
                <Ic.user /> Profil & Ganti Password
              </button>
              <div className="ad-dd-div" />
              <button className="ad-dd-item">
                <Ic.logout /> Backup Data JSON
              </button>
              <button className="ad-dd-item">
                <Ic.logout /> Restore Data JSON
              </button>
              <div className="ad-dd-div" />
              <button className="ad-dd-item danger">
                <Ic.logout /> Keluar
              </button>
            </div>
          )}
          <button className="ad-user-btn" onClick={() => setDdOpen((o) => !o)}>
            <div className="ad-user-av">{getInitials(MOCK_ADMIN.nama)}</div>
            <div className="ad-user-info" style={{ flex: 1, minWidth: 0 }}>
              <div className="ad-user-name">{MOCK_ADMIN.nama}</div>
              <div className="ad-user-role">Superadmin</div>
            </div>
            <span className="ad-user-chev">
              <Ic.chevron />
            </span>
          </button>
        </div>
      </div>
      <div
        className={`ad-sidebar-ov${mob ? " mob" : ""}`}
        onClick={onCloseMob}
      />
    </>
  );
}

// ─── MODAL PREVIEW (uses <Modal>) ────────────────────────────────────────────
function ModalPreview({ item, onClose, onApprove, onReject }) {
  if (!item) return null;
  const skl = getSekolah(item);
  return (
    <Modal
      open={!!item}
      onClose={onClose}
      title="Preview Testimoni"
      footer={
        <>
          {item.status !== "approved" && (
            <button
              className="tm-btn tm-btn-approve"
              onClick={() => onApprove(item.id)}
            >
              <Ic.check /> Approve
            </button>
          )}
          {item.status !== "rejected" && (
            <button
              className="tm-btn tm-btn-reject"
              onClick={() => onReject(item.id)}
            >
              <Ic.ban /> Reject
            </button>
          )}
          <button className="btn-ghost" onClick={onClose}>
            Tutup
          </button>
        </>
      }
    >
      <div className="preview-quote-wrap">
        <span className="preview-quote-icon">
          <Ic.quote />
        </span>
        <p className="preview-quote-text">{item.teks}</p>
      </div>
      <div className="preview-meta-grid">
        <div className="preview-meta-item">
          <div className="preview-meta-lbl">Nama</div>
          <div className="preview-meta-val">{item.nama}</div>
        </div>
        <div className="preview-meta-item">
          <div className="preview-meta-lbl">Sekolah</div>
          <div className="preview-meta-val">{skl.nama}</div>
        </div>
        <div className="preview-meta-item">
          <div className="preview-meta-lbl">Rating</div>
          <div style={{ marginTop: 4 }}>
            <Stars rating={item.rating} />
          </div>
        </div>
        <div className="preview-meta-item">
          <div className="preview-meta-lbl">Tanggal Submit</div>
          <div className="preview-meta-val">{formatDate(item.created_at)}</div>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span className="preview-meta-lbl" style={{ marginBottom: 0 }}>
          Status:
        </span>
        <StatusBadge status={item.status} />
      </div>
    </Modal>
  );
}

// ─── MODAL KONFIRMASI HAPUS (uses <Modal>) ────────────────────────────────────
function ModalDeleteConfirm({ nama, onConfirm, onClose }) {
  return (
    <Modal
      open={!!nama}
      onClose={onClose}
      hideClose
      footer={
        <>
          <button className="btn-ghost" onClick={onClose}>
            Batal
          </button>
          <button className="btn-danger" onClick={onConfirm}>
            Ya, Hapus
          </button>
        </>
      }
    >
      <div style={{ textAlign: "center", padding: "8px 0" }}>
        <div className="modal-danger-ico">
          <Ic.trash />
        </div>
        <div className="modal-danger-title">Hapus Testimoni</div>
        <p className="modal-danger-sub">
          Testimoni dari <strong>{nama}</strong> akan dihapus secara permanen.
          <br />
          Tindakan ini tidak dapat dibatalkan.
        </p>
      </div>
    </Modal>
  );
}

// ─── STATUS BADGE ─────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    pending: { cls: "tm-badge-pending", label: "Pending" },
    approved: { cls: "tm-badge-approved", label: "Approved" },
    rejected: { cls: "tm-badge-rejected", label: "Rejected" },
  };
  const { cls, label } = map[status] || map.pending;
  return <span className={`tm-badge ${cls}`}>{label}</span>;
}

// ─── TESTIMONI PAGE ───────────────────────────────────────────────────────────
// ─── Split Button Testimoni ───────────────────────────────────────────────────
function SplitButtonTestimoni({
  item,
  onPreview,
  onApprove,
  onReject,
  onDelete,
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const fn = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, [open]);
  const close = () => setOpen(false);
  return (
    <div className="split-btn-wrap" ref={ref}>
      <button
        className="split-main"
        onClick={() => {
          close();
          onPreview(item);
        }}
      >
        <Ic.eye /> Lihat
      </button>
      <button
        className={`split-caret ${open ? "open" : ""}`}
        onClick={() => setOpen((o) => !o)}
        title="Aksi lainnya"
      >
        <Ic.chevron />
      </button>
      {open && (
        <div className="split-dropdown">
          {item.status !== "approved" && (
            <button
              className="split-dd-item"
              onClick={() => {
                close();
                onApprove(item.id);
              }}
            >
              <Ic.check /> Approve
            </button>
          )}
          {item.status !== "rejected" && (
            <button
              className="split-dd-item"
              onClick={() => {
                close();
                onReject(item.id);
              }}
            >
              <Ic.ban /> Tolak
            </button>
          )}
          <div className="split-dd-div" />
          <button
            className="split-dd-item danger"
            onClick={() => {
              close();
              onDelete(item);
            }}
          >
            <Ic.trash /> Hapus
          </button>
        </div>
      )}
    </div>
  );
}

// Helper: normalise both field names from homepage (ulasan/peran) and seed (teks/sekolah_id)
function normalisasi(t) {
  return {
    ...t,
    teks: t.teks || t.ulasan || "",
    sekolah_id: t.sekolah_id || null,
    peran: t.peran || null,
  };
}

function TestimoniPage() {
  const db = useDB();
  const [data, setData] = useState([]);
  const [filter, setFilter] = useState("semua");
  const [previewItem, setPreviewItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const toast = useToast();

  // Load dari localStorage saat mount
  useEffect(() => {
    const stored = db.getAll("testimoni");
    if (stored.length > 0) {
      setData(stored.map(normalisasi));
    } else {
      // Seed initial data jika belum ada
      INITIAL_TESTIMONI.forEach((t) => db.insert("testimoni", t));
      setData(INITIAL_TESTIMONI.map(normalisasi));
    }
  }, []);

  function handleApprove(id) {
    db.update("testimoni", id, { status: "approved" });
    setData((d) =>
      d.map((t) => (t.id === id ? { ...t, status: "approved" } : t)),
    );
    setPreviewItem(null);
    toast.success("Testimoni berhasil di-approve.");
  }
  function handleReject(id) {
    db.update("testimoni", id, { status: "rejected" });
    setData((d) =>
      d.map((t) => (t.id === id ? { ...t, status: "rejected" } : t)),
    );
    setPreviewItem(null);
    toast.info("Testimoni ditolak.");
  }
  function handleDelete() {
    db.remove("testimoni", deleteTarget.id);
    setData((d) => d.filter((t) => t.id !== deleteTarget.id));
    setDeleteTarget(null);
    toast.error("Testimoni dihapus.");
  }

  const counts = {
    semua: data.length,
    pending: data.filter((t) => t.status === "pending").length,
    approved: data.filter((t) => t.status === "approved").length,
    rejected: data.filter((t) => t.status === "rejected").length,
  };

  const filtered =
    filter === "semua" ? data : data.filter((t) => t.status === filter);

  const filterBtnCls = (f) => {
    if (f !== filter) return "tm-filter-btn";
    if (f === "semua") return "tm-filter-btn active";
    if (f === "pending") return "tm-filter-btn active-pending";
    if (f === "approved") return "tm-filter-btn active-approved";
    if (f === "rejected") return "tm-filter-btn active-rejected";
    return "tm-filter-btn active";
  };

  return (
    <div className="ad-page">
      {/* Header */}
      <div className="tm-header">
        <div>
          <div className="tm-title">Manajemen Testimoni</div>
          <div className="tm-sub">
            Review dan moderasi ulasan dari wali murid
          </div>
        </div>
      </div>

      {/* Stats mini */}
      <div className="tm-stats">
        <div className="tm-stat">
          <div className="tm-stat-dot" style={{ background: "#f59e0b" }} />
          <div>
            <div className="tm-stat-val">{counts.pending}</div>
            <div className="tm-stat-lbl">Pending</div>
          </div>
        </div>
        <div className="tm-stat">
          <div className="tm-stat-dot" style={{ background: "#16a34a" }} />
          <div>
            <div className="tm-stat-val">{counts.approved}</div>
            <div className="tm-stat-lbl">Approved</div>
          </div>
        </div>
        <div className="tm-stat">
          <div className="tm-stat-dot" style={{ background: "#dc2626" }} />
          <div>
            <div className="tm-stat-val">{counts.rejected}</div>
            <div className="tm-stat-lbl">Ditolak</div>
          </div>
        </div>
        <div className="tm-stat">
          <div className="tm-stat-dot" style={{ background: "#d1d5db" }} />
          <div>
            <div className="tm-stat-val">{counts.semua}</div>
            <div className="tm-stat-lbl">Total</div>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="tm-filters">
        <span
          style={{
            fontSize: ".75rem",
            color: "#9ca3af",
            display: "flex",
            alignItems: "center",
            gap: 5,
          }}
        >
          <Ic.filter /> Filter:
        </span>
        {["semua", "pending", "approved", "rejected"].map((f) => (
          <button
            key={f}
            className={filterBtnCls(f)}
            onClick={() => setFilter(f)}
          >
            {f === "semua" ? "Semua" : f.charAt(0).toUpperCase() + f.slice(1)}
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: 18,
                height: 18,
                borderRadius: "50%",
                background: f === filter ? "rgba(255,255,255,.25)" : "#f3f4f6",
                fontSize: ".62rem",
                fontWeight: 600,
                color: f === filter ? "inherit" : "#6b7280",
              }}
            >
              {counts[f]}
            </span>
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="tm-table-wrap">
        {filtered.length === 0 ? (
          <div className="tm-empty">
            <div className="tm-empty-ico">
              <Ic.testi />
            </div>
            <div className="tm-empty-txt">Tidak ada testimoni</div>
            <div className="tm-empty-sub">
              {filter !== "semua"
                ? `Tidak ada testimoni dengan status "${filter}"`
                : "Belum ada testimoni yang masuk."}
            </div>
          </div>
        ) : (
          <table className="tm-table">
            <thead>
              <tr>
                <th className="tm-th">Nama & Tanggal</th>
                <th className="tm-th tm-col-sekolah">Sekolah</th>
                <th className="tm-th">Rating</th>
                <th className="tm-th tm-col-teks">Teks</th>
                <th className="tm-th">Status</th>
                <th className="tm-th" style={{ textAlign: "right" }}>
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => {
                const skl = getSekolah(item);
                return (
                  <tr key={item.id} className="tm-tr">
                    <td className="tm-td">
                      <div className="tm-name-cell">
                        <div className="tm-avatar">
                          {getInitials(item.nama)}
                        </div>
                        <div>
                          <div className="tm-nama">{item.nama}</div>
                          <div className="tm-date">
                            {formatDate(item.created_at)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="tm-td tm-col-sekolah">
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 4,
                        }}
                      >
                        <span style={{ fontSize: ".8rem", color: "#374151" }}>
                          {skl.nama}
                        </span>
                        <span className={`jbadge jb-${skl.jenjang}`}>
                          {skl.jenjang}
                        </span>
                      </div>
                    </td>
                    <td className="tm-td">
                      <Stars rating={item.rating} />
                      <div
                        style={{
                          fontSize: ".65rem",
                          color: "#9ca3af",
                          marginTop: 3,
                        }}
                      >
                        {item.rating}/5
                      </div>
                    </td>
                    <td className="tm-td tm-col-teks">
                      <div className="tm-teks-preview">"{item.teks}"</div>
                    </td>
                    <td className="tm-td">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="tm-td" style={{ textAlign: "right" }}>
                      <SplitButtonTestimoni
                        item={item}
                        onPreview={setPreviewItem}
                        onApprove={handleApprove}
                        onReject={handleReject}
                        onDelete={setDeleteTarget}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Modals */}
      {previewItem && (
        <ModalPreview
          item={previewItem}
          onClose={() => setPreviewItem(null)}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      )}
      {deleteTarget && (
        <ModalDeleteConfirm
          nama={deleteTarget.nama}
          onConfirm={handleDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}

// ─── PLACEHOLDER ──────────────────────────────────────────────────────────────

// ─── CSS (konten only) ────────────────────────────────────────────────────────
const pageCss = `
  @keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
  .fu { animation: fadeUp .28s ease both; }
  .ad-page { padding: 26px 26px 56px; flex: 1; }
  @media (max-width: 640px) { .ad-page { padding: 18px 14px 48px; } }

  .tm-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 22px; flex-wrap: wrap; gap: 12px; }
  .tm-title { font-family: 'Lora', serif; font-size: 1.3rem; font-weight: 600; color: #111827; }
  .tm-sub { font-size: .77rem; color: #9ca3af; margin-top: 3px; font-weight: 300; }
  .tm-filters { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 20px; }
  .tm-filter-btn { display: flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 20px; border: 1.5px solid #e5e7eb; background: #fff; font-size: .78rem; font-family: 'DM Sans', sans-serif; color: #6b7280; cursor: pointer; transition: all .15s; font-weight: 400; }
  .tm-filter-btn:hover { border-color: #d1d5db; color: #111827; }
  .tm-filter-btn.active { background: #1a3a2a; color: #fff; border-color: #1a3a2a; font-weight: 500; }
  .tm-filter-btn.active-pending { background: #fffbeb; color: #92400e; border-color: #fde68a; font-weight: 500; }
  .tm-filter-btn.active-approved { background: #f0fdf4; color: #166534; border-color: #bbf7d0; font-weight: 500; }
  .tm-filter-btn.active-rejected { background: #fef2f2; color: #991b1b; border-color: #fecaca; font-weight: 500; }
  .tm-stats { display: flex; gap: 10px; margin-bottom: 22px; flex-wrap: wrap; }
  .tm-stat { display: flex; align-items: center; gap: 8px; background: #fff; border: 1px solid #f3f4f6; border-radius: 10px; padding: 10px 16px; flex: 1; min-width: 130px; }
  .tm-stat-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
  .tm-stat-val { font-family: 'Lora', serif; font-size: 1.15rem; font-weight: 600; color: #111827; }
  .tm-stat-lbl { font-size: .7rem; color: #9ca3af; margin-top: 1px; }
  .tm-table-wrap { background: #fff; border: 1px solid #f3f4f6; border-radius: 12px; overflow-x: auto; }
  .tm-table { width: 100%; border-collapse: collapse; min-width: 640px; }
  .tm-th { padding: 11px 16px; text-align: left; font-size: .67rem; font-weight: 500; color: #9ca3af; letter-spacing: .08em; text-transform: uppercase; border-bottom: 1px solid #f3f4f6; background: #fafaf8; white-space: nowrap; }
  .tm-td { padding: 14px 16px; border-bottom: 1px solid #f9fafb; font-size: .82rem; color: #374151; vertical-align: middle; }
  .tm-tr:last-child .tm-td { border-bottom: none; }
  .tm-tr:hover .tm-td { background: #fafaf8; }
  .tm-name-cell { display: flex; align-items: center; gap: 10px; }
  .tm-avatar { width: 32px; height: 32px; border-radius: 8px; background: #f0fdf4; border: 1px solid #bbf7d0; display: flex; align-items: center; justify-content: center; font-size: .68rem; font-weight: 600; color: #1a3a2a; flex-shrink: 0; }
  .tm-nama { font-weight: 500; color: #111827; font-size: .83rem; }
  .tm-date { font-size: .67rem; color: #9ca3af; margin-top: 2px; }
  .tm-teks-preview { max-width: 260px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: .8rem; color: #6b7280; font-style: italic; }
  .tm-stars { display: flex; align-items: center; gap: 2px; }
  .tm-badge { display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 20px; font-size: .65rem; font-weight: 500; }
  .tm-badge-pending  { background: #fffbeb; color: #92400e; border: 1px solid #fde68a; }
  .tm-badge-approved { background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; }
  .tm-badge-rejected { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
  .jbadge { display: inline-flex; align-items: center; padding: 2px 7px; border-radius: 20px; font-size: .62rem; font-weight: 500; border: 1px solid; }
  .jb-TK  { background: #f5f3ff; color: #6d28d9; border-color: #ede9fe; }
  .jb-SD  { background: #f0fdf4; color: #166534; border-color: #bbf7d0; }
  .jb-SMP { background: #eff6ff; color: #1e40af; border-color: #bfdbfe; }
  .jb-SMA { background: #fffbeb; color: #92400e; border-color: #fde68a; }
  .tm-actions { display: flex; align-items: center; gap: 6px; }
  .tm-btn { display: inline-flex; align-items: center; gap: 5px; padding: 5px 10px; border-radius: 7px; font-size: .74rem; font-family: 'DM Sans', sans-serif; font-weight: 500; cursor: pointer; border: 1.5px solid; transition: all .14s; white-space: nowrap; }
  .tm-btn-preview { background: #fff; color: #6b7280; border-color: #e5e7eb; }
  .tm-btn-preview:hover { background: #f9fafb; color: #111827; border-color: #d1d5db; }
  .tm-btn-approve { background: #f0fdf4; color: #166534; border-color: #bbf7d0; }
  .tm-btn-approve:hover { background: #dcfce7; border-color: #86efac; }
  .tm-btn-reject  { background: #fef2f2; color: #991b1b; border-color: #fecaca; }
  .tm-btn-reject:hover  { background: #fee2e2; border-color: #fca5a5; }
  .tm-btn-delete  { background: #fff; color: #dc2626; border-color: #fee2e2; }
  .tm-btn-delete:hover  { background: #fef2f2; border-color: #fecaca; }
  .tm-btn-sm { padding: 4px 8px; }
  .tm-empty { padding: 48px 24px; text-align: center; }
  .tm-empty-ico { width: 48px; height: 48px; border-radius: 12px; background: #f3f4f6; display: flex; align-items: center; justify-content: center; margin: 0 auto 14px; color: #d1d5db; }
  .tm-empty-txt { font-size: .88rem; color: #6b7280; }
  .tm-empty-sub { font-size: .76rem; color: #9ca3af; margin-top: 4px; }
  .preview-quote-wrap { background: #fafaf8; border-radius: 12px; padding: 20px 22px; margin-bottom: 18px; position: relative; }
  .preview-quote-icon { color: #d1d5db; margin-bottom: 10px; display: block; }
  .preview-quote-text { font-size: .92rem; color: #374151; line-height: 1.7; font-style: italic; }
  .preview-meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px; }
  .preview-meta-item { background: #fafaf8; border-radius: 8px; padding: 10px 12px; }
  .preview-meta-lbl { font-size: .63rem; letter-spacing: .08em; text-transform: uppercase; color: #9ca3af; font-weight: 500; margin-bottom: 4px; }
  .preview-meta-val { font-size: .82rem; color: #111827; font-weight: 500; }
  .modal-danger-ico { width: 44px; height: 44px; border-radius: 12px; background: #fef2f2; display: flex; align-items: center; justify-content: center; margin: 0 auto 14px; color: #dc2626; }
  .modal-danger-title { font-family: 'Lora', serif; font-size: 1rem; font-weight: 600; color: #111827; text-align: center; margin-bottom: 8px; }
  .modal-danger-sub { font-size: .82rem; color: #6b7280; text-align: center; line-height: 1.6; }
  .btn-ghost  { padding: 9px 20px; border-radius: 8px; background: none; color: #6b7280; border: 1.5px solid #e5e7eb; font-size: .82rem; font-family: 'DM Sans', sans-serif; font-weight: 400; cursor: pointer; transition: all .14s; }
  .btn-ghost:hover  { background: #f9fafb; color: #111827; }
  .btn-danger  { padding: 9px 20px; border-radius: 8px; background: #dc2626; color: #fff; border: none; font-size: .82rem; font-family: 'DM Sans', sans-serif; font-weight: 500; cursor: pointer; }
  .btn-danger:hover  { background: #b91c1c; }
  @media (max-width: 640px) {
    .tm-col-teks, .tm-col-sekolah { display: none; }
    .tm-actions { flex-direction: column; align-items: flex-start; }
  }
  .split-btn-wrap { position: relative; display: inline-flex; }
  .split-main { height: 27px; padding: 0 9px; border-radius: 6px 0 0 6px; font-family: 'DM Sans', sans-serif; font-size: .72rem; font-weight: 500; border: 1.5px solid #e5e7eb; border-right: none; cursor: pointer; display: flex; align-items: center; gap: 4px; background: #fff; color: #374151; transition: all .12s; white-space: nowrap; }
  .split-main:hover { background: #f9fafb; border-color: #d1d5db; }
  .split-caret { height: 27px; width: 22px; border-radius: 0 6px 6px 0; border: 1.5px solid #e5e7eb; background: #fff; color: #6b7280; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all .12s; }
  .split-caret:hover { background: #f9fafb; color: #374151; }
  .split-caret.open { background: #f3f4f6; }
  .split-dropdown { position: absolute; top: calc(100% + 4px); right: 0; background: #fff; border: 1px solid #e5e7eb; border-radius: 9px; box-shadow: 0 6px 24px rgba(0,0,0,.12); min-width: 165px; z-index: 50; overflow: hidden; animation: ddFade .12s ease; }
  @keyframes ddFade { from { opacity:0; transform:translateY(-4px); } to { opacity:1; transform:translateY(0); } }
  .split-dd-item { display: flex; align-items: center; gap: 8px; padding: 8px 13px; font-size: .79rem; color: #374151; cursor: pointer; border: none; background: none; width: 100%; text-align: left; font-family: 'DM Sans', sans-serif; transition: background .1s; white-space: nowrap; }
  .split-dd-item:hover { background: #f9fafb; }
  .split-dd-item.danger { color: #dc2626; }
  .split-dd-item.danger:hover { background: #fef2f2; }
  .split-dd-div { height: 1px; background: #f3f4f6; margin: 2px 0; }
`;

// ─── PAGE EXPORT ─────────────────────────────────────────────────────────────
export default function AdminTestimoniPage() {
  const navigate = useNavigate();
  const { isAuthenticated, requireSuperAdmin, getAdminSession, logout } =
    useAdminAuth();

  useEffect(() => {
    if (!isAuthenticated()) navigate("/admin", { replace: true });
    else if (!requireSuperAdmin())
      navigate("/admin/dashboard", { replace: true });
  }, []);

  const session = getAdminSession();
  const admin = session
    ? { nama: session.nama, role: session.role, sekolah_id: session.sekolah_id }
    : { nama: "Admin", role: "superadmin", sekolah_id: null };

  function handleLogout() {
    logout();
    navigate("/admin", { replace: true });
  }
  const { handleBackup, handleRestore } = useBackupRestore();

  return (
    <>
      <style>{pageCss}</style>
      <AdminLayout
        admin={admin}
        onLogout={handleLogout}
        onBackup={isSA ? handleBackup : undefined}
        onRestore={isSA ? handleRestore : undefined}
      >
        <TestimoniPage />
      </AdminLayout>
    </>
  );
}
