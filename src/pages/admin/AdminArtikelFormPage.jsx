import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import useAdminAuth from "../../hooks/useAdminAuth";
import useBackupRestore from "../../hooks/useBackupRestore";
import useDB from "../../hooks/useDB";
import WysiwygEditor from "../../components/ui/WysiwygEditor";

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const KATEGORI_LIST = [
  "Pengumuman",
  "Kegiatan",
  "Prestasi",
  "Akademik",
  "Informasi PPDB",
  "Lainnya",
];
const MAX_TAGS = 8;
const MAX_TAG_LEN = 24;

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const css = `
  .ed-page { padding: 26px 26px 56px; flex: 1; min-width: 0; }
  @media (max-width: 640px) { .ed-page { padding: 16px 14px 48px; } }
  .ed-topbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 22px; flex-wrap: wrap; gap: 10px; }
  .ed-back-btn { display: inline-flex; align-items: center; gap: 7px; padding: 7px 14px; border-radius: 8px; background: none; border: 1.5px solid #e5e7eb; font-size: .8rem; font-family: 'DM Sans', sans-serif; color: #6b7280; cursor: pointer; transition: all .14s; }
  .ed-back-btn:hover { background: #f9fafb; color: #111827; }
  .ed-title-h { font-family: 'Lora', serif; font-size: 1.15rem; font-weight: 600; color: #111827; }
  .ed-sub { font-size: .72rem; color: #9ca3af; margin-top: 2px; }
  .ed-actions { display: flex; align-items: center; gap: 8px; }
  .ed-layout { display: grid; grid-template-columns: 1fr 280px; gap: 18px; align-items: start; }
  @media (max-width: 900px) { .ed-layout { grid-template-columns: 1fr; } }
  .ed-card { background: #fff; border: 1px solid #f3f4f6; border-radius: 12px; overflow: hidden; margin-bottom: 14px; }
  .ed-card-body { padding: 18px; }
  .ed-meta-card { background: #fff; border: 1px solid #f3f4f6; border-radius: 12px; overflow: hidden; margin-bottom: 14px; }
  .ed-meta-head { padding: 10px 16px; border-bottom: 1px solid #f3f4f6; font-size: .78rem; font-weight: 500; color: #374151; }
  .ed-meta-body { padding: 14px 16px; display: flex; flex-direction: column; gap: 12px; }
  .ed-meta-row { display: flex; flex-direction: column; gap: 5px; }
  .ed-label { font-size: .73rem; font-weight: 500; color: #374151; }
  .ed-input { height: 36px; border: 1.5px solid #e5e7eb; border-radius: 8px; padding: 0 11px; font-family: 'DM Sans', sans-serif; font-size: .82rem; color: #111827; outline: none; transition: border-color .15s; width: 100%; }
  .ed-input:focus { border-color: #1a3a2a; }
  .ar-select { height: 36px; border: 1.5px solid #e5e7eb; border-radius: 8px; padding: 0 11px; font-family: 'DM Sans', sans-serif; font-size: .82rem; color: #111827; outline: none; width: 100%; background: #fff; cursor: pointer; }
  .ar-select:focus { border-color: #1a3a2a; }
  .ed-slug-wrap { display: flex; align-items: center; border: 1.5px solid #e5e7eb; border-radius: 8px; overflow: hidden; transition: border-color .15s; }
  .ed-slug-wrap:focus-within { border-color: #1a3a2a; }
  .ed-slug-prefix { padding: 0 8px; background: #f9fafb; color: #9ca3af; font-size: .78rem; white-space: nowrap; border-right: 1px solid #e5e7eb; height: 36px; display: flex; align-items: center; }
  .ed-slug-input { flex: 1; border: none; outline: none; padding: 0 10px; font-size: .8rem; color: #374151; font-family: 'DM Sans', sans-serif; height: 36px; background: transparent; }
  .btn-primary { display: inline-flex; align-items: center; gap: 7px; padding: 9px 18px; border-radius: 8px; background: #1a3a2a; color: #fff; border: none; font-size: .82rem; font-family: 'DM Sans', sans-serif; font-weight: 500; cursor: pointer; transition: background .14s; white-space: nowrap; }
  .btn-primary:hover { background: #0f2318; }
  .btn-ghost { display: inline-flex; align-items: center; gap: 7px; padding: 8px 16px; border-radius: 8px; background: none; color: #6b7280; border: 1.5px solid #e5e7eb; font-size: .82rem; font-family: 'DM Sans', sans-serif; cursor: pointer; transition: all .14s; white-space: nowrap; }
  .btn-ghost:hover { background: #f9fafb; color: #111827; }
  /* Tags */
  .ed-tags-wrap { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; min-height: 36px; border: 1.5px solid #e5e7eb; border-radius: 8px; padding: 5px 9px; cursor: text; transition: border-color .15s; }
  .ed-tags-wrap:focus-within { border-color: #1a3a2a; }
  .ed-tag-chip { display: inline-flex; align-items: center; gap: 3px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 20px; padding: 1px 6px 1px 8px; font-size: .72rem; color: #166534; }
  .ed-tag-x { background: none; border: none; cursor: pointer; color: #9ca3af; display: flex; align-items: center; padding: 0; line-height: 1; font-size: .85rem; }
  .ed-tag-x:hover { color: #dc2626; }
  .ed-tag-input { border: none; outline: none; font-size: .78rem; color: #374151; font-family: 'DM Sans', sans-serif; background: transparent; min-width: 120px; flex: 1; }
  .ed-tag-hint { font-size: .65rem; color: #9ca3af; margin-top: 4px; }
  /* Thumbnail */
  .ed-thumb-area { display: flex; flex-direction: column; gap: 8px; }
  .ed-thumb-dropzone { border: 1.5px dashed #d1d5db; border-radius: 9px; padding: 18px 16px; text-align: center; cursor: pointer; transition: border-color .15s, background .15s; }
  .ed-thumb-dropzone:hover { border-color: #1a3a2a; background: #f9fafb; }
  .ed-thumb-ico { display: flex; justify-content: center; color: #d1d5db; margin-bottom: 7px; }
  .ed-thumb-lbl { font-size: .8rem; color: #374151; font-weight: 500; }
  .ed-thumb-sub { font-size: .67rem; color: #9ca3af; margin-top: 2px; }
  .ed-thumb-preview { display: flex; align-items: center; gap: 8px; background: #f0fdf4; border: 1.5px solid #bbf7d0; border-radius: 8px; padding: 7px 10px; }
  .ed-thumb-fname { font-size: .78rem; color: #166534; flex: 1; }
  .ed-thumb-remove { background: none; border: none; cursor: pointer; color: #9ca3af; display: flex; align-items: center; padding: 2px; border-radius: 4px; }
  .ed-thumb-remove:hover { color: #dc2626; background: #fef2f2; }
  /* Pub toggle */
  .ed-pub-toggle { width: 100%; display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; border-radius: 9px; border: 1.5px solid #e5e7eb; background: #f9fafb; cursor: pointer; transition: all .15s; }
  .ed-pub-toggle.on { background: #f0fdf4; border-color: #bbf7d0; }
  .ed-pub-toggle-left { text-align: left; }
  .ed-pub-toggle-lbl { font-size: .8rem; font-weight: 500; color: #374151; display: block; }
  .ed-pub-toggle.on .ed-pub-toggle-lbl { color: #166534; }
  .ed-pub-toggle-sub { font-size: .67rem; color: #9ca3af; }
  .ed-switch { width: 34px; height: 18px; border-radius: 20px; background: #e5e7eb; position: relative; transition: background .2s; flex-shrink: 0; }
  .ed-switch.on { background: #1a3a2a; }
  .ed-switch-track {}
  .ed-switch-thumb { position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.2); transition: left .2s; }
  .ed-switch.on .ed-switch-thumb { left: 18px; }
  /* Toast */
  .form-toast { position: fixed; bottom: 24px; right: 24px; background: #1a3a2a; color: #f0fdf4; padding: 11px 18px; border-radius: 9px; font-size: .82rem; z-index: 100; box-shadow: 0 4px 16px rgba(0,0,0,.15); display: flex; align-items: center; gap: 8px; animation: toastIn .2s ease; }
  @keyframes toastIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
`;

// ─── ICON ─────────────────────────────────────────────────────────────────────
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

// ─── TAG CHIP INPUT ───────────────────────────────────────────────────────────
function TagChipInput({ tags, onChange }) {
  const [inputVal, setInputVal] = useState("");
  const inputRef = useRef(null);

  const addTag = (raw) => {
    const val = raw
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");
    if (
      !val ||
      tags.includes(val) ||
      tags.length >= MAX_TAGS ||
      val.length > MAX_TAG_LEN
    )
      return;
    onChange([...tags, val]);
    setInputVal("");
  };

  const removeTag = (idx) => onChange(tags.filter((_, i) => i !== idx));

  const handleKeyDown = (e) => {
    if (["Enter", ",", "Tab"].includes(e.key)) {
      e.preventDefault();
      addTag(inputVal);
    } else if (e.key === "Backspace" && inputVal === "" && tags.length > 0)
      onChange(tags.slice(0, -1));
  };

  return (
    <div>
      <div className="ed-tags-wrap" onClick={() => inputRef.current?.focus()}>
        {tags.map((tag, i) => (
          <span key={tag} className="ed-tag-chip">
            #{tag}
            <button
              className="ed-tag-x"
              onMouseDown={(e) => {
                e.preventDefault();
                removeTag(i);
              }}
            >
              ×
            </button>
          </span>
        ))}
        {tags.length < MAX_TAGS && (
          <input
            ref={inputRef}
            className="ed-tag-input"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => {
              if (inputVal.trim()) addTag(inputVal);
            }}
            placeholder={
              tags.length === 0 ? "Tambahkan tag lalu tekan Enter..." : ""
            }
          />
        )}
      </div>
      <div className="ed-tag-hint">
        Tekan <strong>Enter</strong>, <strong>koma</strong>, atau{" "}
        <strong>Tab</strong> untuk menambah tag · Maks {MAX_TAGS} tag ·{" "}
        {tags.length}/{MAX_TAGS}
      </div>
    </div>
  );
}

// ─── THUMBNAIL UPLOAD ─────────────────────────────────────────────────────────
function ThumbnailUpload({ value, onChange }) {
  const fileRef = useRef(null);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (file?.type.startsWith("image/")) {
      onChange(file.name);
      e.target.value = "";
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file?.type.startsWith("image/")) onChange(file.name);
  };

  return (
    <div className="ed-thumb-area">
      {value ? (
        <div className="ed-thumb-preview">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#16a34a"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          <span className="ed-thumb-fname">{value}</span>
          <button
            className="ed-thumb-remove"
            onClick={() => onChange("")}
            title="Hapus thumbnail"
          >
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      ) : (
        <div
          className="ed-thumb-dropzone"
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
        >
          <div className="ed-thumb-ico">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </div>
          <div className="ed-thumb-lbl">Klik untuk pilih gambar</div>
          <div className="ed-thumb-sub">
            atau drag &amp; drop di sini · JPG, PNG, WebP
          </div>
        </div>
      )}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handleFile}
      />
      {value && (
        <div style={{ fontSize: ".67rem", color: "#9ca3af" }}>
          Hanya nama file yang disimpan. Pastikan file tersedia di folder assets
          proyek.
        </div>
      )}
    </div>
  );
}

// ─── EDITOR FORM PAGE ─────────────────────────────────────────────────────────
export default function AdminArtikelFormPage() {
  const navigate = useNavigate();
  const { id } = useParams(); // undefined = tambah baru, string = edit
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

  // Load data jika mode edit
  const isEdit = !!id;
  const existingData = isEdit ? db.getById("artikel", id) : null;

  // Form state
  const [judul, setJudul] = useState(existingData?.judul || "");
  const [slug, setSlug] = useState(existingData?.slug || "");
  const [slugManual, setSlugManual] = useState(false);
  const [kategori, setKategori] = useState(
    existingData?.kategori || KATEGORI_LIST[0],
  );
  const [author, setAuthor] = useState(existingData?.author || admin.nama);
  const [tanggal, setTanggal] = useState(
    existingData?.tanggal || new Date().toISOString().slice(0, 10),
  );
  const [published, setPublished] = useState(existingData?.published ?? false);
  const [tags, setTags] = useState(existingData?.tags || []);
  const [thumbnail, setThumbnail] = useState(existingData?.thumbnail || "");
  const [konten, setKonten] = useState(
    existingData?.konten || existingData?.konten_wysiwyg || "",
  );

  const handleJudulChange = (val) => {
    setJudul(val);
    if (!slugManual) setSlug(slugify(val));
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const handleSave = () => {
    if (!judul.trim()) {
      showToast("Judul artikel wajib diisi");
      return;
    }

    const payload = {
      id: existingData?.id || db.generateId("art"),
      judul,
      slug: slug || slugify(judul),
      kategori,
      author,
      tanggal,
      published,
      thumbnail,
      tags,
      konten,
      konten_wysiwyg: konten, // backward compat dengan seed
    };

    if (isEdit) {
      db.update("artikel", id, payload);
    } else {
      payload.created_at = new Date().toISOString();
      db.insert("artikel", payload);
    }

    navigate("/admin/artikel");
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
        <div className="ed-page">
          {/* Topbar */}
          <div className="ed-topbar">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button
                className="ed-back-btn"
                onClick={() => navigate("/admin/artikel")}
              >
                <IcArrowLeft /> Kembali
              </button>
              <div>
                <div className="ed-title-h">
                  {isEdit ? "Edit Artikel" : "Tulis Artikel Baru"}
                </div>
                <div className="ed-sub">
                  {isEdit
                    ? `Mengedit: ${existingData?.judul || ""}`
                    : "Buat konten baru untuk blog LPIH"}
                </div>
              </div>
            </div>
            <div className="ed-actions">
              <button
                className="btn-ghost"
                onClick={() => navigate("/admin/artikel")}
              >
                Batal
              </button>
              <button className="btn-primary" onClick={handleSave}>
                <IcCheck /> {isEdit ? "Simpan Perubahan" : "Terbitkan Artikel"}
              </button>
            </div>
          </div>

          <div className="ed-layout">
            {/* Kolom kiri — konten */}
            <div>
              {/* Judul + Slug */}
              <div className="ed-card">
                <div
                  className="ed-card-body"
                  style={{ display: "flex", flexDirection: "column", gap: 14 }}
                >
                  <div>
                    <label className="ed-label">
                      Judul Artikel <span style={{ color: "#dc2626" }}>*</span>
                    </label>
                    <input
                      className="ed-input"
                      placeholder="Masukkan judul artikel..."
                      value={judul}
                      onChange={(e) => handleJudulChange(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="ed-label">Slug URL</label>
                    <div className="ed-slug-wrap">
                      <span className="ed-slug-prefix">/blog/</span>
                      <input
                        className="ed-slug-input"
                        placeholder="slug-artikel"
                        value={slug}
                        onChange={(e) => {
                          setSlug(e.target.value);
                          setSlugManual(true);
                        }}
                      />
                    </div>
                    <div
                      style={{
                        fontSize: ".65rem",
                        color: "#9ca3af",
                        marginTop: 4,
                      }}
                    >
                      Auto-generate dari judul. Bisa diedit manual.
                    </div>
                  </div>
                </div>
              </div>

              {/* Konten WYSIWYG */}
              <div className="ed-card">
                <div
                  style={{
                    padding: "12px 16px 0",
                    borderBottom: "1px solid #f3f4f6",
                  }}
                >
                  <span
                    style={{
                      fontSize: ".78rem",
                      fontWeight: 500,
                      color: "#374151",
                    }}
                  >
                    Konten Artikel
                  </span>
                </div>
                <WysiwygEditor
                  value={konten}
                  onChange={setKonten}
                  placeholder="Mulai menulis konten artikel di sini..."
                  minHeight="420px"
                  showCharCount={true}
                />
              </div>
            </div>

            {/* Kolom kanan — meta */}
            <div>
              {/* Thumbnail */}
              <div className="ed-meta-card">
                <div className="ed-meta-head">Gambar Thumbnail</div>
                <div className="ed-meta-body">
                  <ThumbnailUpload value={thumbnail} onChange={setThumbnail} />
                </div>
              </div>

              {/* Tags */}
              <div className="ed-meta-card">
                <div className="ed-meta-head">Tag Artikel</div>
                <div className="ed-meta-body">
                  <TagChipInput tags={tags} onChange={setTags} />
                </div>
              </div>

              {/* Published toggle */}
              <div className="ed-meta-card">
                <div className="ed-meta-head">Status Publikasi</div>
                <div className="ed-meta-body">
                  <button
                    className={`ed-pub-toggle${published ? " on" : ""}`}
                    onClick={() => setPublished((p) => !p)}
                  >
                    <div className="ed-pub-toggle-left">
                      <span className="ed-pub-toggle-lbl">
                        {published ? "Published" : "Draft"}
                      </span>
                      <span className="ed-pub-toggle-sub">
                        {published
                          ? "Tampil di blog publik"
                          : "Tersimpan sebagai draft"}
                      </span>
                    </div>
                    <div className={`ed-switch${published ? " on" : ""}`}>
                      <div className="ed-switch-track" />
                      <div className="ed-switch-thumb" />
                    </div>
                  </button>
                </div>
              </div>

              {/* Informasi Artikel */}
              <div className="ed-meta-card">
                <div className="ed-meta-head">Informasi Artikel</div>
                <div className="ed-meta-body">
                  <div className="ed-meta-row">
                    <label className="ed-label">Kategori</label>
                    <select
                      className="ar-select"
                      value={kategori}
                      onChange={(e) => setKategori(e.target.value)}
                    >
                      {KATEGORI_LIST.map((k) => (
                        <option key={k} value={k}>
                          {k}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="ed-meta-row">
                    <label className="ed-label">Author</label>
                    <input
                      className="ed-input"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      placeholder="Nama penulis"
                    />
                  </div>
                  <div className="ed-meta-row">
                    <label className="ed-label">Tanggal Terbit</label>
                    <input
                      className="ed-input"
                      type="date"
                      value={tanggal}
                      onChange={(e) => setTanggal(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Tips */}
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
                  Atur status ke <strong>Published</strong> agar artikel
                  langsung tampil di halaman Blog publik. Draft hanya terlihat
                  dari panel admin.
                </div>
              </div>
            </div>
          </div>
        </div>

        {toast && (
          <div className="form-toast">
            <IcCheck /> {toast}
          </div>
        )}
      </AdminLayout>
    </>
  );
}
