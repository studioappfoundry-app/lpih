import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import useAdminAuth from "../../hooks/useAdminAuth";
import useDB from "../../hooks/useDB";
import useBackupRestore from "../../hooks/useBackupRestore";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { useToast } from "../../components/ui/Toast";
import { resetSeedData } from "../../data/seedData";

// ─── CSS (hanya konten halaman, layout sudah di AdminLayout) ─────────────────
const pageCss = `
  .pg-setting { padding: 26px 26px 56px; flex: 1; }
  @media (max-width: 640px) { .pg-setting { padding: 18px 14px 48px; } }

  .pg-title { font-family: 'Lora', serif; font-size: 1.3rem; font-weight: 600; color: #111827; }
  .pg-sub   { font-size: .77rem; color: #9ca3af; margin-top: 3px; font-weight: 300; }

  /* Section cards */
  .sec { background: #fff; border: 1px solid #f3f4f6; border-radius: 12px; overflow: hidden; margin-bottom: 18px; }
  .sec-head { padding: 15px 20px 12px; border-bottom: 1px solid #f9fafb; display: flex; align-items: center; justify-content: space-between; }
  .sec-title { font-family: 'Lora', serif; font-size: .93rem; font-weight: 600; color: #111827; }
  .sec-sub   { font-size: .72rem; color: #9ca3af; margin-top: 2px; }
  .sec-body  { padding: 18px 20px; }

  /* Form */
  .fm-row      { display: grid; gap: 14px; }
  .fm-row.two  { grid-template-columns: 1fr 1fr; }
  @media (max-width: 640px) { .fm-row.two { grid-template-columns: 1fr; } }
  .fm-group    { display: flex; flex-direction: column; gap: 5px; }
  .fm-label    { font-size: .73rem; font-weight: 500; color: #374151; }
  .fm-input    { height: 36px; border: 1.5px solid #e5e7eb; border-radius: 8px; padding: 0 11px; font-family: 'DM Sans', sans-serif; font-size: .82rem; color: #111827; outline: none; transition: border-color .15s; width: 100%; }
  .fm-input:focus { border-color: #1a3a2a; }
  .fm-hint     { font-size: .68rem; color: #9ca3af; }

  /* Toggle switch */
  .toggle-wrap  { display: flex; align-items: center; gap: 12px; }
  .toggle       { position: relative; width: 40px; height: 22px; flex-shrink: 0; }
  .toggle input { opacity: 0; width: 0; height: 0; }
  .toggle-track { position: absolute; inset: 0; border-radius: 22px; background: #e5e7eb; cursor: pointer; transition: background .2s; }
  .toggle input:checked + .toggle-track { background: #1a3a2a; }
  .toggle-track::after { content: ''; position: absolute; left: 3px; top: 3px; width: 16px; height: 16px; border-radius: 50%; background: #fff; transition: transform .2s; box-shadow: 0 1px 3px rgba(0,0,0,.15); }
  .toggle input:checked + .toggle-track::after { transform: translateX(18px); }
  .toggle-label { font-size: .82rem; color: #111827; font-weight: 500; }

  /* Buttons */
  .btn-save { display: inline-flex; align-items: center; gap: 6px; padding: 0 16px; height: 34px; border-radius: 8px; background: #1a3a2a; color: #fff; font-family: 'DM Sans', sans-serif; font-size: .8rem; font-weight: 500; border: none; cursor: pointer; transition: background .15s; }
  .btn-save:hover { background: #14422f; }
  .btn-save:disabled { opacity: .45; cursor: not-allowed; }
  .btn-xs { width: 26px; height: 26px; border-radius: 6px; border: 1px solid #e5e7eb; background: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #6b7280; transition: all .1s; }
  .btn-xs:hover { background: #f9fafb; border-color: #d1d5db; color: #111827; }
  .btn-xs.danger:hover { background: #fef2f2; border-color: #fecaca; color: #dc2626; }
  .btn-xs.primary:hover { background: #f0fdf4; border-color: #bbf7d0; color: #1a3a2a; }

  /* Divider */
  .div-line { height: 1px; background: #f3f4f6; margin: 14px 0; }

  /* Syarat list */
  .syarat-item { display: flex; align-items: center; gap: 8px; padding: 9px 10px; border-radius: 8px; transition: background .1s; }
  .syarat-item:hover { background: #f9fafb; }
  .syarat-item.editing { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; }
  .syarat-num { width: 22px; height: 22px; border-radius: 6px; background: #f3f4f6; display: flex; align-items: center; justify-content: center; font-size: .62rem; font-weight: 600; color: #6b7280; flex-shrink: 0; }
  .syarat-text { flex: 1; font-size: .82rem; color: #111827; }
  .syarat-actions { display: flex; gap: 4px; opacity: 0; transition: opacity .12s; }
  .syarat-item:hover .syarat-actions,
  .syarat-item.editing .syarat-actions { opacity: 1; }
  .drag-handle { cursor: grab; color: #d1d5db; display: flex; }
  .drag-handle:active { cursor: grabbing; }
  .add-syarat { display: flex; gap: 8px; margin-top: 10px; }
  .add-syarat input { flex: 1; height: 34px; border: 1.5px solid #e5e7eb; border-radius: 8px; padding: 0 11px; font-family: 'DM Sans', sans-serif; font-size: .82rem; color: #111827; outline: none; transition: border-color .15s; }
  .add-syarat input:focus { border-color: #1a3a2a; }

  /* Card template upload */
  .ct-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
  @media (max-width: 640px) { .ct-grid { grid-template-columns: 1fr; } }
  .ct-item { display: flex; flex-direction: column; gap: 8px; }
  .ct-label { font-size: .73rem; font-weight: 600; color: #374151; display: flex; align-items: center; gap: 6px; }
  .ct-badge { font-size: .6rem; font-weight: 600; padding: 2px 7px; border-radius: 20px; letter-spacing: .04em; }
  .ct-badge.TK  { background: #fef9c3; color: #854d0e; }
  .ct-badge.SD  { background: #dbeafe; color: #1e40af; }
  .ct-badge.SMP { background: #fce7f3; color: #9d174d; }
  .ct-badge.SMA { background: #ede9fe; color: #5b21b6; }
  .ct-preview-wrap { position: relative; width: 100%; aspect-ratio: 85/54; border-radius: 10px; overflow: hidden; border: 1.5px dashed #e5e7eb; background: #f9fafb; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: border-color .15s, background .15s; }
  .ct-preview-wrap:hover { border-color: #1a3a2a; background: #f0fdf4; }
  .ct-preview-wrap.has-img { border-style: solid; border-color: #d1d5db; background: #000; }
  .ct-preview-img { width: 100%; height: 100%; object-fit: cover; display: block; border-radius: 9px; }
  .ct-upload-hint { display: flex; flex-direction: column; align-items: center; gap: 6px; color: #9ca3af; pointer-events: none; }
  .ct-upload-hint svg { color: #d1d5db; }
  .ct-upload-hint span { font-size: .7rem; text-align: center; line-height: 1.4; }
  .ct-overlay { position: absolute; inset: 0; background: rgba(0,0,0,.42); display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity .15s; border-radius: 9px; }
  .ct-preview-wrap:hover .ct-overlay { opacity: 1; }
  .ct-overlay-lbl { color: #fff; font-size: .72rem; font-weight: 500; display: flex; align-items: center; gap: 5px; }
  .ct-filename { font-size: .66rem; color: #6b7280; text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ct-note { font-size: .68rem; color: #9ca3af; background: #f9fafb; border: 1px solid #f3f4f6; border-radius: 8px; padding: 9px 12px; line-height: 1.6; margin-top: 4px; }

  /* Danger zone */
  .danger-zone { background: #fff; border: 1.5px solid #fecaca; border-radius: 12px; overflow: hidden; margin-bottom: 18px; }
  .danger-head { padding: 15px 20px 12px; border-bottom: 1px solid #fee2e2; background: #fef2f2; }
  .danger-title { font-family: 'Lora', serif; font-size: .93rem; font-weight: 600; color: #dc2626; display: flex; align-items: center; gap: 8px; }
  .danger-sub { font-size: .72rem; color: #ef4444; margin-top: 2px; }
  .danger-body { padding: 18px 20px; }
  .btn-danger-outline { display: inline-flex; align-items: center; gap: 7px; padding: 0 18px; height: 36px; border-radius: 8px; border: 1.5px solid #fecaca; background: #fff; color: #dc2626; font-family: 'DM Sans', sans-serif; font-size: .82rem; font-weight: 500; cursor: pointer; transition: all .15s; }
  .btn-danger-outline:hover { background: #fef2f2; border-color: #f87171; }

  /* Step list (dalam modal tahun baru) */
  .step-list { display: flex; flex-direction: column; gap: 7px; margin-top: 10px; }
  .step-item { display: flex; align-items: flex-start; gap: 9px; }
  .step-dot { width: 20px; height: 20px; border-radius: 50%; background: #1a3a2a; color: #fff; font-size: .6rem; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 1px; }
  .step-dot.warn { background: #dc2626; }
  .step-text { font-size: .79rem; color: #374151; line-height: 1.5; }
  .step-text strong { color: #111827; }

  /* SA badge */
  .sa-badge { font-size: .65rem; font-weight: 600; background: #f0fdf4; color: #1a3a2a; border: 1px solid #bbf7d0; border-radius: 20px; padding: 3px 9px; letter-spacing: .04em; }

  @keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
  .fu { animation: fadeUp .28s ease both; }
`;

// ─── DATA AWAL SYARAT ────────────────────────────────────────────────────────
const INIT_SYARAT = [
  { id: 1, text: "Fotokopi Akta Kelahiran (2 lembar)" },
  { id: 2, text: "Fotokopi Kartu Keluarga (2 lembar)" },
  { id: 3, text: "Fotokopi KTP Orang Tua/Wali (2 lembar)" },
  { id: 4, text: "Pas foto 3x4 latar merah (4 lembar)" },
  { id: 5, text: "Fotokopi Ijazah/STTB terakhir (2 lembar)" },
  { id: 6, text: "Surat Keterangan Sehat dari Dokter" },
  { id: 7, text: "Mengisi formulir pendaftaran secara lengkap" },
];

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Ic = {
  save: () => (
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
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </svg>
  ),
  warn: () => (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  drag: () => (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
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
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  x: () => (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <path d="M18 6 6 18M6 6l12 12" />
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
      <path d="M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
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
  upload: () => (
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
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  ),
  calendar: () => (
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
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
};

// ─── MODAL STEP 1: KONFIRMASI AWAL TAHUN AJARAN BARU ─────────────────────────
// Menampilkan ringkasan dampak + tombol "Lanjutkan" → membuka ConfirmDialog step 2
function ModalTahunBaruStep1({ onClose, onNext }) {
  return (
    <Modal
      open
      onClose={onClose}
      title="Mulai Tahun Ajaran Baru"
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
            onClick={onNext}
            style={{
              padding: "0 16px",
              height: 34,
              borderRadius: 8,
              border: "none",
              background: "#dc2626",
              color: "#fff",
              fontFamily: "DM Sans, sans-serif",
              fontSize: ".8rem",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Lanjutkan →
          </button>
        </>
      }
    >
      {/* Warning banner */}
      <div
        style={{
          display: "flex",
          gap: 12,
          alignItems: "flex-start",
          padding: "12px 14px",
          background: "#fef2f2",
          border: "1px solid #fecaca",
          borderRadius: 9,
          marginBottom: 16,
        }}
      >
        <span style={{ color: "#dc2626", flexShrink: 0, marginTop: 1 }}>
          <Ic.warn />
        </span>
        <div>
          <div
            style={{
              fontSize: ".82rem",
              fontWeight: 600,
              color: "#dc2626",
              marginBottom: 4,
            }}
          >
            Tindakan ini tidak dapat dibatalkan!
          </div>
          <div
            style={{ fontSize: ".77rem", color: "#9f1239", lineHeight: 1.5 }}
          >
            Memulai tahun ajaran baru akan mengubah data secara permanen.
            Pastikan Anda sudah melakukan backup data terlebih dahulu.
          </div>
        </div>
      </div>

      {/* Daftar dampak */}
      <div
        style={{
          fontSize: ".8rem",
          color: "#374151",
          fontWeight: 500,
          marginBottom: 8,
        }}
      >
        Yang akan terjadi:
      </div>
      <div className="step-list">
        {[
          {
            n: "1",
            text: (
              <>
                Tagihan SPP yang <strong>belum lunas</strong> dipindahkan ke
                arsip (kategori: tahun sebelumnya)
              </>
            ),
          },
          {
            n: "2",
            text: (
              <>
                Tagihan siswa <strong>berstatus lulus</strong> dipindahkan ke
                arsip (kategori: siswa lulus)
              </>
            ),
          },
          {
            n: "3",
            text: (
              <>
                Semua data <strong>PPDB dan tagihan aktif</strong> tahun
                berjalan dihapus
              </>
            ),
          },
          {
            n: "4",
            text: (
              <>
                Nominal SPP semua siswa <strong>di-reset ke 0</strong> — admin
                perlu menginput ulang
              </>
            ),
          },
        ].map((s) => (
          <div className="step-item" key={s.n}>
            <div className="step-dot">{s.n}</div>
            <div className="step-text">{s.text}</div>
          </div>
        ))}
        <div className="step-item">
          <div className="step-dot warn">!</div>
          <div className="step-text">
            <strong>history_spp, data siswa, sekolah, dan admin</strong> tetap
            dipertahankan
          </div>
        </div>
      </div>
    </Modal>
  );
}

// ─── SETTINGS PAGE (konten utama) ────────────────────────────────────────────
function SettingsPage({ isSA }) {
  const db = useDB();
  const toast = useToast();

  // ─── Settings state — pakai db.getSettings() (key: 'settings' di localStorage) ──
  const [settings, setSettings] = useState(() => {
    const saved = db.getSettings ? db.getSettings() : {};
    return {
      tahun_ajaran: saved.tahun_ajaran || "2026/2027",
      spmb_aktif: saved.spmb_aktif ?? true,
      spmb_tanggal_buka: saved.spmb_tanggal_buka || "2026-04-01",
      spmb_tanggal_tutup: saved.spmb_tanggal_tutup || "2026-06-30",
    };
  });

  // ─── Syarat pendaftaran — baca dari koleksi DB 'syarat_pendaftaran' ────────
  const [syarat, setSyarat] = useState(() => {
    const dbSyarat = db.getAll ? db.getAll("syarat_pendaftaran") : [];
    return dbSyarat.length > 0
      ? dbSyarat.sort((a, b) => (a.urutan ?? 0) - (b.urutan ?? 0))
      : INIT_SYARAT;
  });
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [newSyarat, setNewSyarat] = useState("");
  const [dragOver, setDragOver] = useState(null);
  const dragItem = useRef(null);

  // ─── Card templates — baca dari koleksi DB 'kartu_template' ──────────────
  // cardTemplates hanya untuk preview UI (object url), tidak disimpan ke DB
  // Data yang disimpan ke DB adalah { id, jenjang, fileName, aktif }
  const [cardTemplates, setCardTemplates] = useState(() => {
    const dbTpl = db.getAll ? db.getAll("kartu_template") : [];
    const result = { TK: null, SD: null, SMP: null, SMA: null };
    dbTpl.forEach((t) => {
      if (result[t.jenjang] !== undefined) {
        result[t.jenjang] = { name: t.fileName, url: null, fromDB: true };
      }
    });
    return result;
  });
  const fileInputRefs = {
    TK: useRef(null),
    SD: useRef(null),
    SMP: useRef(null),
    SMA: useRef(null),
  };

  // ─── Modal states ─────────────────────────────────────────────────────────
  const [showTaBaruStep1, setShowTaBaruStep1] = useState(false);
  const [showTaBaruStep2, setShowTaBaruStep2] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const CONFIRM_PHRASE = "MULAI TAHUN AJARAN BARU";
  const CONFIRM_PHRASE_RESET = "RESET DATA AWAL";

  // ─── Helpers ──────────────────────────────────────────────────────────────
  const setSett = (k, v) => setSettings((s) => ({ ...s, [k]: v }));

  // Simpan settings SPMB + tahun ajaran ke DB via updateSettings
  const handleSaveSettings = () => {
    db.updateSettings(settings);
    toast.success("Pengaturan berhasil disimpan");
  };

  // Simpan syarat pendaftaran ke koleksi DB 'syarat_pendaftaran'
  const handleSaveSyarat = () => {
    // Hapus semua syarat lama, insert ulang dengan urutan baru
    const existing = db.getAll("syarat_pendaftaran");
    existing.forEach((s) => db.delete("syarat_pendaftaran", s.id));
    syarat.forEach((s, idx) => {
      db.insert("syarat_pendaftaran", { ...s, urutan: idx });
    });
    toast.success("Syarat pendaftaran berhasil disimpan");
  };

  // ─── Template upload ──────────────────────────────────────────────────────
  // Simpan fileName ke koleksi DB 'kartu_template' (bukan settings)
  // cardGenerator.js membaca dari localStorage key 'kartu_template'
  const handleTemplateUpload = (jenjang, file) => {
    if (!file) return;
    const allowed = ["image/jpeg", "image/png", "image/svg+xml"];
    if (!allowed.includes(file.type)) {
      toast.warning("Format harus JPG, PNG, atau SVG");
      return;
    }
    const previewUrl = URL.createObjectURL(file);
    setCardTemplates((prev) => ({
      ...prev,
      [jenjang]: { name: file.name, url: previewUrl, dirty: true },
    }));
  };

  // Simpan semua template yang sudah diupload ke koleksi DB 'kartu_template'
  const handleSaveTemplate = () => {
    let saved = 0;
    Object.entries(cardTemplates).forEach(([jenjang, tpl]) => {
      if (!tpl || !tpl.dirty) return;
      const existing = db.getAll("kartu_template");
      const current = existing.find((t) => t.jenjang === jenjang);
      if (current) {
        db.update("kartu_template", current.id, {
          fileName: tpl.name,
          aktif: true,
        });
      } else {
        db.insert("kartu_template", {
          id: `kt_${jenjang.toLowerCase()}`,
          jenjang,
          fileName: tpl.name,
          label: `Template ${jenjang}`,
          aktif: true,
        });
      }
      setCardTemplates((prev) => ({
        ...prev,
        [jenjang]: { ...tpl, dirty: false },
      }));
      saved++;
    });
    if (saved === 0) {
      toast.warning("Belum ada template baru yang diunggah");
    } else {
      toast.success(`${saved} template berhasil disimpan`);
    }
  };

  // ─── Syarat CRUD ──────────────────────────────────────────────────────────
  const startEdit = (item) => {
    setEditingId(item.id);
    setEditingText(item.text);
  };
  const cancelEdit = () => {
    setEditingId(null);
    setEditingText("");
  };
  const saveEdit = () => {
    if (!editingText.trim()) return;
    setSyarat((s) =>
      s.map((x) => (x.id === editingId ? { ...x, text: editingText } : x)),
    );
    setEditingId(null);
    setEditingText("");
    toast.success("Syarat berhasil diperbarui");
  };
  const deleteSyarat = (id) => {
    setSyarat((s) => s.filter((x) => x.id !== id));
    toast.info("Syarat dihapus");
  };
  const addSyarat = () => {
    if (!newSyarat.trim()) return;
    setSyarat((s) => [...s, { id: Date.now(), text: newSyarat.trim() }]);
    setNewSyarat("");
    toast.success("Syarat baru ditambahkan");
  };

  // ─── Drag reorder ─────────────────────────────────────────────────────────
  const onDragStart = (id) => {
    dragItem.current = id;
  };
  const onDragEnterItem = (id) => {
    setDragOver(id);
  };
  const onDrop = (targetId) => {
    if (!dragItem.current || dragItem.current === targetId) {
      setDragOver(null);
      return;
    }
    setSyarat((prev) => {
      const arr = [...prev];
      const fromIdx = arr.findIndex((x) => x.id === dragItem.current);
      const toIdx = arr.findIndex((x) => x.id === targetId);
      const [moved] = arr.splice(fromIdx, 1);
      arr.splice(toIdx, 0, moved);
      return arr;
    });
    dragItem.current = null;
    setDragOver(null);
  };

  // ─── Reset ke data awal (development / testing) ──────────────────────────
  const handleResetConfirmed = () => {
    setShowResetConfirm(false);
    resetSeedData();
    toast.success(
      "Data berhasil direset ke data awal — halaman akan dimuat ulang...",
    );
    setTimeout(() => window.location.reload(), 1200);
  };

  // ─── Tahun ajaran baru (aksi akhir setelah double confirm) ───────────────
  const handleTaBaruConfirmed = () => {
    setShowTaBaruStep2(false);
    // TODO: implementasi reset aktual di sini (hapus tagihan, PPDB, reset SPP)
    toast.success("Tahun ajaran baru berhasil dimulai — data telah diperbarui");
  };

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="pg-setting fu">
      <div style={{ marginBottom: 20 }}>
        <div className="pg-title">Pengaturan</div>
        <div className="pg-sub">Konfigurasi global sistem LPIH Malinau</div>
      </div>

      {/* ── Section: Tahun Ajaran & SPMB ── */}
      <div className="sec">
        <div className="sec-head">
          <div>
            <div className="sec-title">Tahun Ajaran & SPMB</div>
            <div className="sec-sub">
              Konfigurasi tahun ajaran aktif dan pendaftaran siswa baru
            </div>
          </div>
        </div>
        <div className="sec-body">
          <div className="fm-row" style={{ marginBottom: 18 }}>
            <div className="fm-group">
              <label className="fm-label">Tahun Ajaran Aktif</label>
              <input
                className="fm-input"
                value={settings.tahun_ajaran}
                onChange={(e) => setSett("tahun_ajaran", e.target.value)}
                placeholder="cth: 2026/2027"
                style={{ maxWidth: 200 }}
              />
              <span className="fm-hint">
                Format: YYYY/YYYY (contoh: 2026/2027)
              </span>
            </div>
          </div>

          <div className="div-line" />

          {/* Toggle SPMB */}
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: 20,
              marginBottom: 16,
              flexWrap: "wrap",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: ".82rem",
                  fontWeight: 500,
                  color: "#111827",
                }}
              >
                Status SPMB
              </div>
              <div
                style={{ fontSize: ".72rem", color: "#9ca3af", marginTop: 2 }}
              >
                Jika aktif, formulir pendaftaran akan muncul di halaman publik
              </div>
            </div>
            <div className="toggle-wrap">
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={settings.spmb_aktif}
                  onChange={(e) => setSett("spmb_aktif", e.target.checked)}
                />
                <span className="toggle-track" />
              </label>
              <span
                className="toggle-label"
                style={{ color: settings.spmb_aktif ? "#1a3a2a" : "#9ca3af" }}
              >
                {settings.spmb_aktif ? "Aktif" : "Nonaktif"}
              </span>
            </div>
          </div>

          {/* Tanggal buka/tutup */}
          {settings.spmb_aktif && (
            <div className="fm-row two" style={{ marginBottom: 2 }}>
              <div className="fm-group">
                <label
                  className="fm-label"
                  style={{ display: "flex", alignItems: "center", gap: 5 }}
                >
                  <Ic.calendar /> Tanggal Buka
                </label>
                <input
                  type="date"
                  className="fm-input"
                  value={settings.spmb_tanggal_buka}
                  onChange={(e) => setSett("spmb_tanggal_buka", e.target.value)}
                />
              </div>
              <div className="fm-group">
                <label
                  className="fm-label"
                  style={{ display: "flex", alignItems: "center", gap: 5 }}
                >
                  <Ic.calendar /> Tanggal Tutup
                </label>
                <input
                  type="date"
                  className="fm-input"
                  value={settings.spmb_tanggal_tutup}
                  onChange={(e) =>
                    setSett("spmb_tanggal_tutup", e.target.value)
                  }
                />
              </div>
            </div>
          )}

          <div
            style={{
              marginTop: 18,
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <button className="btn-save" onClick={handleSaveSettings}>
              <Ic.save /> Simpan Pengaturan
            </button>
          </div>
        </div>
      </div>

      {/* ── Section: Template Kartu Siswa (SA only) ── */}
      {isSA && (
        <div className="sec">
          <div className="sec-head">
            <div>
              <div className="sec-title">Template Kartu Siswa</div>
              <div className="sec-sub">
                Background kartu siswa per jenjang — digunakan saat cetak kartu
                di modul Siswa
              </div>
            </div>
            <span className="sa-badge">SUPERADMIN</span>
          </div>
          <div className="sec-body">
            <div className="ct-grid">
              {["TK", "SD", "SMP", "SMA"].map((jenjang) => {
                const tpl = cardTemplates[jenjang];
                return (
                  <div className="ct-item" key={jenjang}>
                    <div className="ct-label">
                      <span>Template</span>
                      <span className={`ct-badge ${jenjang}`}>{jenjang}</span>
                    </div>
                    <input
                      ref={fileInputRefs[jenjang]}
                      type="file"
                      accept="image/jpeg,image/png"
                      style={{ display: "none" }}
                      onChange={(e) =>
                        handleTemplateUpload(jenjang, e.target.files[0])
                      }
                    />
                    <div
                      className={`ct-preview-wrap ${tpl ? "has-img" : ""}`}
                      onClick={() => fileInputRefs[jenjang].current?.click()}
                      title={
                        tpl
                          ? `Klik untuk ganti template ${jenjang}`
                          : `Upload template ${jenjang}`
                      }
                    >
                      {tpl ? (
                        (console.log(tpl),
                        (
                          <>
                            <img
                              src={"/src/assets/" + tpl.name}
                              alt={`Template ${jenjang}`}
                              className="ct-preview-img"
                            />
                            <div className="ct-overlay">
                              <div className="ct-overlay-lbl">
                                <Ic.upload /> Ganti Template
                              </div>
                            </div>
                          </>
                        ))
                      ) : (
                        <div className="ct-upload-hint">
                          <svg
                            width="28"
                            height="28"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect x="3" y="3" width="18" height="18" rx="3" />
                            <path d="M3 15l5-5 4 4 3-3 6 6" />
                            <circle cx="8.5" cy="8.5" r="1.5" />
                          </svg>
                          <span>
                            Klik untuk upload
                            <br />
                            JPG / PNG
                          </span>
                        </div>
                      )}
                    </div>
                    {tpl ? (
                      <div className="ct-filename" title={tpl.name}>
                        {tpl.name}
                      </div>
                    ) : (
                      <div className="ct-filename" style={{ color: "#d1d5db" }}>
                        Belum ada — akan pakai gradient default
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="ct-note" style={{ marginTop: 16 }}>
              <strong style={{ color: "#374151" }}>Catatan:</strong> Template
              tersimpan otomatis saat diunggah, berlaku untuk semua sekolah per
              jenjang. Rasio ideal kartu adalah 85:54 (landscape). Jika template
              belum di-set, sistem menggunakan warna gradient bawaan per
              jenjang.
            </div>
            <div
              style={{
                marginTop: 14,
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              <button
                className="btn-save"
                onClick={handleSaveTemplate}
                disabled={!Object.values(cardTemplates).some((t) => t?.dirty)}
              >
                <Ic.save /> Simpan Template
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Section: Syarat Pendaftaran PPDB ── */}
      <div className="sec">
        <div className="sec-head">
          <div>
            <div className="sec-title">Syarat Pendaftaran PPDB</div>
            <div className="sec-sub">
              Daftar syarat yang ditampilkan di halaman PPDB publik
            </div>
          </div>
        </div>
        <div className="sec-body">
          <div style={{ marginBottom: 4 }}>
            {syarat.map((item, idx) => (
              <div
                key={item.id}
                className={`syarat-item ${editingId === item.id ? "editing" : ""}`}
                draggable
                onDragStart={() => onDragStart(item.id)}
                onDragEnter={() => onDragEnterItem(item.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => onDrop(item.id)}
                onDragLeave={() => setDragOver(null)}
                style={{
                  border:
                    dragOver === item.id
                      ? "1.5px dashed #1a3a2a"
                      : "1px solid transparent",
                  cursor: "default",
                }}
              >
                <span className="drag-handle" title="Seret untuk reorder">
                  <Ic.drag />
                </span>
                <div className="syarat-num">{idx + 1}</div>
                {editingId === item.id ? (
                  <input
                    className="fm-input"
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") saveEdit();
                      if (e.key === "Escape") cancelEdit();
                    }}
                    autoFocus
                    style={{ height: 28, fontSize: ".8rem", flex: 1 }}
                  />
                ) : (
                  <span className="syarat-text">{item.text}</span>
                )}
                <div className="syarat-actions">
                  {editingId === item.id ? (
                    <>
                      <button
                        className="btn-xs primary"
                        onClick={saveEdit}
                        title="Simpan"
                      >
                        <Ic.check />
                      </button>
                      <button
                        className="btn-xs"
                        onClick={cancelEdit}
                        title="Batal"
                      >
                        <Ic.x />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="btn-xs"
                        onClick={() => startEdit(item)}
                        title="Edit"
                      >
                        <Ic.edit />
                      </button>
                      <button
                        className="btn-xs danger"
                        onClick={() => deleteSyarat(item.id)}
                        title="Hapus"
                      >
                        <Ic.trash />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="div-line" />
          <div className="add-syarat">
            <input
              value={newSyarat}
              onChange={(e) => setNewSyarat(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") addSyarat();
              }}
              placeholder="Tambah syarat baru..."
            />
            <button
              className="btn-save"
              onClick={addSyarat}
              disabled={!newSyarat.trim()}
              style={{ opacity: !newSyarat.trim() ? 0.45 : 1 }}
            >
              <Ic.plus /> Tambah
            </button>
          </div>
          <div style={{ fontSize: ".68rem", color: "#d1d5db", marginTop: 6 }}>
            Seret ↔ untuk mengubah urutan. Tekan Enter untuk menyimpan edit.
          </div>
          <div
            style={{
              marginTop: 14,
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <button className="btn-save" onClick={handleSaveSyarat}>
              <Ic.save /> Simpan Syarat
            </button>
          </div>
        </div>
      </div>

      {/* ── DANGER ZONE: Tahun Ajaran Baru (SA only) ── */}
      {isSA && (
        <div className="danger-zone">
          <div className="danger-head">
            <div className="danger-title">
              <Ic.warn /> Zona Bahaya
            </div>
            <div className="danger-sub">
              Tindakan di bawah ini bersifat irreversible dan akan mengubah data
              secara permanen
            </div>
          </div>
          <div className="danger-body">
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: 20,
                flexWrap: "wrap",
              }}
            >
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: ".84rem",
                    fontWeight: 600,
                    color: "#111827",
                    marginBottom: 4,
                  }}
                >
                  Mulai Tahun Ajaran Baru
                </div>
                <div
                  style={{
                    fontSize: ".77rem",
                    color: "#6b7280",
                    lineHeight: 1.6,
                  }}
                >
                  Memindahkan tagihan belum lunas ke arsip, menghapus data PPDB
                  dan tagihan aktif, serta mereset nominal SPP semua siswa ke 0.
                  Data siswa, sekolah, admin, dan riwayat pembayaran
                  (history_spp) <strong>tetap dipertahankan</strong>.
                </div>
                <div
                  style={{
                    marginTop: 8,
                    fontSize: ".72rem",
                    color: "#dc2626",
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <Ic.warn /> Pastikan sudah backup data sebelum melanjutkan
                </div>
              </div>
              <button
                className="btn-danger-outline"
                onClick={() => setShowTaBaruStep1(true)}
              >
                <Ic.calendar /> Mulai Tahun Ajaran Baru
              </button>
            </div>
          </div>

          {/* ── Reset ke data awal ── */}
          <div
            style={{
              borderTop: "1px solid #fee2e2",
              marginTop: 16,
              padding: 16,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: 20,
                flexWrap: "wrap",
              }}
            >
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: ".84rem",
                    fontWeight: 600,
                    color: "#111827",
                    marginBottom: 4,
                  }}
                >
                  Reset ke Data Awal
                </div>
                <div
                  style={{
                    fontSize: ".77rem",
                    color: "#6b7280",
                    lineHeight: 1.6,
                  }}
                >
                  Hapus semua data dan kembalikan ke data seed awal
                  (seedData.js). Berguna untuk testing atau jika data sudah
                  berantakan. Semua perubahan akan hilang.
                </div>
              </div>
              <button
                className="btn-danger-outline"
                onClick={() => setShowResetConfirm(true)}
              >
                <Ic.warn /> Reset Data Awal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Konfirmasi berlapis: Step 1 — Modal info dampak ── */}
      {showTaBaruStep1 && (
        <ModalTahunBaruStep1
          onClose={() => setShowTaBaruStep1(false)}
          onNext={() => {
            setShowTaBaruStep1(false);
            setShowTaBaruStep2(true);
          }}
        />
      )}

      {/* ── Konfirmasi berlapis: Step 2 — ConfirmDialog requireInput ── */}
      <ConfirmDialog
        open={showTaBaruStep2}
        onClose={() => setShowTaBaruStep2(false)}
        onConfirm={handleTaBaruConfirmed}
        title="Verifikasi Akhir"
        description="Ketik kalimat berikut untuk membuktikan Anda memahami dampak tindakan ini. Proses tidak dapat dibatalkan setelah dikonfirmasi."
        confirmLabel="Mulai Tahun Ajaran Baru"
        variant="danger"
        requireInput={CONFIRM_PHRASE}
        requireInputLabel={`Ketik <code>${CONFIRM_PHRASE}</code> untuk melanjutkan:`}
      />

      {/* ── Konfirmasi reset data awal ── */}
      <ConfirmDialog
        open={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        onConfirm={handleResetConfirmed}
        title="Reset ke Data Awal"
        description="Semua data yang ada akan dihapus dan diganti dengan data seed awal (seedData.js). Cocok untuk keperluan testing. Ketik kalimat berikut untuk melanjutkan."
        confirmLabel="Reset Sekarang"
        variant="danger"
        requireInput={CONFIRM_PHRASE_RESET}
        requireInputLabel={`Ketik <code>${CONFIRM_PHRASE_RESET}</code> untuk melanjutkan:`}
      />
    </div>
  );
}

// ─── PAGE EXPORT ──────────────────────────────────────────────────────────────
export default function AdminSettingPage() {
  const navigate = useNavigate();
  const {
    isAuthenticated,
    requireSuperAdmin,
    getAdminSession,
    logout,
    isSuperAdmin,
  } = useAdminAuth();
  const db = useDB();

  // ─── RBAC Guard: harus login + harus superadmin ──────────────────────────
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
  const sa = isSuperAdmin();

  return (
    <>
      <style>{pageCss}</style>
      <AdminLayout
        admin={admin}
        onLogout={handleLogout}
        onBackup={sa ? handleBackup : undefined}
        onRestore={sa ? handleRestore : undefined}
      >
        <SettingsPage isSA={sa} />
      </AdminLayout>
    </>
  );
}
