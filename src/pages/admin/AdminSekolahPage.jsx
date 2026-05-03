import { useState, useEffect, useRef, use } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import useAdminAuth from "../../hooks/useAdminAuth";
import useBackupRestore from "../../hooks/useBackupRestore";
import { getFotoUrl } from "../../utils/formatters";
import useDB from "../../hooks/useDB";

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
  plus: () => (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  edit: () => (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  trash: () => (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  ),
  search: () => (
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
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  users: () => (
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
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  phone: () => (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.54 2.18L6.53 2a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.18 6.18l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  ),
  alertCircle: () => (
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
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
  check: () => (
    <svg
      width="13"
      height="13"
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
  image: () => (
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
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  ),
};

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function formatTgl(str) {
  if (!str) return "—";
  return new Date(str).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const JENJANG_STYLE = {
  TK: {
    bg: "#f5f3ff",
    color: "#6d28d9",
    border: "#ede9fe",
    card: "#f5f3ff",
    cardBorder: "#ddd6fe",
    dot: "#7c3aed",
  },
  SD: {
    bg: "#f0fdf4",
    color: "#166534",
    border: "#bbf7d0",
    card: "#f0fdf4",
    cardBorder: "#86efac",
    dot: "#16a34a",
  },
  SMP: {
    bg: "#eff6ff",
    color: "#1e40af",
    border: "#bfdbfe",
    card: "#eff6ff",
    cardBorder: "#93c5fd",
    dot: "#2563eb",
  },
  SMA: {
    bg: "#fffbeb",
    color: "#92400e",
    border: "#fde68a",
    card: "#fffbeb",
    cardBorder: "#fcd34d",
    dot: "#d97706",
  },
};

function JBadge({ j }) {
  const s = JENJANG_STYLE[j] || JENJANG_STYLE.SD;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "2px 8px",
        borderRadius: 20,
        fontSize: ".62rem",
        fontWeight: 600,
        background: s.bg,
        color: s.color,
        border: `1px solid ${s.border}`,
      }}
    >
      {j}
    </span>
  );
}

// ─── MODAL HAPUS ──────────────────────────────────────────────────────────────
function ModalHapus({ data, onClose, onConfirm }) {
  return (
    <div
      className="modal-ov"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="confirm-box">
        <div className="confirm-head">
          <div className="confirm-icon">
            <Ic.trash />
          </div>
          <div className="confirm-title">Hapus Sekolah</div>
          <div className="confirm-body">
            Hapus <strong>{data.nama}</strong>? Semua data terkait (siswa,
            tagihan, PPDB) akan ikut terhapus. Tindakan ini tidak bisa
            dibatalkan.
          </div>
        </div>
        <div className="confirm-foot">
          <button className="btn-cancel" onClick={onClose}>
            Batal
          </button>
          <button className="btn-danger" onClick={onConfirm}>
            Ya, Hapus
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── SEKOLAH PAGE ─────────────────────────────────────────────────────────────
function SekolahPage() {
  const navigate = useNavigate();
  const db = useDB();

  // ── State
  const [sekolah, setSekolah] = useState([]);
  const [siswa, setSiswa] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [filterJenjang, setFilterJenjang] = useState("semua");
  const [view, setView] = useState("grid"); // "grid" | "table"
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);

  // ── Load data dari DB saat mount
  useEffect(() => {
    setSekolah(db.getAll("sekolah"));
    setSiswa(db.getAll("siswa"));
    setAdminUsers(db.getAll("admin_user"));
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  // ── Filter
  const filtered = sekolah.filter((s) => {
    const matchSearch =
      !search || s.nama.toLowerCase().includes(search.toLowerCase());
    const matchJenjang =
      filterJenjang === "semua" || s.jenjang === filterJenjang;
    return matchSearch && matchJenjang;
  });

  // ── Helpers
  const getAdminNama = (admin_id) => {
    if (!admin_id) return null;
    const a = adminUsers.find((x) => x.id === admin_id);
    return a ? a.nama : null;
  };

  // ── Hapus
  const handleHapus = () => {
    const { id } = modal.data;

    // Hapus sekolah dari DB
    db.remove("sekolah", id);

    // Hapus data terkait: siswa, tagihan, tagihan_arsip, history_spp, ppdb
    db.removeWhere("siswa", { sekolah_id: id });
    db.removeWhere("tagihan", { sekolah_id: id });
    db.removeWhere("tagihan_arsip", { sekolah_id: id });
    db.removeWhere("history_spp", { sekolah_id: id });
    db.removeWhere("ppdb", { sekolah_id: id });

    // Lepaskan admin yang ter-assign ke sekolah ini
    const assignedAdmin = adminUsers.find((a) => a.sekolah_id === id);
    if (assignedAdmin) {
      db.update("admin_user", assignedAdmin.id, { sekolah_id: null });
      setAdminUsers((prev) =>
        prev.map((a) =>
          a.id === assignedAdmin.id ? { ...a, sekolah_id: null } : a,
        ),
      );
    }

    // Update state lokal
    setSekolah((prev) => prev.filter((s) => s.id !== id));
    showToast("Sekolah berhasil dihapus");
    setModal(null);
  };

  // ── Stats
  const totalSiswa = sekolah.reduce((total, s) => {
    const jumlah = siswa.filter(
      (x) => x.sekolah_id === s.id && x.status === "aktif",
    ).length;
    return total + jumlah;
  }, 0);
  // console.log(totalSiswa);

  return (
    <div className="ad-page fu">
      {/* Page header */}
      <div style={{ marginBottom: 20 }}>
        <div className="ad-ptitle">Manajemen Sekolah</div>
        <div className="ad-psub">
          Kelola unit sekolah dalam naungan Yayasan LPIH Malinau
        </div>
      </div>

      {/* Stats mini */}
      <div className="sk-stats">
        {[
          {
            label: "Total Sekolah",
            val: sekolah.length,
            color: "#1a3a2a",
            bg: "#f0fdf4",
            border: "#bbf7d0",
          },
          {
            label: "Total Siswa Aktif",
            val: totalSiswa,
            color: "#1e40af",
            bg: "#eff6ff",
            border: "#bfdbfe",
          },
          {
            label: "TK",
            val: sekolah.filter((s) => s.jenjang === "TK").length,
            color: "#6d28d9",
            bg: "#f5f3ff",
            border: "#ede9fe",
          },
          {
            label: "SD",
            val: sekolah.filter((s) => s.jenjang === "SD").length,
            color: "#166534",
            bg: "#f0fdf4",
            border: "#bbf7d0",
          },
          {
            label: "SMP",
            val: sekolah.filter((s) => s.jenjang === "SMP").length,
            color: "#1e40af",
            bg: "#eff6ff",
            border: "#bfdbfe",
          },
          {
            label: "SMA",
            val: sekolah.filter((s) => s.jenjang === "SMA").length,
            color: "#92400e",
            bg: "#fffbeb",
            border: "#fde68a",
          },
        ].map((s) => (
          <div
            className="sk-stat"
            key={s.label}
            style={{
              background: s.bg,
              border: `1px solid ${s.border}`,
            }}
          >
            <span
              className="sk-stat-val"
              style={{
                color: s.color,
              }}
            >
              {s.val}
            </span>
            <span
              className="sk-stat-label"
              style={{ fontSize: ".75rem", color: s.color, opacity: 0.75 }}
            >
              {s.label}
            </span>
          </div>
        ))}
      </div>

      {/* Main card */}
      <div className="ad-card">
        <div className="ad-card-head">
          <span className="ad-card-title">Daftar Sekolah</span>
          <div
            style={{
              display: "flex",
              gap: 8,
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            {/* Search */}
            <div className="pg-search">
              <Ic.search />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama sekolah…"
              />
            </div>
            {/* Filter jenjang */}
            <select
              style={{
                height: 34,
                border: "1px solid #e5e7eb",
                borderRadius: 8,
                padding: "0 10px",
                fontFamily: "DM Sans, sans-serif",
                fontSize: ".8rem",
                color: "#374151",
                background: "#fff",
                cursor: "pointer",
                outline: "none",
              }}
              value={filterJenjang}
              onChange={(e) => setFilterJenjang(e.target.value)}
            >
              <option value="semua">Semua Jenjang</option>
              <option value="TK">TK</option>
              <option value="SD">SD</option>
              <option value="SMP">SMP</option>
              <option value="SMA">SMA</option>
            </select>
            {/* View toggle */}
            <div className="view-toggle">
              <button
                className={`vt-btn ${view === "grid" ? "act" : ""}`}
                onClick={() => setView("grid")}
                title="Grid view"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                </svg>
              </button>
              <button
                className={`vt-btn ${view === "table" ? "act" : ""}`}
                onClick={() => setView("table")}
                title="Table view"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              </button>
            </div>
            {/* Tambah */}
            <button
              className="btn-prim"
              onClick={() => navigate("/admin/sekolah/tambah")}
            >
              <Ic.plus /> Tambah Sekolah
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏫</div>
            <div className="empty-text">
              {sekolah.length === 0
                ? 'Belum ada sekolah. Klik "Tambah Sekolah" untuk menambahkan.'
                : "Tidak ada sekolah ditemukan"}
            </div>
          </div>
        ) : view === "grid" ? (
          /* ── GRID VIEW ── */
          <div className="sch-grid">
            {filtered.map((s) => {
              const js = JENJANG_STYLE[s.jenjang] || JENJANG_STYLE.SD;
              const adminNama = getAdminNama(s.admin_id);
              return (
                <div key={s.id} className="sch-card">
                  {/* Top / foto */}
                  <div
                    className="sch-card-top"
                    style={{
                      background: js.card,
                      borderBottom: `1.5px solid ${js.cardBorder}`,
                    }}
                  >
                    {s.foto ? (
                      <img
                        src={getFotoUrl(s.foto, "sekolah")}
                        alt={s.nama}
                        className="sch-card-foto"
                      />
                    ) : (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: 4,
                          opacity: 0.4,
                        }}
                      >
                        <svg
                          width="22"
                          height="22"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke={js.dot}
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                          <polyline points="9 22 9 12 15 12 15 22" />
                        </svg>
                      </div>
                    )}
                    {/* Logo */}
                    <div
                      className="sch-card-logo"
                      style={{
                        background: js.bg,
                        borderColor: js.cardBorder,
                        color: js.color,
                      }}
                    >
                      {s.logo ? (
                        <img
                          src={s.logo}
                          alt="logo"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            borderRadius: 8,
                          }}
                        />
                      ) : (
                        s.nama.charAt(0)
                      )}
                    </div>
                  </div>
                  {/* Body */}
                  <div className="sch-card-body">
                    <div
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        gap: 8,
                      }}
                    >
                      <div className="sch-card-nama">{s.nama}</div>
                      <JBadge j={s.jenjang} />
                    </div>
                    <div className="sch-card-meta">
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 3,
                        }}
                      >
                        <Ic.users />{" "}
                        {
                          siswa.filter(
                            (x) =>
                              x.sekolah_id === s.id && x.status === "aktif",
                          ).length
                        }{" "}
                        siswa aktif
                      </span>
                      {s.no_admin_wa && (
                        <span
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 3,
                          }}
                        >
                          <Ic.phone /> WA terdaftar
                        </span>
                      )}
                    </div>
                    <div style={{ marginTop: 8 }}>
                      {adminNama ? (
                        <span className="admin-chip">
                          <Ic.check /> {adminNama}
                        </span>
                      ) : (
                        <span className="no-admin-chip">
                          <Ic.alertCircle /> Belum ada admin
                        </span>
                      )}
                    </div>
                    {s.deskripsi &&
                      (() => {
                        const plainText = s.deskripsi
                          .replace(/<[^>]*>/g, " ")
                          .replace(/\s+/g, " ")
                          .trim();
                        return (
                          <div
                            style={{
                              marginTop: 8,
                              fontSize: ".73rem",
                              color: "#9ca3af",
                              lineHeight: 1.5,
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                              overflow: "hidden",
                            }}
                          >
                            {plainText}
                          </div>
                        );
                      })()}
                  </div>
                  {/* Footer aksi */}
                  <div className="sch-card-foot">
                    <button
                      className="btn-sm primary"
                      onClick={() => navigate(`/admin/sekolah/edit/${s.id}`)}
                    >
                      <Ic.edit /> Edit
                    </button>
                    <button
                      className="btn-sm danger"
                      onClick={() => setModal({ type: "hapus", data: s })}
                    >
                      <Ic.trash /> Hapus
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* ── TABLE VIEW ── */
          <div style={{ overflowX: "auto", borderRadius: "0 0 12px 12px" }}>
            <table className="ad-table">
              <thead>
                <tr>
                  <th>Nama Sekolah</th>
                  <th>Jenjang</th>
                  <th>Admin</th>
                  <th>Siswa Aktif</th>
                  <th>No. WA</th>
                  <th>Dibuat</th>
                  <th style={{ textAlign: "right" }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => {
                  const adminNama = getAdminNama(s.admin_id);
                  return (
                    <tr key={s.id}>
                      <td>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 9,
                          }}
                        >
                          <div
                            style={{
                              width: 30,
                              height: 30,
                              borderRadius: 7,
                              flexShrink: 0,
                              background:
                                JENJANG_STYLE[s.jenjang]?.bg || "#f0fdf4",
                              border: `1px solid ${JENJANG_STYLE[s.jenjang]?.border || "#bbf7d0"}`,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: ".7rem",
                              fontWeight: 700,
                              color:
                                JENJANG_STYLE[s.jenjang]?.color || "#1a3a2a",
                              overflow: "hidden",
                            }}
                          >
                            {s.logo ? (
                              <img
                                src={s.logo}
                                alt=""
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                }}
                              />
                            ) : (
                              s.nama.charAt(0)
                            )}
                          </div>
                          <span style={{ fontWeight: 500 }}>{s.nama}</span>
                        </div>
                      </td>
                      <td>
                        <JBadge j={s.jenjang} />
                      </td>
                      <td>
                        {adminNama ? (
                          <span className="admin-chip">
                            <Ic.check /> {adminNama}
                          </span>
                        ) : (
                          <span className="no-admin-chip">
                            <Ic.alertCircle /> Belum ada admin
                          </span>
                        )}
                      </td>
                      <td className="td-m">{s.siswa_aktif ?? 0}</td>
                      <td className="td-m">{s.no_admin_wa || "—"}</td>
                      <td className="td-m">{formatTgl(s.created_at)}</td>
                      <td>
                        <div
                          style={{
                            display: "flex",
                            gap: 5,
                            justifyContent: "flex-end",
                          }}
                        >
                          <button
                            className="btn-sm primary"
                            onClick={() =>
                              navigate(`/admin/sekolah/edit/${s.id}`)
                            }
                          >
                            <Ic.edit /> Edit
                          </button>
                          <button
                            className="btn-sm danger"
                            onClick={() => setModal({ type: "hapus", data: s })}
                          >
                            <Ic.trash /> Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Hapus */}
      {modal?.type === "hapus" && (
        <ModalHapus
          data={modal.data}
          onClose={() => setModal(null)}
          onConfirm={handleHapus}
        />
      )}

      {/* Toast */}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const pageCss = `
  @keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
  .fu { animation: fadeUp .28s ease both; }
  .ad-page { padding: 26px 26px 56px; flex: 1; }
  @media (max-width: 640px) { .ad-page { padding: 18px 14px 48px; } }
  .ad-ptitle { font-family: 'Lora', serif; font-size: 1.3rem; font-weight: 600; color: #111827; }
  .ad-psub { font-size: .77rem; color: #9ca3af; margin-top: 3px; font-weight: 300; }

  /* Stats */
  .sk-stats { display: flex; gap: 10px; margin-bottom: 20px; flex-wrap: wrap; }
  .sk-stat { border-radius: 10px; padding: 9px 16px; display: flex; align-items: center; gap: 10px; flex:1; } 
  .sk-stat-val { font-family: 'Lora', serif; font-size: 1.2rem; font-weight: 600; }

  .ad-card { background: #fff; border: 1px solid #f3f4f6; border-radius: 12px; overflow: visible; min-width: 0; }
  .ad-card-head { display: flex; align-items: center; justify-content: space-between; padding: 13px 18px; border-bottom: 1px solid #f9fafb; flex-wrap: wrap; gap: 10px; }
  .ad-card-title { font-size: .84rem; font-weight: 500; color: #111827; }
  .ad-table { width: 100%; border-collapse: collapse; }
  .ad-table thead th { font-size: .64rem; letter-spacing: .1em; text-transform: uppercase; color: #9ca3af; font-weight: 500; padding: 9px 18px; text-align: left; border-bottom: 1px solid #f3f4f6; white-space: nowrap; background: #fafafa; }
  .ad-table tbody tr { border-bottom: 1px solid #f9fafb; transition: background .1s; }
  .ad-table tbody tr:last-child { border-bottom: none; }
  .ad-table tbody tr:hover { background: #fafafa; }
  .ad-table tbody td { padding: 11px 18px; font-size: .81rem; color: #111827; }
  .td-m { color: #9ca3af !important; font-size: .76rem !important; }
  .pg-search { display: flex; align-items: center; gap: 8px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 0 10px; height: 34px; }
  .pg-search input { border: none; background: none; outline: none; font-family: 'DM Sans', sans-serif; font-size: .8rem; color: #111827; width: 180px; }
  .pg-search input::placeholder { color: #d1d5db; }
  .btn-prim { display: inline-flex; align-items: center; gap: 6px; padding: 0 14px; height: 34px; border-radius: 8px; background: #1a3a2a; color: #fff; font-family: 'DM Sans', sans-serif; font-size: .8rem; font-weight: 500; border: none; cursor: pointer; transition: background .15s; white-space: nowrap; }
  .btn-prim:hover { background: #14422f; }
  .btn-sm { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 6px; font-size: .74rem; font-family: 'DM Sans', sans-serif; border: 1px solid #e5e7eb; background: #fff; color: #374151; cursor: pointer; transition: all .12s; white-space: nowrap; }
  .btn-sm:hover { background: #f9fafb; border-color: #d1d5db; }
  .btn-sm.danger { color: #dc2626; border-color: #fecaca; }
  .btn-sm.danger:hover { background: #fef2f2; }
  .btn-sm.primary { color: #1a3a2a; border-color: #bbf7d0; }
  .btn-sm.primary:hover { background: #f0fdf4; }
  .modal-ov { position: fixed; inset: 0; background: rgba(0,0,0,.4); z-index: 60; display: flex; align-items: center; justify-content: center; padding: 16px; animation: fadeIn .15s ease; }
  @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
  @keyframes slideUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
  .confirm-box { background: #fff; border-radius: 14px; width: 100%; max-width: 380px; box-shadow: 0 8px 40px rgba(0,0,0,.15); animation: slideUp .2s ease; overflow: hidden; }
  .confirm-head { padding: 18px 22px 14px; }
  .confirm-icon { width: 38px; height: 38px; border-radius: 10px; background: #fef2f2; display: flex; align-items: center; justify-content: center; color: #dc2626; margin-bottom: 10px; }
  .confirm-title { font-family: 'Lora', serif; font-size: .96rem; font-weight: 600; color: #111827; margin-bottom: 4px; }
  .confirm-body { font-size: .8rem; color: #6b7280; line-height: 1.5; }
  .confirm-foot { padding: 12px 22px 18px; display: flex; gap: 8px; justify-content: flex-end; }
  .btn-cancel { padding: 0 14px; height: 34px; border-radius: 8px; border: 1.5px solid #e5e7eb; background: #fff; color: #374151; font-family: 'DM Sans', sans-serif; font-size: .8rem; cursor: pointer; }
  .btn-cancel:hover { background: #f9fafb; }
  .btn-danger { padding: 0 14px; height: 34px; border-radius: 8px; border: none; background: #dc2626; color: #fff; font-family: 'DM Sans', sans-serif; font-size: .8rem; font-weight: 500; cursor: pointer; }
  .btn-danger:hover { background: #b91c1c; }
  .sch-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px; padding: 18px; }
  @media (max-width: 640px) { .sch-grid { grid-template-columns: 1fr; padding: 12px; } }
  .sch-card { border-radius: 11px; border: 1.5px solid #f3f4f6; background: #fff; overflow: hidden; transition: box-shadow .15s, border-color .15s; }
  .sch-card:hover { box-shadow: 0 4px 20px rgba(0,0,0,.07); border-color: #e5e7eb; }
  .sch-card-top { height: 80px; display: flex; align-items: center; justify-content: center; position: relative; }
  .sch-card-foto { width: 100%; height: 100%; object-fit: cover; }
  .sch-card-logo { width: 44px; height: 44px; border-radius: 10px; border: 2px solid #fff; box-shadow: 0 2px 8px rgba(0,0,0,.12); object-fit: cover; position: absolute; bottom: -18px; left: 16px; background: #fff; display: flex; align-items: center; justify-content: center; font-family: 'Lora', serif; font-size: .9rem; font-weight: 600; }
  .sch-card-body { padding: 26px 16px 14px; }
  .sch-card-nama { font-family: 'Lora', serif; font-size: .92rem; font-weight: 600; color: #111827; margin-bottom: 3px; }
  .sch-card-meta { font-size: .72rem; color: #9ca3af; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 6px; }
  .sch-card-foot { padding: 10px 16px; border-top: 1px solid #f9fafb; display: flex; gap: 6px; justify-content: flex-end; }
  .view-toggle { display: flex; gap: 3px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 7px; padding: 2px; }
  .vt-btn { width: 28px; height: 28px; border-radius: 5px; border: none; background: none; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #9ca3af; transition: all .12s; }
  .vt-btn.act { background: #fff; color: #111827; box-shadow: 0 1px 4px rgba(0,0,0,.08); }
  .admin-chip { display: inline-flex; align-items: center; gap: 5px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 20px; padding: 2px 8px 2px 5px; font-size: .7rem; color: #166534; }
  .no-admin-chip { display: inline-flex; align-items: center; gap: 5px; background: #fef3c7; border: 1px solid #fde68a; border-radius: 20px; padding: 2px 8px; font-size: .7rem; color: #92400e; }
  .empty-state { padding: 56px 20px; text-align: center; color: #d1d5db; }
  .empty-icon { font-size: 2rem; margin-bottom: 8px; }
  .empty-text { font-size: .82rem; }
  .toast { position: fixed; bottom: 24px; right: 24px; background: #1a3a2a; color: #f0fdf4; padding: 10px 18px; border-radius: 9px; font-size: .8rem; z-index: 100; animation: toastIn .2s ease; box-shadow: 0 4px 16px rgba(0,0,0,.15); }
  @keyframes toastIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
`;

// ─── PAGE EXPORT ──────────────────────────────────────────────────────────────
export default function AdminSekolahPage() {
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
        onBackup={handleBackup}
        onRestore={handleRestore}
      >
        <SekolahPage />
      </AdminLayout>
    </>
  );
}
