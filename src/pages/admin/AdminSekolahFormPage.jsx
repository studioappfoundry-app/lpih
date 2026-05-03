import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import useAdminAuth from "../../hooks/useAdminAuth";
import useBackupRestore from "../../hooks/useBackupRestore";
import useDB from "../../hooks/useDB";
import WysiwygEditor from "../../components/ui/WysiwygEditor";

// ─── CSS ──────────────────────────────────────────────────────────────────────
const css = `
  .sf-page { padding: 26px 26px 56px; flex: 1; min-width: 0; }
  @media (max-width: 640px) { .sf-page { padding: 16px 14px 48px; } }
  .sf-topbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 22px; flex-wrap: wrap; gap: 10px; }
  .sf-back-btn { display: inline-flex; align-items: center; gap: 7px; padding: 7px 14px; border-radius: 8px; background: none; border: 1.5px solid #e5e7eb; font-size: .8rem; font-family: 'DM Sans', sans-serif; color: #6b7280; cursor: pointer; transition: all .14s; }
  .sf-back-btn:hover { background: #f9fafb; color: #111827; }
  .sf-title { font-family: 'Lora', serif; font-size: 1.15rem; font-weight: 600; color: #111827; }
  .sf-sub { font-size: .72rem; color: #9ca3af; margin-top: 2px; }
  .sf-actions { display: flex; align-items: center; gap: 8px; }
  .sf-layout { display: grid; grid-template-columns: 1fr 280px; gap: 18px; align-items: start; }
  @media (max-width: 900px) { .sf-layout { grid-template-columns: 1fr; } }
  .sf-card { background: #fff; border: 1px solid #f3f4f6; border-radius: 12px; overflow: hidden; margin-bottom: 14px; }
  .sf-card-head { padding: 12px 18px; border-bottom: 1px solid #f3f4f6; font-size: .8rem; font-weight: 500; color: #374151; }
  .sf-card-body { padding: 18px; display: flex; flex-direction: column; gap: 14px; }
  .sf-meta-card { background: #fff; border: 1px solid #f3f4f6; border-radius: 12px; overflow: hidden; margin-bottom: 14px; }
  .sf-meta-head { padding: 10px 16px; border-bottom: 1px solid #f3f4f6; font-size: .78rem; font-weight: 500; color: #374151; }
  .sf-meta-body { padding: 14px 16px; display: flex; flex-direction: column; gap: 12px; }
  .btn-primary { display: inline-flex; align-items: center; gap: 7px; padding: 9px 18px; border-radius: 8px; background: #1a3a2a; color: #fff; border: none; font-size: .82rem; font-family: 'DM Sans', sans-serif; font-weight: 500; cursor: pointer; transition: background .14s; white-space: nowrap; }
  .btn-primary:hover { background: #0f2318; }
  .btn-ghost { display: inline-flex; align-items: center; gap: 7px; padding: 8px 16px; border-radius: 8px; background: none; color: #6b7280; border: 1.5px solid #e5e7eb; font-size: .82rem; font-family: 'DM Sans', sans-serif; cursor: pointer; transition: all .14s; white-space: nowrap; }
  .btn-ghost:hover { background: #f9fafb; color: #111827; }
  .fm-group { display: flex; flex-direction: column; gap: 5px; }
  .fm-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  @media (max-width: 560px) { .fm-row { grid-template-columns: 1fr; } }
  .fm-label { font-size: .73rem; font-weight: 500; color: #374151; }
  .fm-label .req { color: #dc2626; margin-left: 2px; }
  .fm-input { height: 36px; border: 1.5px solid #e5e7eb; border-radius: 8px; padding: 0 11px; font-family: 'DM Sans', sans-serif; font-size: .82rem; color: #111827; outline: none; transition: border-color .15s; width: 100%; box-sizing: border-box; }
  .fm-input:focus { border-color: #1a3a2a; }
  .fm-select { height: 36px; border: 1.5px solid #e5e7eb; border-radius: 8px; padding: 0 11px; font-family: 'DM Sans', sans-serif; font-size: .82rem; color: #111827; outline: none; transition: border-color .15s; width: 100%; background: #fff; cursor: pointer; }
  .fm-select:focus { border-color: #1a3a2a; }
  .fm-hint { font-size: .68rem; color: #9ca3af; }
  .fm-error { font-size: .68rem; color: #dc2626; }
  .upload-box { border: 1.5px dashed #d1d5db; border-radius: 8px; padding: 12px; display: flex; align-items: center; gap: 10px; cursor: pointer; transition: border-color .15s, background .15s; }
  .upload-box:hover { border-color: #1a3a2a; background: #f9fafb; }
  .upload-preview { width: 44px; height: 44px; border-radius: 7px; object-fit: cover; border: 1px solid #f3f4f6; flex-shrink: 0; }
  .upload-placeholder { width: 44px; height: 44px; border-radius: 7px; background: #f9fafb; border: 1px solid #f3f4f6; display: flex; align-items: center; justify-content: center; color: #d1d5db; flex-shrink: 0; }
  .assign-tab { display: flex; gap: 4px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 3px; }
  .assign-tab-btn { flex: 1; padding: 5px 10px; border-radius: 6px; font-size: .75rem; font-family: 'DM Sans', sans-serif; border: none; background: none; color: #6b7280; cursor: pointer; transition: all .12s; white-space: nowrap; display: flex; align-items: center; justify-content: center; gap: 4px; }
  .assign-tab-btn.act { background: #fff; color: #111827; font-weight: 500; box-shadow: 0 1px 4px rgba(0,0,0,.08); }
  .form-toast { position: fixed; bottom: 24px; right: 24px; background: #dc2626; color: #fff; padding: 11px 18px; border-radius: 9px; font-size: .82rem; z-index: 100; box-shadow: 0 4px 16px rgba(0,0,0,.15); animation: toastIn .2s ease; }
  @keyframes toastIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
`;

// ─── ICONS ────────────────────────────────────────────────────────────────────
const IcArrowLeft = () => (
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
    <path d="M19 12H5M12 5l-7 7 7 7" />
  </svg>
);
const IcCheck = () => (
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
);
const IcUserPlus = () => (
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
    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="8.5" cy="7" r="4" />
    <line x1="20" y1="8" x2="20" y2="14" />
    <line x1="17" y1="11" x2="23" y2="11" />
  </svg>
);
const IcImage = () => (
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
);

// ─── IMAGE UPLOAD ─────────────────────────────────────────────────────────────
function ImageUpload({ label, value, onChange, hint }) {
  const ref = useRef(null);
  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onChange(ev.target.result);
    reader.readAsDataURL(file);
  };
  return (
    <div className="fm-group">
      <label className="fm-label">{label}</label>
      <div className="upload-box" onClick={() => ref.current.click()}>
        {value ? (
          <img src={value} alt="preview" className="upload-preview" />
        ) : (
          <div className="upload-placeholder">
            <IcImage />
          </div>
        )}
        <div>
          <div
            style={{ fontSize: ".78rem", color: "#374151", fontWeight: 500 }}
          >
            {value ? "Ganti gambar" : "Upload gambar"}
          </div>
          {hint && (
            <div className="fm-hint" style={{ marginTop: 2 }}>
              {hint}
            </div>
          )}
        </div>
      </div>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handleFile}
      />
    </div>
  );
}

// ─── PAGE COMPONENT ───────────────────────────────────────────────────────────
export default function AdminSekolahFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { isAuthenticated, requireSuperAdmin, getAdminSession, logout } =
    useAdminAuth();
  const db = useDB();
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!isAuthenticated()) navigate("/admin", { replace: true });
    else if (!requireSuperAdmin())
      navigate("/admin/dashboard", { replace: true });
  }, []);

  const session = getAdminSession();
  const admin = session
    ? { nama: session.nama, role: session.role, sekolah_id: session.sekolah_id }
    : { nama: "Admin", role: "superadmin", sekolah_id: null };

  const isEdit = !!id;
  const existingData = isEdit ? db.getById("sekolah", id) : null;

  // Load admin users from db or fallback
  const adminUsers = db.getAll("admin_user");

  // Form state
  const [form, setForm] = useState({
    nama: existingData?.nama || "",
    jenjang: existingData?.jenjang || "SD",
    foto: existingData?.foto || "",
    deskripsi: existingData?.deskripsi || "",
    no_admin_wa: existingData?.no_admin_wa || "",
    admin_id: existingData?.admin_id || "",
  });
  const [assignTab, setAssignTab] = useState("existing");
  const [newAdmin, setNewAdmin] = useState({
    nama: "",
    username: "",
    password: "",
  });
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setNA = (k, v) => setNewAdmin((f) => ({ ...f, [k]: v }));

  const availableAdmins = adminUsers.filter(
    (a) =>
      a.role === "admin_sekolah" &&
      (!a.sekolah_id || a.sekolah_id === existingData?.id),
  );

  const validate = () => {
    const e = {};
    if (!form.nama.trim()) e.nama = "Nama sekolah wajib diisi";
    if (!form.jenjang) e.jenjang = "Jenjang wajib dipilih";
    if (assignTab === "new") {
      if (!newAdmin.nama.trim()) e.newNama = "Nama admin wajib diisi";
      if (!newAdmin.username.trim()) e.newUsername = "Username wajib diisi";
      if (!newAdmin.password || newAdmin.password.length < 6)
        e.newPassword = "Password minimal 6 karakter";
    }
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }

    let admin_id = form.admin_id || null;

    if (assignTab === "new" && newAdmin.nama) {
      const newId = db.generateId("adm");
      db.insert("admin_user", {
        id: newId,
        nama: newAdmin.nama,
        username: newAdmin.username,
        password: newAdmin.password,
        role: "admin_sekolah",
        sekolah_id: null,
      });
      admin_id = newId;
    }

    if (isEdit) {
      db.update("sekolah", id, { ...form, admin_id });
    } else {
      db.insert("sekolah", {
        ...form,
        admin_id,
        id: db.generateId("sch"),
        siswa_aktif: 0,
        created_at: new Date().toISOString().slice(0, 10),
      });
    }

    navigate("/admin/sekolah");
  };

  function handleLogout() {
    logout();
    navigate("/admin", { replace: true });
  }
  const { handleBackup, handleRestore } = useBackupRestore();

  return (
    <>
      <style>{css}</style>
      <AdminLayout
        admin={admin}
        onLogout={handleLogout}
        onBackup={handleBackup}
        onRestore={handleRestore}
      >
        <div className="sf-page">
          {/* Topbar */}
          <div className="sf-topbar">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button
                className="sf-back-btn"
                onClick={() => navigate("/admin/sekolah")}
              >
                <IcArrowLeft /> Kembali
              </button>
              <div>
                <div className="sf-title">
                  {isEdit ? "Edit Sekolah" : "Tambah Sekolah Baru"}
                </div>
                <div className="sf-sub">
                  {isEdit
                    ? `Mengedit: ${existingData?.nama || ""}`
                    : "Tambah unit sekolah baru ke LPIH Malinau"}
                </div>
              </div>
            </div>
            <div className="sf-actions">
              <button
                className="btn-ghost"
                onClick={() => navigate("/admin/sekolah")}
              >
                Batal
              </button>
              <button className="btn-primary" onClick={handleSave}>
                <IcCheck /> {isEdit ? "Simpan Perubahan" : "Tambah Sekolah"}
              </button>
            </div>
          </div>

          <div className="sf-layout">
            {/* Kolom kiri */}
            <div>
              {/* Nama + Jenjang */}
              <div className="sf-card">
                <div className="sf-card-head">Identitas Sekolah</div>
                <div className="sf-card-body">
                  <div className="fm-row">
                    <div className="fm-group">
                      <label className="fm-label">
                        Nama Sekolah <span className="req">*</span>
                      </label>
                      <input
                        className="fm-input"
                        value={form.nama}
                        onChange={(e) => set("nama", e.target.value)}
                        placeholder="cth. SD Integral Malinau"
                      />
                      {errors.nama && (
                        <span className="fm-error">{errors.nama}</span>
                      )}
                    </div>
                    <div className="fm-group">
                      <label className="fm-label">
                        Jenjang <span className="req">*</span>
                      </label>
                      <select
                        className="fm-select"
                        value={form.jenjang}
                        onChange={(e) => set("jenjang", e.target.value)}
                      >
                        <option value="TK">TK</option>
                        <option value="SD">SD</option>
                        <option value="SMP">SMP</option>
                        <option value="SMA">SMA</option>
                      </select>
                    </div>
                  </div>

                  {/* No WA */}
                  <div className="fm-group">
                    <label className="fm-label">No. WhatsApp Admin</label>
                    <input
                      className="fm-input"
                      value={form.no_admin_wa}
                      onChange={(e) => set("no_admin_wa", e.target.value)}
                      placeholder="628xxxxxxxxxx"
                    />
                    <span className="fm-hint">
                      Format internasional tanpa + (cth. 6281234567890)
                    </span>
                  </div>
                </div>
              </div>

              {/* Deskripsi WYSIWYG */}
              <div className="sf-card">
                <div className="sf-card-head">Deskripsi Sekolah</div>
                <WysiwygEditor
                  value={form.deskripsi}
                  onChange={(v) => set("deskripsi", v)}
                  placeholder="Deskripsi sekolah — bisa pakai heading, list, link, gambar…"
                  minHeight="280px"
                  showCharCount={false}
                />
                <div
                  style={{
                    padding: "8px 16px 12px",
                    fontSize: ".7rem",
                    color: "#9ca3af",
                  }}
                >
                  Konten ini akan tampil di halaman detail sekolah publik.
                </div>
              </div>

              {/* Assign Admin */}
              <div className="sf-card">
                <div className="sf-card-head">Assign Admin Sekolah</div>
                <div className="sf-card-body">
                  <div className="assign-tab">
                    <button
                      className={`assign-tab-btn${assignTab === "existing" ? " act" : ""}`}
                      onClick={() => setAssignTab("existing")}
                    >
                      Pilih Admin Ada
                    </button>
                    <button
                      className={`assign-tab-btn${assignTab === "new" ? " act" : ""}`}
                      onClick={() => setAssignTab("new")}
                    >
                      <IcUserPlus /> Buat Admin Baru
                    </button>
                  </div>

                  {assignTab === "existing" ? (
                    <>
                      <select
                        className="fm-select"
                        value={form.admin_id}
                        onChange={(e) => set("admin_id", e.target.value)}
                      >
                        <option value="">— Tanpa Admin (assign nanti) —</option>
                        {availableAdmins.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.nama} ({a.username})
                          </option>
                        ))}
                      </select>
                      <span className="fm-hint">
                        Hanya admin sekolah yang belum ter-assign ditampilkan
                      </span>
                    </>
                  ) : (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 10,
                        background: "#f9fafb",
                        border: "1px solid #f3f4f6",
                        borderRadius: 9,
                        padding: "12px 14px",
                      }}
                    >
                      <div style={{ fontSize: ".72rem", color: "#6b7280" }}>
                        Akun admin baru akan dibuat otomatis dan di-assign ke
                        sekolah ini.
                      </div>
                      <div className="fm-group">
                        <label className="fm-label">
                          Nama Lengkap <span className="req">*</span>
                        </label>
                        <input
                          className="fm-input"
                          value={newAdmin.nama}
                          onChange={(e) => setNA("nama", e.target.value)}
                          placeholder="Nama lengkap admin"
                        />
                        {errors.newNama && (
                          <span className="fm-error">{errors.newNama}</span>
                        )}
                      </div>
                      <div className="fm-row">
                        <div className="fm-group">
                          <label className="fm-label">
                            Username <span className="req">*</span>
                          </label>
                          <input
                            className="fm-input"
                            value={newAdmin.username}
                            onChange={(e) => setNA("username", e.target.value)}
                            placeholder="username unik"
                          />
                          {errors.newUsername && (
                            <span className="fm-error">
                              {errors.newUsername}
                            </span>
                          )}
                        </div>
                        <div className="fm-group">
                          <label className="fm-label">
                            Password <span className="req">*</span>
                          </label>
                          <input
                            className="fm-input"
                            type="password"
                            value={newAdmin.password}
                            onChange={(e) => setNA("password", e.target.value)}
                            placeholder="Min. 6 karakter"
                          />
                          {errors.newPassword && (
                            <span className="fm-error">
                              {errors.newPassword}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Kolom kanan */}
            <div>
              {/* Foto sekolah saja - logo dihapus karena tidak dipakai di kartu */}
              <div className="sf-meta-card">
                <div className="sf-meta-head">Foto Sekolah</div>
                <div className="sf-meta-body">
                  <ImageUpload
                    label=""
                    value={form.foto}
                    onChange={(v) => set("foto", v)}
                    hint="Tampil di halaman publik sekolah"
                  />
                </div>
              </div>

              {/* Info */}
              <div
                style={{
                  background: "#f0fdf4",
                  border: "1px solid #bbf7d0",
                  borderRadius: 10,
                  padding: "12px 14px",
                }}
              >
                <div
                  style={{
                    fontSize: ".72rem",
                    fontWeight: 500,
                    color: "#166534",
                    marginBottom: 4,
                  }}
                >
                  💡 Tips
                </div>
                <div
                  style={{
                    fontSize: ".72rem",
                    color: "#4b7c5b",
                    lineHeight: 1.6,
                  }}
                >
                  Foto tampil di halaman publik sekolah. Gunakan foto dengan
                  rasio landscape untuk hasil terbaik.
                </div>
              </div>
            </div>
          </div>
        </div>

        {toast && <div className="form-toast">{toast}</div>}
      </AdminLayout>
    </>
  );
}
