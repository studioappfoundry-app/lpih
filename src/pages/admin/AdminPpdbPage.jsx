import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import useAdminAuth from "../../hooks/useAdminAuth";
import useBackupRestore from "../../hooks/useBackupRestore";
import useDB from "../../hooks/useDB";
import Modal from "../../components/ui/Modal";
import { useToast } from "../../components/ui/Toast";

// ─── CSS (konten halaman saja, layout di AdminLayout) ────────────────────────
const pageCss = `
  .pg-ppdb { padding: 26px 26px 56px; flex: 1; }
  @media (max-width: 640px) { .pg-ppdb { padding: 18px 14px 48px; } }

  .pg-title { font-family: 'Lora', serif; font-size: 1.3rem; font-weight: 600; color: #111827; }
  .pg-sub   { font-size: .77rem; color: #9ca3af; margin-top: 3px; font-weight: 300; }

  /* Stats */
  .tm-stats { display: flex; gap: 10px; margin-bottom: 22px; flex-wrap: wrap; }
  .tm-stat { display: flex; align-items: center; gap: 8px; background: #fff; border: 1px solid #f3f4f6; border-radius: 10px; padding: 10px 16px; flex: 1; min-width: 130px; }
  .tm-stat-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
  .tm-stat-val { font-family: 'Lora', serif; font-size: 1.15rem; font-weight: 600; color: #111827; }
  .tm-stat-lbl { font-size: .7rem; color: #9ca3af; margin-top: 1px; }

  /* Toolbar */
  .pp-toolbar { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
  .pp-search-wrap { position: relative; flex: 1; min-width: 180px; max-width: 280px; }
  .pp-search-icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: #9ca3af; display: flex; pointer-events: none; }
  .pp-search {
    width: 100%; height: 34px; border: 1.5px solid #e5e7eb; border-radius: 8px;
    padding: 0 10px 0 32px; font-family: 'DM Sans', sans-serif; font-size: .8rem;
    color: #111827; outline: none; background: #fff; transition: border-color .15s;
  }
  .pp-search:focus { border-color: #1a3a2a; }
  .pp-select {
    height: 34px; border: 1.5px solid #e5e7eb; border-radius: 8px; padding: 0 10px;
    font-family: 'DM Sans', sans-serif; font-size: .8rem; color: #374151;
    background: #fff; outline: none; cursor: pointer; transition: border-color .15s;
  }
  .pp-select:focus { border-color: #1a3a2a; }

  /* Buttons */
  .pp-btn {
    height: 34px; padding: 0 14px; border-radius: 8px; font-family: 'DM Sans', sans-serif;
    font-size: .8rem; font-weight: 500; border: none; cursor: pointer;
    display: flex; align-items: center; gap: 6px; transition: all .15s;
  }
  .pp-btn.primary { background: #1a3a2a; color: #fff; }
  .pp-btn.primary:hover { background: #0f2319; }
  .pp-btn.outline { background: #fff; color: #374151; border: 1.5px solid #e5e7eb; }
  .pp-btn.outline:hover { background: #f9fafb; border-color: #d1d5db; }

  /* Card */
  .pp-card { background: #fff; border: 1px solid #f3f4f6; border-radius: 12px; overflow: hidden; }

  /* Table */
  .pp-table-wrap { overflow-x: auto; }
  .pp-table { width: 100%; border-collapse: collapse; }
  .pp-table thead th {
    font-size: .64rem; letter-spacing: .1em; text-transform: uppercase;
    color: #9ca3af; font-weight: 500; padding: 9px 16px; text-align: left;
    border-bottom: 1px solid #f3f4f6; white-space: nowrap; background: #fafafa;
  }
  .pp-table tbody tr { border-bottom: 1px solid #f9fafb; transition: background .1s; }
  .pp-table tbody tr:last-child { border-bottom: none; }
  .pp-table tbody tr:hover { background: #fafafa; }
  .pp-table tbody td { padding: 11px 16px; font-size: .81rem; color: #111827; }
  .td-m { color: #9ca3af !important; font-size: .74rem !important; }

  /* Action buttons - split dropdown */
  .tb-actions { display: flex; gap: 6px; align-items: center; }
  .tb-btn {
    height: 28px; padding: 0 10px; border-radius: 6px; font-family: 'DM Sans', sans-serif;
    font-size: .74rem; font-weight: 500; border: 1.5px solid transparent; cursor: pointer;
    display: flex; align-items: center; gap: 5px; transition: all .12s; white-space: nowrap;
  }
  .tb-btn.view   { background: #f0fdf4; color: #1a3a2a; border-color: #bbf7d0; }
  .tb-btn.view:hover { background: #dcfce7; }
  .tb-btn.accept { background: #f0fdf4; color: #166534; border-color: #bbf7d0; }
  .tb-btn.accept:hover { background: #dcfce7; }
  .tb-btn.reject { background: #fef2f2; color: #991b1b; border-color: #fecaca; }
  .tb-btn.reject:hover { background: #fee2e2; }
  .tb-btn.del    { background: #fff; color: #9ca3af; border-color: #e5e7eb; }
  .tb-btn.del:hover { background: #fef2f2; color: #991b1b; border-color: #fecaca; }

  /* Split button PPDB */
  .pp-split-wrap { position: relative; display: inline-flex; }
  .pp-split-main { height: 27px; padding: 0 9px; border-radius: 6px 0 0 6px; font-family: 'DM Sans', sans-serif; font-size: .72rem; font-weight: 500; border: 1.5px solid #bbf7d0; border-right: none; cursor: pointer; display: flex; align-items: center; gap: 4px; background: #f0fdf4; color: #1a3a2a; transition: all .12s; white-space: nowrap; }
  .pp-split-main:hover { background: #dcfce7; }
  .pp-split-caret { height: 27px; width: 22px; border-radius: 0 6px 6px 0; border: 1.5px solid #bbf7d0; background: #f0fdf4; color: #166534; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all .12s; }
  .pp-split-caret:hover { background: #dcfce7; }
  .pp-split-dropdown { position: absolute; top: calc(100% + 4px); right: 0; background: #fff; border: 1px solid #e5e7eb; border-radius: 9px; box-shadow: 0 6px 24px rgba(0,0,0,.12); min-width: 160px; z-index: 50; overflow: hidden; animation: ppDdFade .12s ease; }
  @keyframes ppDdFade { from { opacity:0; transform:translateY(-4px); } to { opacity:1; transform:translateY(0); } }
  .pp-dd-item { display: flex; align-items: center; gap: 8px; padding: 8px 13px; font-size: .79rem; color: #374151; cursor: pointer; border: none; background: none; width: 100%; text-align: left; font-family: 'DM Sans', sans-serif; transition: background .1s; white-space: nowrap; }
  .pp-dd-item:hover { background: #f9fafb; }
  .pp-dd-item.success { color: #166534; }
  .pp-dd-item.success:hover { background: #f0fdf4; }
  .pp-dd-item.warn { color: #92400e; }
  .pp-dd-item.warn:hover { background: #fffbeb; }
  .pp-dd-item.danger { color: #dc2626; }
  .pp-dd-item.danger:hover { background: #fef2f2; }
  .pp-dd-div { height: 1px; background: #f3f4f6; margin: 2px 0; }

  /* Empty state */
  .pp-empty { padding: 60px 20px; text-align: center; }
  .pp-empty-icon { font-size: 2.5rem; margin-bottom: 12px; }
  .pp-empty-txt { font-size: .85rem; color: #9ca3af; }

  /* Badge */
  .badge { display: inline-flex; align-items: center; padding: 2px 7px; border-radius: 20px; font-size: .62rem; font-weight: 500; }
  .b-tk  { background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; }
  .b-sd  { background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; }
  .b-smp { background: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
  .b-sma { background: #f5f3ff; color: #6d28d9; border: 1px solid #ede9fe; }
  .b-pending  { background: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
  .b-diterima { background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; }
  .b-ditolak  { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }

  /* Modal detail overrides */
  .det-section { margin-bottom: 20px; }
  .det-section-title {
    font-size: .62rem; letter-spacing: .1em; text-transform: uppercase;
    color: #9ca3af; font-weight: 500; margin-bottom: 10px;
    padding-bottom: 6px; border-bottom: 1px solid #f9fafb;
  }
  .det-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 20px; }
  @media (max-width: 480px) { .det-grid { grid-template-columns: 1fr; } }
  .det-lbl { font-size: .67rem; color: #9ca3af; margin-bottom: 2px; }
  .det-val { font-size: .83rem; color: #111827; font-weight: 500; }
  .det-val.mono { font-family: monospace; }

  .status-row { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
  .status-label { font-size: .76rem; color: #6b7280; }

  /* Modal footer buttons */
  .mf-btn {
    height: 34px; padding: 0 16px; border-radius: 8px; font-family: 'DM Sans', sans-serif;
    font-size: .82rem; font-weight: 500; border: none; cursor: pointer;
    display: flex; align-items: center; gap: 7px; transition: all .15s;
  }
  .mf-btn.accept { background: #1a3a2a; color: #fff; }
  .mf-btn.accept:hover { background: #0f2319; }
  .mf-btn.reject { background: #fef2f2; color: #991b1b; border: 1.5px solid #fecaca; }
  .mf-btn.reject:hover { background: #fee2e2; }
  .mf-btn.cancel { background: #fff; color: #6b7280; border: 1.5px solid #e5e7eb; }
  .mf-btn.cancel:hover { background: #f9fafb; }
  .mf-btn.del    { background: #fef2f2; color: #991b1b; border: 1.5px solid #fecaca; }
  .mf-btn.del:hover { background: #fee2e2; }
  .mf-btn.re-accept { background: #f0fdf4; color: #166534; border: 1.5px solid #bbf7d0; }
  .mf-btn.re-accept:hover { background: #dcfce7; }

  /* Confirm delete box inside modal */
  .conf-del-box {
    background: #fef2f2; border: 1px solid #fecaca; border-radius: 10px;
    padding: 20px; text-align: center; margin: 4px 0;
  }
  .conf-del-icon {
    width: 44px; height: 44px; border-radius: 11px; background: #fee2e2;
    display: flex; align-items: center; justify-content: center;
    margin: 0 auto 12px; color: #dc2626;
  }
  .conf-del-title { font-family: 'Lora', serif; font-size: .95rem; font-weight: 600; color: #111827; margin-bottom: 6px; }
  .conf-del-sub   { font-size: .81rem; color: #6b7280; line-height: 1.6; }

  @keyframes ppdb-fade { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }
  .fu  { animation: ppdb-fade .28s ease both; }
  .fu1 { animation-delay: .03s; }
  .fu2 { animation-delay: .07s; }
  .fu3 { animation-delay: .11s; }
`;

// ─── ICONS ────────────────────────────────────────────────────────────────────
const IcEye = () => (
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
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
const IcCheck = () => (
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
);
const IcX = () => (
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
);
const IcTrash = () => (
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
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6M14 11v6M9 6V4h6v2" />
  </svg>
);
const IcSearch = () => (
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
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);
const IcDownload = () => (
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
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);
const IcWa = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
  </svg>
);

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function JBadge({ j }) {
  const m = { TK: "b-tk", SD: "b-sd", SMP: "b-smp", SMA: "b-sma" };
  return <span className={`badge ${m[j] || "b-sd"}`}>{j}</span>;
}

function StatusBadge({ status }) {
  return (
    <span className={`badge b-${status}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function fmtDate(str) {
  if (!str) return "-";
  return new Date(str).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function fmtTglLahir(str) {
  if (!str) return "-";
  const d = new Date(str);
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return `${d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })} (${age} tahun)`;
}

// ─── MODAL DETAIL PENDAFTAR ───────────────────────────────────────────────────
function ModalDetailPendaftar({
  data,
  sekolahList,
  onClose,
  onUpdateStatus,
  onDelete,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const sekolah = sekolahList.find((s) => s.id === data.sekolah_id);
  const isPending = data.status === "pending";
  const isDitolak = data.status === "ditolak";

  return (
    <Modal
      open={true}
      onClose={onClose}
      title="Detail Pendaftar"
      maxWidth="max-w-xl"
    >
      <style>{pageCss}</style>

      {!confirmDelete ? (
        <>
          {/* Status row */}
          <div className="status-row">
            <span className="status-label">Status saat ini:</span>
            <StatusBadge status={data.status} />
            <span
              className="td-m"
              style={{ marginLeft: "auto", fontSize: ".7rem" }}
            >
              Daftar: {fmtDate(data.created_at)}
            </span>
          </div>

          {/* Data calon siswa */}
          <div className="det-section">
            <div className="det-section-title">Data Calon Siswa</div>
            <div className="det-grid">
              <div className="det-item" style={{ gridColumn: "1/-1" }}>
                <div className="det-lbl">Nama Lengkap</div>
                <div className="det-val">{data.nama_lengkap}</div>
              </div>
              <div className="det-item">
                <div className="det-lbl">Jenis Kelamin</div>
                <div className="det-val">
                  {data.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"}
                </div>
              </div>
              <div className="det-item">
                <div className="det-lbl">Tanggal Lahir</div>
                <div className="det-val">{fmtTglLahir(data.tgl_lahir)}</div>
              </div>
              <div className="det-item">
                <div className="det-lbl">Kota Lahir</div>
                <div className="det-val">{data.kota_lahir}</div>
              </div>
              <div className="det-item" style={{ gridColumn: "1/-1" }}>
                <div className="det-lbl">Alamat</div>
                <div className="det-val">{data.alamat}</div>
              </div>
            </div>
          </div>

          {/* Sekolah tujuan */}
          <div className="det-section">
            <div className="det-section-title">Sekolah Tujuan</div>
            <div className="det-grid">
              <div className="det-item">
                <div className="det-lbl">Jenjang</div>
                <div className="det-val">
                  <JBadge j={data.jenjang} />
                </div>
              </div>
              <div className="det-item">
                <div className="det-lbl">Sekolah</div>
                <div className="det-val">{sekolah?.nama || "-"}</div>
              </div>
            </div>
          </div>

          {/* Data orang tua */}
          <div className="det-section">
            <div className="det-section-title">Data Orang Tua / Wali</div>
            <div className="det-grid">
              <div className="det-item">
                <div className="det-lbl">Nama Ayah</div>
                <div className="det-val">{data.nama_ayah}</div>
              </div>
              <div className="det-item">
                <div className="det-lbl">Nama Ibu</div>
                <div className="det-val">{data.nama_ibu}</div>
              </div>
              <div className="det-item">
                <div className="det-lbl">Pekerjaan Orang Tua</div>
                <div className="det-val">{data.pekerjaan_ortu}</div>
              </div>
              <div className="det-item">
                <div className="det-lbl">No. WhatsApp</div>
                <div className="det-val mono">
                  <a
                    href={`https://wa.me/${data.no_wa}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      color: "#1a3a2a",
                      textDecoration: "none",
                      display: "flex",
                      alignItems: "center",
                      gap: 5,
                    }}
                  >
                    <IcWa /> {data.no_wa}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Konfirmasi hapus — muncul di dalam modal yang sama */
        <div className="conf-del-box">
          <div className="conf-del-icon">
            <IcTrash />
          </div>
          <div className="conf-del-title">Hapus Data Pendaftar</div>
          <p className="conf-del-sub">
            Data pendaftar <strong>"{data.nama_lengkap}"</strong> akan dihapus
            secara permanen.
            <br />
            Tindakan ini tidak dapat dibatalkan.
          </p>
        </div>
      )}

      <Modal.Footer>
        {!confirmDelete ? (
          <>
            <button
              className="mf-btn del"
              onClick={() => setConfirmDelete(true)}
            >
              <IcTrash /> Hapus
            </button>
            <div style={{ flex: 1 }} />
            <button className="mf-btn cancel" onClick={onClose}>
              Tutup
            </button>
            {isPending && (
              <>
                <button
                  className="mf-btn reject"
                  onClick={() => {
                    onUpdateStatus(data.id, "ditolak");
                    onClose();
                  }}
                >
                  <IcX /> Tolak
                </button>
                <button
                  className="mf-btn accept"
                  onClick={() => {
                    onUpdateStatus(data.id, "diterima");
                    onClose();
                  }}
                >
                  <IcCheck /> Terima
                </button>
              </>
            )}
            {isDitolak && (
              <button
                className="mf-btn re-accept"
                onClick={() => {
                  onUpdateStatus(data.id, "diterima");
                  onClose();
                }}
              >
                <IcCheck /> Terima Kembali
              </button>
            )}
          </>
        ) : (
          <>
            <button
              className="mf-btn cancel"
              onClick={() => setConfirmDelete(false)}
            >
              Batal
            </button>
            <button
              className="mf-btn del"
              onClick={() => {
                onDelete(data.id);
                onClose();
              }}
            >
              <IcTrash /> Ya, Hapus
            </button>
          </>
        )}
      </Modal.Footer>
    </Modal>
  );
}

// ─── MODAL KONFIRMASI HAPUS (dari baris tabel) ────────────────────────────────
function ModalHapusPendaftar({ nama, onClose, onConfirm }) {
  return (
    <Modal
      open={true}
      onClose={onClose}
      title="Hapus Data Pendaftar"
      maxWidth="max-w-sm"
    >
      <style>{pageCss}</style>
      <div className="conf-del-box">
        <div className="conf-del-icon">
          <IcTrash />
        </div>
        <div className="conf-del-title">Konfirmasi Hapus</div>
        <p className="conf-del-sub">
          Data pendaftar <strong>"{nama}"</strong> akan dihapus secara permanen.
          <br />
          Tindakan ini tidak dapat dibatalkan.
        </p>
      </div>
      <Modal.Footer>
        <button className="mf-btn cancel" onClick={onClose}>
          Batal
        </button>
        <button className="mf-btn del" onClick={onConfirm}>
          <IcTrash /> Ya, Hapus
        </button>
      </Modal.Footer>
    </Modal>
  );
}

// ─── SPLIT BUTTON PPDB ────────────────────────────────────────────────────────
function SplitButtonPPDB({ row, onDetail, onTerima, onTolak, onDelete }) {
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
    <div className="pp-split-wrap" ref={ref}>
      <button
        className="pp-split-main"
        onClick={() => {
          close();
          onDetail(row);
        }}
      >
        <IcEye /> Detail
      </button>
      <button
        className={`pp-split-caret${open ? " open" : ""}`}
        onClick={() => setOpen((o) => !o)}
        title="Aksi lainnya"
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
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div className="pp-split-dropdown">
          {row.status === "pending" && (
            <>
              <button
                className="pp-dd-item success"
                onClick={() => {
                  close();
                  onTerima(row.id);
                }}
              >
                <IcCheck /> Terima
              </button>
              <button
                className="pp-dd-item warn"
                onClick={() => {
                  close();
                  onTolak(row.id);
                }}
              >
                <IcX /> Tolak
              </button>
              <div className="pp-dd-div" />
            </>
          )}
          <button
            className="pp-dd-item danger"
            onClick={() => {
              close();
              onDelete(row);
            }}
          >
            <IcTrash /> Hapus
          </button>
        </div>
      )}
    </div>
  );
}

// ─── HALAMAN PPDB ─────────────────────────────────────────────────────────────
export default function AdminPpdbPage() {
  const navigate = useNavigate();
  const auth = useAdminAuth();
  const db = useDB();
  const toast = useToast();

  // ── RBAC Guard ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!auth.isAuthenticated()) {
      navigate("/admin", { replace: true });
    }
  }, [auth, navigate]);

  const isSA = auth.isSuperAdmin();
  const sekolahIdAdmin = auth.getSekolahId(); // null jika superadmin

  // ── Data ────────────────────────────────────────────────────────────────────
  const [ppdbList, setPpdbList] = useState([]);
  const [sekolahList, setSekolahList] = useState([]);

  useEffect(() => {
    const rawPpdb = db.getAll("ppdb") ?? [];
    const rawSekolah = db.getAll("sekolah") ?? [];
    setPpdbList(rawPpdb);
    setSekolahList(rawSekolah);
  }, [db]);

  // ── Filter state ─────────────────────────────────────────────────────────
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("semua");
  const [filterJenjang, setFilterJenjang] = useState("semua");
  const [filterSekolah, setFilterSekolah] = useState(
    isSA ? "semua" : (sekolahIdAdmin ?? "semua"),
  );

  // ── Modal state ──────────────────────────────────────────────────────────
  const [modalDetail, setModalDetail] = useState(null); // row data
  const [deleteTarget, setDeleteTarget] = useState(null); // row data

  // ── Derived data ─────────────────────────────────────────────────────────
  const scopedPpdb = isSA
    ? ppdbList
    : ppdbList.filter((p) => p.sekolah_id === sekolahIdAdmin);

  const filtered = scopedPpdb.filter((p) => {
    const byStatus = filterStatus === "semua" || p.status === filterStatus;
    const byJenjang = filterJenjang === "semua" || p.jenjang === filterJenjang;
    const bySekolah =
      filterSekolah === "semua" || p.sekolah_id === filterSekolah;
    const q = search.toLowerCase();
    const bySearch =
      !q ||
      p.nama_lengkap.toLowerCase().includes(q) ||
      p.nama_ayah?.toLowerCase().includes(q) ||
      p.nama_ibu?.toLowerCase().includes(q);
    return byStatus && byJenjang && bySekolah && bySearch;
  });

  const statPending = scopedPpdb.filter((p) => p.status === "pending").length;
  const statDiterima = scopedPpdb.filter((p) => p.status === "diterima").length;
  const statDitolak = scopedPpdb.filter((p) => p.status === "ditolak").length;

  const sekolahNama = (id) => sekolahList.find((s) => s.id === id)?.nama ?? "-";

  // ── Actions ──────────────────────────────────────────────────────────────
  const handleUpdateStatus = (id, status) => {
    const updated = ppdbList.map((p) => (p.id === id ? { ...p, status } : p));
    db.updateById?.("ppdb", id, { status });
    setPpdbList(updated);
    if (status === "diterima") toast.success("✓ Pendaftar diterima");
    else toast.warning("Pendaftar ditolak");
  };

  const handleDelete = (id) => {
    db.deleteById?.("ppdb", id);
    setPpdbList((prev) => prev.filter((p) => p.id !== id));
    toast.success("Data pendaftar dihapus");
  };

  const handleExport = () => {
    toast.info("Export Excel — fitur akan tersedia segera");
  };

  // ── Guard: belum login ────────────────────────────────────────────────────
  if (!auth.isAuthenticated()) return null;

  const adminSession = auth.getAdminSession();
  const adminData = {
    nama: adminSession?.nama ?? "Admin",
    role: adminSession?.role ?? "admin_sekolah",
    sekolah_id: adminSession?.sekolah_id ?? null,
  };
  const handleLogout = () => {
    auth.logout();
    window.location.href = "/admin";
  };
  const { handleBackup, handleRestore } = useBackupRestore();

  return (
    <AdminLayout
      activePage="ppdb"
      admin={adminData}
      onLogout={handleLogout}
      onBackup={isSA ? handleBackup : undefined}
      onRestore={isSA ? handleRestore : undefined}
    >
      <style>{pageCss}</style>
      <div className="pg-ppdb">
        {/* Header */}
        <div
          className="fu fu1"
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
            marginBottom: 4,
          }}
        >
          <div>
            <div className="pg-title">Manajemen PPDB</div>
            <div className="pg-sub">
              Penerimaan Peserta Didik Baru · Tahun Ajaran 2026/2027
              {!isSA && ` · ${sekolahNama(sekolahIdAdmin)}`}
            </div>
          </div>
          <button
            className="pp-btn outline"
            onClick={handleExport}
            style={{ height: 36 }}
          >
            <IcDownload /> Export Excel
          </button>
        </div>

        {/* Stats */}
        <div className="tm-stats fu fu2">
          <div className="tm-stat">
            <div className="tm-stat-dot" style={{ background: "#f59e0b" }} />
            <div>
              <div className="tm-stat-val" style={{ color: "#92400e" }}>
                {statPending}
              </div>
              <div className="tm-stat-lbl">Pending</div>
            </div>
          </div>
          <div className="tm-stat">
            <div className="tm-stat-dot" style={{ background: "#16a34a" }} />
            <div>
              <div className="tm-stat-val" style={{ color: "#166534" }}>
                {statDiterima}
              </div>
              <div className="tm-stat-lbl">Diterima</div>
            </div>
          </div>
          <div className="tm-stat">
            <div className="tm-stat-dot" style={{ background: "#dc2626" }} />
            <div>
              <div className="tm-stat-val" style={{ color: "#991b1b" }}>
                {statDitolak}
              </div>
              <div className="tm-stat-lbl">Ditolak</div>
            </div>
          </div>
          <div className="tm-stat">
            <div className="tm-stat-dot" style={{ background: "#6b7280" }} />
            <div>
              <div className="tm-stat-val" style={{ color: "#111827" }}>
                {statPending + statDiterima + statDitolak}
              </div>
              <div className="tm-stat-lbl">Total</div>
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="pp-toolbar fu fu3">
          <div className="pp-search-wrap">
            <div className="pp-search-icon">
              <IcSearch />
            </div>
            <input
              className="pp-search"
              placeholder="Cari nama pendaftar…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="pp-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="semua">Semua Status</option>
            <option value="pending">Pending</option>
            <option value="diterima">Diterima</option>
            <option value="ditolak">Ditolak</option>
          </select>

          <select
            className="pp-select"
            value={filterJenjang}
            onChange={(e) => setFilterJenjang(e.target.value)}
          >
            <option value="semua">Semua Jenjang</option>
            <option value="TK">TK</option>
            <option value="SD">SD</option>
            <option value="SMP">SMP</option>
            <option value="SMA">SMA</option>
          </select>

          {isSA && (
            <select
              className="pp-select"
              value={filterSekolah}
              onChange={(e) => setFilterSekolah(e.target.value)}
            >
              <option value="semua">Semua Sekolah</option>
              {sekolahList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Tabel */}
        <div className="pp-card fu fu3">
          <div className="pp-table-wrap">
            <table className="pp-table">
              <thead>
                <tr>
                  <th>Nama Pendaftar</th>
                  <th>Jenjang</th>
                  {isSA && <th>Sekolah Tujuan</th>}
                  <th>Tgl Daftar</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={isSA ? 6 : 5}>
                      <div className="pp-empty">
                        <div className="pp-empty-icon">📋</div>
                        <div className="pp-empty-txt">
                          {search ||
                          filterStatus !== "semua" ||
                          filterJenjang !== "semua"
                            ? "Tidak ada data yang cocok dengan filter."
                            : "Belum ada pendaftar PPDB."}
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filtered.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div style={{ fontWeight: 500 }}>{p.nama_lengkap}</div>
                        <div className="td-m">
                          {p.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"}{" "}
                          · {p.kota_lahir}
                        </div>
                      </td>
                      <td>
                        <JBadge j={p.jenjang} />
                      </td>
                      {isSA && (
                        <td className="td-m">{sekolahNama(p.sekolah_id)}</td>
                      )}
                      <td className="td-m">{fmtDate(p.created_at)}</td>
                      <td>
                        <StatusBadge status={p.status} />
                      </td>
                      <td>
                        <SplitButtonPPDB
                          row={p}
                          onDetail={setModalDetail}
                          onTerima={(id) => handleUpdateStatus(id, "diterima")}
                          onTolak={(id) => handleUpdateStatus(id, "ditolak")}
                          onDelete={setDeleteTarget}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Footer tabel */}
          {filtered.length > 0 && (
            <div
              style={{
                padding: "10px 16px",
                borderTop: "1px solid #f9fafb",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              <span className="td-m">
                {filtered.length} pendaftar ditampilkan
              </span>
              {filterStatus === "semua" && (
                <span className="td-m">
                  Pending:{" "}
                  {filtered.filter((p) => p.status === "pending").length} ·{" "}
                  Diterima:{" "}
                  {filtered.filter((p) => p.status === "diterima").length} ·{" "}
                  Ditolak:{" "}
                  {filtered.filter((p) => p.status === "ditolak").length}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Modal detail */}
        {modalDetail && (
          <ModalDetailPendaftar
            data={modalDetail}
            sekolahList={sekolahList}
            onClose={() => setModalDetail(null)}
            onUpdateStatus={handleUpdateStatus}
            onDelete={(id) => {
              handleDelete(id);
              setModalDetail(null);
            }}
          />
        )}

        {/* Modal hapus dari tabel */}
        {deleteTarget && (
          <ModalHapusPendaftar
            nama={deleteTarget.nama_lengkap}
            onClose={() => setDeleteTarget(null)}
            onConfirm={() => {
              handleDelete(deleteTarget.id);
              setDeleteTarget(null);
            }}
          />
        )}
      </div>
    </AdminLayout>
  );
}
