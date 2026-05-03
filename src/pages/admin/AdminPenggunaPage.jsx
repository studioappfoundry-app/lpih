import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import useAdminAuth from "../../hooks/useAdminAuth";
import useBackupRestore from "../../hooks/useBackupRestore";
import useDB from "../../hooks/useDB";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { useToast } from "../../components/ui/Toast";

// ─── CSS (hanya konten halaman, layout sudah di AdminLayout) ─────────────────
const pageCss = `
  .pg-pengguna { padding: 26px 26px 56px; flex: 1; }
  @media (max-width: 640px) { .pg-pengguna { padding: 18px 14px 48px; } }

  .pg-title { font-family: 'Lora', serif; font-size: 1.3rem; font-weight: 600; color: #111827; }
  .pg-sub   { font-size: .77rem; color: #9ca3af; margin-top: 3px; font-weight: 300; }

  /* Stat mini cards */
  .pg-stats { display: flex; gap: 10px; margin-bottom: 20px; flex-wrap: wrap; }
  .pg-stat-card {
    border-radius: 10px; padding: 9px 16px;
    display: flex; align-items: center; gap: 10px;
    flex:1;
  }
  .pg-stat-val { font-family: 'Lora', serif; font-size: 1.2rem; font-weight: 600; }
  .pg-stat-lbl { font-size: .75rem; opacity: 0.75; }

  /* Table card */
  .pg-card { background: #fff; border: 1px solid #f3f4f6; border-radius: 12px; overflow: visible; min-width: 0; }
  .pg-card-head {
    display: flex; align-items: center; justify-content: space-between;
    padding: 13px 18px; border-bottom: 1px solid #f9fafb;
    flex-wrap: wrap; gap: 10px;
  }
  .pg-card-title { font-size: .84rem; font-weight: 500; color: #111827; }

  /* Search bar */
  .pg-search { display: flex; align-items: center; gap: 8px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 0 10px; height: 34px; }
  .pg-search input { border: none; background: none; outline: none; font-family: 'DM Sans', sans-serif; font-size: .8rem; color: #111827; width: 180px; }
  .pg-search input::placeholder { color: #d1d5db; }

  /* Filter select inline */
  .pg-filter-sel {
    height: 34px; border: 1px solid #e5e7eb; border-radius: 8px;
    padding: 0 10px; font-family: 'DM Sans', sans-serif;
    font-size: .8rem; color: #374151; background: #fff;
    cursor: pointer; outline: none;
  }

  /* Buttons */
  .btn-prim { display: inline-flex; align-items: center; gap: 6px; padding: 0 14px; height: 34px; border-radius: 8px; background: #1a3a2a; color: #fff; font-family: 'DM Sans', sans-serif; font-size: .8rem; font-weight: 500; border: none; cursor: pointer; transition: background .15s; white-space: nowrap; }
  .btn-prim:hover { background: #14422f; }
  .btn-sm { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 6px; font-size: .74rem; font-family: 'DM Sans', sans-serif; border: 1px solid #e5e7eb; background: #fff; color: #374151; cursor: pointer; transition: all .12s; white-space: nowrap; }
  .btn-sm:hover { background: #f9fafb; border-color: #d1d5db; }
  .btn-sm.danger { color: #dc2626; border-color: #fecaca; }
  .btn-sm.danger:hover { background: #fef2f2; }
  .btn-sm.primary { color: #1a3a2a; border-color: #bbf7d0; }
  .btn-sm.primary:hover { background: #f0fdf4; }

  /* Table */
  .pg-table { width: 100%; border-collapse: collapse; }
  .pg-table thead th { font-size: .64rem; letter-spacing: .1em; text-transform: uppercase; color: #9ca3af; font-weight: 500; padding: 9px 18px; text-align: left; border-bottom: 1px solid #f3f4f6; white-space: nowrap; background: #fafafa; }
  .pg-table tbody tr { border-bottom: 1px solid #f9fafb; transition: background .1s; }
  .pg-table tbody tr:last-child { border-bottom: none; }
  .pg-table tbody tr:hover { background: #fafafa; }
  .pg-table tbody td { padding: 11px 18px; font-size: .81rem; color: #111827; }
  .td-m { color: #9ca3af !important; font-size: .76rem !important; }

  /* Badges */
  .badge { display: inline-flex; align-items: center; padding: 2px 7px; border-radius: 20px; font-size: .62rem; font-weight: 500; }
  .b-sa    { background: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
  .b-admin { background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; }

  /* Self tag */
  .self-tag { display: inline-flex; align-items: center; gap: 4px; padding: 1px 7px; border-radius: 20px; font-size: .6rem; background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; margin-left: 6px; }

  /* Avatar inisial */
  .user-av { width: 26px; height: 26px; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center; font-size: .6rem; font-weight: 600; flex-shrink: 0; }

  /* Empty state */
  .empty-state { padding: 56px 20px; text-align: center; color: #d1d5db; }
  .empty-icon { font-size: 2rem; margin-bottom: 8px; }
  .empty-text { font-size: .82rem; }

  /* Catatan */
  .pg-note { margin-top: 14px; padding: 10px 14px; background: #fffbeb; border: 1px solid #fde68a; border-radius: 9px; font-size: .73rem; color: #92400e; display: flex; gap: 8px; align-items: flex-start; }

  /* Form (dipakai dalam Modal) */
  .fm-group { display: flex; flex-direction: column; gap: 5px; }
  .fm-label { font-size: .73rem; font-weight: 500; color: #374151; }
  .fm-label .req { color: #dc2626; margin-left: 2px; }
  .fm-input { height: 36px; border: 1.5px solid #e5e7eb; border-radius: 8px; padding: 0 11px; font-family: 'DM Sans', sans-serif; font-size: .82rem; color: #111827; outline: none; transition: border-color .15s; width: 100%; }
  .fm-input:focus { border-color: #1a3a2a; }
  .fm-select { height: 36px; border: 1.5px solid #e5e7eb; border-radius: 8px; padding: 0 11px; font-family: 'DM Sans', sans-serif; font-size: .82rem; color: #111827; outline: none; transition: border-color .15s; width: 100%; background: #fff; cursor: pointer; }
  .fm-select:focus { border-color: #1a3a2a; }
  .fm-hint { font-size: .68rem; color: #9ca3af; }
  .fm-err  { font-size: .68rem; color: #dc2626; }
  .fm-pw-wrap { position: relative; }
  .fm-pw-toggle { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: #9ca3af; display: flex; }
  .fm-pw-toggle:hover { color: #374151; }

  @keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
  .fu { animation: fadeUp .28s ease both; }
  .split-btn-wrap { position: relative; display: inline-flex; }
  .split-main { height: 27px; padding: 0 9px; border-radius: 6px 0 0 6px; font-family: 'DM Sans', sans-serif; font-size: .72rem; font-weight: 500; border: 1.5px solid #e5e7eb; border-right: none; cursor: pointer; display: flex; align-items: center; gap: 4px; background: #fff; color: #374151; transition: all .12s; white-space: nowrap; }
  .split-main:hover { background: #f9fafb; border-color: #d1d5db; }
  .split-caret { height: 27px; width: 22px; border-radius: 0 6px 6px 0; border: 1.5px solid #e5e7eb; background: #fff; color: #6b7280; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all .12s; }
  .split-caret:hover { background: #f9fafb; color: #374151; }
  .split-caret.open { background: #f3f4f6; }
  .split-dropdown { position: absolute; top: calc(100% + 4px); right: 0; background: #fff; border: 1px solid #e5e7eb; border-radius: 9px; box-shadow: 0 6px 24px rgba(0,0,0,.12); min-width: 165px; z-index: 50; overflow: hidden; animation: pgDdFade .12s ease; }
  @keyframes pgDdFade { from { opacity:0; transform:translateY(-4px); } to { opacity:1; transform:translateY(0); } }
  .split-dd-item { display: flex; align-items: center; gap: 8px; padding: 8px 13px; font-size: .79rem; color: #374151; cursor: pointer; border: none; background: none; width: 100%; text-align: left; font-family: 'DM Sans', sans-serif; transition: background .1s; white-space: nowrap; }
  .split-dd-item:hover { background: #f9fafb; }
  .split-dd-item.danger { color: #dc2626; }
  .split-dd-item.danger:hover { background: #fef2f2; }
  .split-dd-div { height: 1px; background: #f3f4f6; margin: 2px 0; }
`;

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Ic = {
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
  key: () => (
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
      <circle cx="8" cy="15" r="4" />
      <line x1="11.3" y1="11.3" x2="21" y2="1" />
      <line x1="21" y1="1" x2="17" y2="5" />
      <line x1="15" y1="3" x2="19" y2="7" />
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
      <path d="M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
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
  eyeOff: () => (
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
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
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
  shield: () => (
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
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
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
};

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function formatTgl(str) {
  if (!str) return "—";
  const d = new Date(str);
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getInisial(nama = "") {
  return nama
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

// ─── MODAL TAMBAH / EDIT PENGGUNA ─────────────────────────────────────────────
function ModalPengguna({ mode, data, sekolahList, onClose, onSave }) {
  const isEdit = mode === "edit";
  const [form, setForm] = useState({
    nama: data?.nama || "",
    username: data?.username || "",
    password: "",
    role: data?.role || "admin_sekolah",
    sekolah_id: data?.sekolah_id || "",
  });
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.nama.trim()) e.nama = "Nama wajib diisi";
    if (!form.username.trim()) e.username = "Username wajib diisi";
    if (!isEdit && !form.password)
      e.password = "Password wajib diisi untuk akun baru";
    if (form.role === "admin_sekolah" && !form.sekolah_id)
      e.sekolah_id = "Pilih sekolah untuk admin sekolah";
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }
    onSave(form);
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={isEdit ? "Edit Pengguna" : "Tambah Admin Baru"}
      maxWidth="max-w-lg"
      footer={
        <>
          <button
            onClick={onClose}
            style={{
              padding: "0 14px",
              height: 34,
              borderRadius: 8,
              border: "1.5px solid #e5e7eb",
              background: "#fff",
              color: "#374151",
              fontFamily: "DM Sans, sans-serif",
              fontSize: ".8rem",
              cursor: "pointer",
            }}
          >
            Batal
          </button>
          <button
            onClick={handleSave}
            style={{
              padding: "0 18px",
              height: 34,
              borderRadius: 8,
              border: "none",
              background: "#1a3a2a",
              color: "#fff",
              fontFamily: "DM Sans, sans-serif",
              fontSize: ".8rem",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            {isEdit ? "Simpan Perubahan" : "Tambah Admin"}
          </button>
        </>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {/* Nama */}
        <div className="fm-group">
          <label className="fm-label">
            Nama Lengkap<span className="req">*</span>
          </label>
          <input
            className="fm-input"
            value={form.nama}
            onChange={(e) => set("nama", e.target.value)}
            placeholder="Nama lengkap admin"
          />
          {errors.nama && <span className="fm-err">{errors.nama}</span>}
        </div>

        {/* Username */}
        <div className="fm-group">
          <label className="fm-label">
            Username<span className="req">*</span>
          </label>
          <input
            className="fm-input"
            value={form.username}
            onChange={(e) => set("username", e.target.value)}
            placeholder="username unik (tanpa spasi)"
          />
          {errors.username && <span className="fm-err">{errors.username}</span>}
        </div>

        {/* Password */}
        <div className="fm-group">
          <label className="fm-label">
            {isEdit ? "Password Baru" : "Password"}
            {!isEdit && <span className="req">*</span>}
          </label>
          <div className="fm-pw-wrap">
            <input
              className="fm-input"
              type={showPw ? "text" : "password"}
              value={form.password}
              onChange={(e) => set("password", e.target.value)}
              placeholder={
                isEdit
                  ? "Kosongkan jika tidak ingin mengubah"
                  : "Minimal 6 karakter"
              }
              style={{ paddingRight: 36 }}
            />
            <button
              className="fm-pw-toggle"
              onClick={() => setShowPw((v) => !v)}
            >
              {showPw ? <Ic.eyeOff /> : <Ic.eye />}
            </button>
          </div>
          {errors.password && <span className="fm-err">{errors.password}</span>}
          {isEdit && (
            <span className="fm-hint">
              Kosongkan jika tidak ingin mengubah password
            </span>
          )}
        </div>

        {/* Role */}
        <div className="fm-group">
          <label className="fm-label">
            Role<span className="req">*</span>
          </label>
          <select
            className="fm-select"
            value={form.role}
            onChange={(e) => set("role", e.target.value)}
          >
            <option value="superadmin">Superadmin</option>
            <option value="admin_sekolah">Admin Sekolah</option>
          </select>
        </div>

        {/* Sekolah (conditional) */}
        {form.role === "admin_sekolah" && (
          <div className="fm-group">
            <label className="fm-label">
              Sekolah<span className="req">*</span>
            </label>
            <select
              className="fm-select"
              value={form.sekolah_id}
              onChange={(e) => set("sekolah_id", e.target.value)}
            >
              <option value="">— Pilih Sekolah —</option>
              {sekolahList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama} ({s.jenjang})
                </option>
              ))}
            </select>
            {errors.sekolah_id && (
              <span className="fm-err">{errors.sekolah_id}</span>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}

// ─── MODAL RESET PASSWORD ─────────────────────────────────────────────────────
function ModalResetPw({ data, onClose, onSave }) {
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");

  const handleSave = () => {
    if (!pw || pw.length < 6) {
      setErr("Password minimal 6 karakter");
      return;
    }
    onSave(pw);
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Reset Password"
      maxWidth="max-w-sm"
      footer={
        <>
          <button
            onClick={onClose}
            style={{
              padding: "0 14px",
              height: 34,
              borderRadius: 8,
              border: "1.5px solid #e5e7eb",
              background: "#fff",
              color: "#374151",
              fontFamily: "DM Sans, sans-serif",
              fontSize: ".8rem",
              cursor: "pointer",
            }}
          >
            Batal
          </button>
          <button
            onClick={handleSave}
            style={{
              padding: "0 18px",
              height: 34,
              borderRadius: 8,
              border: "none",
              background: "#1a3a2a",
              color: "#fff",
              fontFamily: "DM Sans, sans-serif",
              fontSize: ".8rem",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Reset Password
          </button>
        </>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <p style={{ fontSize: ".82rem", color: "#6b7280" }}>
          Reset password untuk akun{" "}
          <strong style={{ color: "#111827" }}>{data.nama}</strong> (
          {data.username})
        </p>
        <div className="fm-group">
          <label className="fm-label">
            Password Baru<span className="req">*</span>
          </label>
          <div className="fm-pw-wrap">
            <input
              className="fm-input"
              type={show ? "text" : "password"}
              value={pw}
              onChange={(e) => {
                setPw(e.target.value);
                setErr("");
              }}
              placeholder="Minimal 6 karakter"
              style={{ paddingRight: 36 }}
            />
            <button className="fm-pw-toggle" onClick={() => setShow((v) => !v)}>
              {show ? <Ic.eyeOff /> : <Ic.eye />}
            </button>
          </div>
          {err && <span className="fm-err">{err}</span>}
        </div>
      </div>
    </Modal>
  );
}

// ─── PENGGUNA PAGE (konten utama) ─────────────────────────────────────────────
// ─── Split Button Pengguna ────────────────────────────────────────────────────
function SplitButtonPengguna({ p, isSelf, onEdit, onResetPw, onHapus }) {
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
          onEdit(p);
        }}
      >
        <Ic.edit /> Edit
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
          <button
            className="split-dd-item"
            onClick={() => {
              close();
              onResetPw(p);
            }}
          >
            <Ic.key /> Reset Password
          </button>
          {!isSelf && (
            <>
              <div className="split-dd-div" />
              <button
                className="split-dd-item danger"
                onClick={() => {
                  close();
                  onHapus(p);
                }}
              >
                <Ic.trash /> Hapus
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function PenggunaPage({ currentAdminId }) {
  const db = useDB();
  const toast = useToast();
  const { hashPassword } = useAdminAuth();

  // ─── State ──────────────────────────────────────────────────────────────
  const [pengguna, setPengguna] = useState([]);
  const [sekolahList, setSekolahList] = useState([]);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("semua");
  const [modal, setModal] = useState(null); // null | { type, data }
  const [confirmDel, setConfirmDel] = useState(null); // null | admin object

  // ─── Load data ──────────────────────────────────────────────────────────
  useEffect(() => {
    setPengguna(db.getAll("admin_user"));
    setSekolahList(db.getAll("sekolah"));
  }, []);

  function reloadPengguna() {
    setPengguna(db.getAll("admin_user"));
  }

  // ─── Helper nama sekolah ────────────────────────────────────────────────
  function getSekolahNama(id) {
    if (!id) return "—";
    const s = sekolahList.find((x) => x.id === id);
    return s ? `${s.nama} (${s.jenjang})` : "—";
  }
  const auth = useAdminAuth();
  const isSA = auth.isSuperAdmin();

  // ─── Filter ─────────────────────────────────────────────────────────────
  const filtered = pengguna.filter((p) => {
    const matchSearch =
      !search ||
      p.nama.toLowerCase().includes(search.toLowerCase()) ||
      p.username.toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole === "semua" || p.role === filterRole;
    return matchSearch && matchRole;
  });

  // ─── Handlers ───────────────────────────────────────────────────────────
  const handleSave = (form) => {
    if (modal.type === "tambah") {
      // Cek duplikat username
      const dup = db.findOne("admin_user", { username: form.username.trim() });
      if (dup) {
        toast.error("Username sudah digunakan");
        return;
      }

      const baru = {
        id: `adm${Date.now()}`,
        nama: form.nama.trim(),
        username: form.username.trim(),
        password_hash: hashPassword(form.password),
        role: form.role,
        sekolah_id: form.role === "superadmin" ? null : form.sekolah_id,
        created_by: currentAdminId,
        created_at: new Date().toISOString().slice(0, 10),
      };
      db.insert("admin_user", baru);
      toast.success("Admin baru berhasil ditambahkan");
    } else {
      // Edit — cek username dup (kecuali diri sendiri)
      const dup = db.findOne("admin_user", { username: form.username.trim() });
      if (dup && dup.id !== modal.data.id) {
        toast.error("Username sudah digunakan");
        return;
      }

      const updates = {
        nama: form.nama.trim(),
        username: form.username.trim(),
        role: form.role,
        sekolah_id: form.role === "superadmin" ? null : form.sekolah_id,
      };
      // Update password hanya jika diisi
      if (form.password) updates.password_hash = hashPassword(form.password);
      db.update("admin_user", modal.data.id, updates);
      toast.success("Data pengguna berhasil diperbarui");
    }
    setModal(null);
    reloadPengguna();
  };

  const handleResetPw = (newPw) => {
    db.update("admin_user", modal.data.id, {
      password_hash: hashPassword(newPw),
    });
    toast.success(`Password ${modal.data.username} berhasil direset`);
    setModal(null);
    reloadPengguna();
  };

  const handleHapus = () => {
    db.remove("admin_user", confirmDel.id);
    reloadPengguna();
    setConfirmDel(null);
    toast.success("Pengguna berhasil dihapus");
  };

  // ─── Stats ──────────────────────────────────────────────────────────────
  const countSA = pengguna.filter((p) => p.role === "superadmin").length;
  const countAdmin = pengguna.filter((p) => p.role === "admin_sekolah").length;

  const stats = [
    {
      label: "Total Pengguna",
      val: pengguna.length,
      color: "#1a3a2a",
      bg: "#f0fdf4",
      border: "#bbf7d0",
    },
    {
      label: "Superadmin",
      val: countSA,
      color: "#92400e",
      bg: "#fef3c7",
      border: "#fde68a",
    },
    {
      label: "Admin Sekolah",
      val: countAdmin,
      color: "#166534",
      bg: "#f0fdf4",
      border: "#bbf7d0",
    },
  ];

  // ─── Render ─────────────────────────────────────────────────────────────
  return (
    <div className="pg-pengguna fu">
      {/* Header */}
      <div style={{ marginBottom: 20 }}>
        <div className="pg-title">Manajemen Pengguna</div>
        <div className="pg-sub">
          Kelola akun admin dan superadmin sistem LPIH Malinau
        </div>
      </div>

      {/* Stats mini */}
      <div className="pg-stats">
        {stats.map((s) => (
          <div
            key={s.label}
            className="pg-stat-card"
            style={{ background: s.bg, border: `1px solid ${s.border}` }}
          >
            <span className="pg-stat-val" style={{ color: s.color }}>
              {s.val}
            </span>
            <span className="pg-stat-lbl" style={{ color: s.color }}>
              {s.label}
            </span>
          </div>
        ))}
      </div>

      {/* Table card */}
      <div className="pg-card">
        <div className="pg-card-head">
          <span className="pg-card-title">Daftar Pengguna Admin</span>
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
                placeholder="Cari nama / username…"
              />
            </div>
            {/* Filter role */}
            <select
              className="pg-filter-sel"
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
            >
              <option value="semua">Semua Role</option>
              <option value="superadmin">Superadmin</option>
              <option value="admin_sekolah">Admin Sekolah</option>
            </select>
            {/* Tambah */}
            <button
              className="btn-prim"
              onClick={() => setModal({ type: "tambah", data: null })}
            >
              <Ic.plus /> Tambah Admin
            </button>
          </div>
        </div>

        <div style={{ overflowX: "auto", borderRadius: "0 0 12px 12px" }}>
          <table className="pg-table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>Username</th>
                <th>Role</th>
                <th>Sekolah</th>
                <th>Tgl Dibuat</th>
                <th style={{ textAlign: "right" }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="empty-state">
                      <div className="empty-icon">👤</div>
                      <div className="empty-text">
                        Tidak ada pengguna ditemukan
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const isSelf = p.id === currentAdminId;
                  const isSA = p.role === "superadmin";
                  return (
                    <tr key={p.id}>
                      {/* Nama + avatar */}
                      <td>
                        <div
                          style={{
                            fontWeight: 500,
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                          }}
                        >
                          <span
                            className="user-av"
                            style={{
                              background: isSA ? "#fef3c7" : "#f0fdf4",
                              border: `1px solid ${isSA ? "#fde68a" : "#bbf7d0"}`,
                              color: isSA ? "#92400e" : "#1a3a2a",
                            }}
                          >
                            {getInisial(p.nama)}
                          </span>
                          <span>{p.nama}</span>
                          {isSelf && (
                            <span className="self-tag">
                              <Ic.shield /> Anda
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="td-m">{p.username}</td>
                      <td>
                        <span className={`badge ${isSA ? "b-sa" : "b-admin"}`}>
                          {isSA ? "Superadmin" : "Admin Sekolah"}
                        </span>
                      </td>
                      <td className="td-m">{getSekolahNama(p.sekolah_id)}</td>
                      <td className="td-m">{formatTgl(p.created_at)}</td>
                      <td>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "flex-end",
                          }}
                        >
                          <SplitButtonPengguna
                            p={p}
                            isSelf={isSelf}
                            onEdit={(p) => setModal({ type: "edit", data: p })}
                            onResetPw={(p) =>
                              setModal({ type: "resetpw", data: p })
                            }
                            onHapus={setConfirmDel}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Catatan */}
      <div className="pg-note">
        <Ic.shield />
        <span>
          Superadmin tidak dapat menghapus akun miliknya sendiri. Minimal harus
          ada satu superadmin aktif di sistem.
        </span>
      </div>

      {/* ── Modals ── */}
      {(modal?.type === "tambah" || modal?.type === "edit") && (
        <ModalPengguna
          mode={modal.type}
          data={modal.data}
          sekolahList={sekolahList}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
      {modal?.type === "resetpw" && (
        <ModalResetPw
          data={modal.data}
          onClose={() => setModal(null)}
          onSave={handleResetPw}
        />
      )}

      {/* ── ConfirmDialog Hapus ── */}
      <ConfirmDialog
        open={!!confirmDel}
        onClose={() => setConfirmDel(null)}
        onConfirm={handleHapus}
        title="Hapus Pengguna?"
        description={
          confirmDel
            ? `Hapus akun "${confirmDel.nama}" (${confirmDel.username})? Tindakan ini tidak bisa dibatalkan.`
            : ""
        }
        confirmLabel="Ya, Hapus"
        variant="danger"
      />
    </div>
  );
}

// ─── PAGE EXPORT ──────────────────────────────────────────────────────────────
export default function AdminPenggunaPage() {
  const navigate = useNavigate();
  const {
    isAuthenticated,
    requireSuperAdmin,
    getAdminSession,
    getAdminId,
    logout,
  } = useAdminAuth();

  // ─── RBAC Guard: harus login + harus superadmin ──────────────────────────
  useEffect(() => {
    if (!isAuthenticated()) navigate("/admin", { replace: true });
    else if (!requireSuperAdmin())
      navigate("/admin/dashboard", { replace: true });
  }, []);

  const auth = useAdminAuth();
  const isSA = auth.isSuperAdmin();
  const session = getAdminSession();
  const currentAdminId = getAdminId();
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
        <PenggunaPage currentAdminId={currentAdminId} />
      </AdminLayout>
    </>
  );
}
