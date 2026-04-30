import { useState, useEffect, useRef } from "react";

/**
 * ConfirmDialog.jsx — Dialog konfirmasi reusable
 *
 * Dua mode:
 *   1. Single confirm  — tombol Konfirmasi langsung
 *   2. Double confirm  — harus ketik teks tertentu sebelum tombol aktif
 *                        (dipakai di AdminSetting untuk aksi berbahaya)
 *
 * Props:
 *   - open         {boolean}   - tampilkan dialog
 *   - onClose      {function}  - dipanggil saat batal / tutup
 *   - onConfirm    {function}  - dipanggil saat konfirmasi berhasil
 *   - title        {string}    - judul dialog
 *   - description  {string|ReactNode} - teks penjelasan
 *   - confirmLabel {string}    - label tombol konfirmasi, default "Konfirmasi"
 *   - cancelLabel  {string}    - label tombol batal, default "Batal"
 *   - variant      {string}    - "danger" | "warning" | "default"
 *   - requireInput {string}    - jika diisi, user harus ketik teks ini persis untuk unlock tombol
 *                                (double confirm mode)
 *   - requireInputLabel {string} - instruksi di atas input (default: "Ketik \"[requireInput]\" untuk melanjutkan:")
 *
 * Contoh single confirm:
 *   <ConfirmDialog
 *     open={showDel}
 *     onClose={() => setShowDel(false)}
 *     onConfirm={handleDelete}
 *     title="Hapus Artikel?"
 *     description="Artikel yang dihapus tidak dapat dikembalikan."
 *     confirmLabel="Ya, Hapus"
 *     variant="danger"
 *   />
 *
 * Contoh double confirm (reset tahun ajaran):
 *   <ConfirmDialog
 *     open={showReset}
 *     onClose={() => setShowReset(false)}
 *     onConfirm={handleReset}
 *     title="Reset Tahun Ajaran?"
 *     description="Semua tagihan akan direset. Data history SPP tetap tersimpan."
 *     confirmLabel="Reset Sekarang"
 *     variant="danger"
 *     requireInput="RESET"
 *   />
 */

// ─── CSS ──────────────────────────────────────────────────────────────────────
const css = `
  @keyframes cd-fade-in  { from { opacity: 0 } to { opacity: 1 } }
  @keyframes cd-slide-up { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }

  .cd-overlay {
    position: fixed; inset: 0;
    background: rgba(0,0,0,.5);
    z-index: 200;
    display: flex; align-items: center; justify-content: center;
    padding: 16px;
    animation: cd-fade-in .15s ease;
  }
  .cd-box {
    background: #fff;
    border-radius: 16px;
    width: 100%;
    max-width: 420px;
    box-shadow: 0 20px 60px rgba(0,0,0,.25);
    animation: cd-slide-up .2s ease;
    overflow: hidden;
    font-family: 'DM Sans', sans-serif;
  }
  .cd-body { padding: 28px 24px 20px; }
  .cd-foot { padding: 12px 20px 18px; display: flex; gap: 10px; justify-content: flex-end; }

  /* Icon area */
  .cd-ico {
    width: 46px; height: 46px;
    border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    margin: 0 auto 16px;
  }
  .cd-ico-danger  { background: #fef2f2; color: #dc2626; }
  .cd-ico-warning { background: #fffbeb; color: #d97706; }
  .cd-ico-default { background: #f0fdf4; color: #1a3a2a; }

  .cd-title {
    font-family: 'Lora', serif;
    font-size: 1rem;
    font-weight: 600;
    color: #111827;
    text-align: center;
    margin-bottom: 8px;
  }
  .cd-desc {
    font-size: .82rem;
    color: #6b7280;
    text-align: center;
    line-height: 1.6;
  }

  /* Double confirm input */
  .cd-input-section { margin-top: 18px; }
  .cd-input-lbl {
    font-size: .76rem;
    color: #374151;
    margin-bottom: 6px;
    display: block;
    text-align: left;
  }
  .cd-input-lbl strong { color: #111827; }
  .cd-input-lbl code {
    background: #f3f4f6;
    padding: 1px 5px;
    border-radius: 4px;
    font-family: monospace;
    font-size: .8rem;
    color: #111827;
  }
  .cd-input {
    width: 100%;
    padding: 9px 12px;
    border: 1.5px solid #e5e7eb;
    border-radius: 8px;
    font-size: .85rem;
    font-family: monospace;
    color: #111827;
    outline: none;
    transition: border-color .14s;
    background: #fff;
    text-align: center;
    letter-spacing: .05em;
  }
  .cd-input:focus { border-color: #1a3a2a; }
  .cd-input.matched { border-color: #16a34a; background: #f0fdf4; color: #166534; }

  /* Buttons */
  .cd-btn {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 9px 18px;
    border-radius: 8px;
    font-size: .82rem;
    font-family: 'DM Sans', sans-serif;
    font-weight: 500;
    cursor: pointer;
    border: none;
    transition: all .14s;
    white-space: nowrap;
  }
  .cd-btn-cancel {
    background: none;
    color: #6b7280;
    border: 1.5px solid #e5e7eb;
  }
  .cd-btn-cancel:hover { background: #f9fafb; color: #111827; border-color: #d1d5db; }

  .cd-btn-danger  { background: #dc2626; color: #fff; }
  .cd-btn-danger:hover  { background: #b91c1c; }
  .cd-btn-danger:disabled { background: #fca5a5; cursor: not-allowed; }

  .cd-btn-warning { background: #d97706; color: #fff; }
  .cd-btn-warning:hover  { background: #b45309; }
  .cd-btn-warning:disabled { background: #fcd34d; cursor: not-allowed; }

  .cd-btn-default { background: #1a3a2a; color: #fff; }
  .cd-btn-default:hover  { background: #0f2318; }
  .cd-btn-default:disabled { background: #6b7280; cursor: not-allowed; }
`;

// ─── ICON PER VARIANT ─────────────────────────────────────────────────────────

const ICONS = {
  danger: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  ),
  warning: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  default: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
};

// ─── COMPONENT ────────────────────────────────────────────────────────────────

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = "Konfirmasi",
  description,
  confirmLabel = "Konfirmasi",
  cancelLabel = "Batal",
  variant = "danger",
  requireInput = "",
  requireInputLabel = "",
}) {
  const [inputVal, setInputVal] = useState("");
  const inputRef = useRef(null);

  const isDoubleConfirm = !!requireInput;
  const isMatched = !isDoubleConfirm || inputVal.trim() === requireInput;

  // Reset input saat dialog ditutup
  useEffect(() => {
    if (!open) {
      setInputVal("");
    } else if (isDoubleConfirm) {
      // Focus ke input saat dialog buka
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  // Escape untuk tutup
  useEffect(() => {
    if (!open) return;
    const fn = (e) => { if (e.key === "Escape") onClose?.(); };
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, [open, onClose]);

  // Prevent body scroll
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;

  const handleConfirm = () => {
    if (!isMatched) return;
    onConfirm?.();
    onClose?.();
  };

  const icoClass = `cd-ico cd-ico-${variant}`;
  const btnClass = `cd-btn cd-btn-${variant}`;
  const defaultLabel = requireInputLabel ||
    `Ketik <code>${requireInput}</code> untuk melanjutkan:`;

  return (
    <>
      <style>{css}</style>
      <div className="cd-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
        <div className="cd-box" role="alertdialog" aria-modal="true" aria-labelledby="cd-title">
          <div className="cd-body">
            {/* Icon */}
            <div className={icoClass}>
              {ICONS[variant] || ICONS.default}
            </div>

            {/* Title */}
            <div className="cd-title" id="cd-title">{title}</div>

            {/* Description */}
            {description && (
              <div className="cd-desc">
                {typeof description === "string" ? description : description}
              </div>
            )}

            {/* Double confirm input */}
            {isDoubleConfirm && (
              <div className="cd-input-section">
                <label className="cd-input-lbl">
                  <span dangerouslySetInnerHTML={{ __html: defaultLabel }} />
                </label>
                <input
                  ref={inputRef}
                  type="text"
                  className={`cd-input ${isMatched && inputVal ? "matched" : ""}`}
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && isMatched) handleConfirm();
                  }}
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>
            )}
          </div>

          <div className="cd-foot">
            <button className="cd-btn cd-btn-cancel" onClick={onClose}>
              {cancelLabel}
            </button>
            <button
              className={btnClass}
              onClick={handleConfirm}
              disabled={!isMatched}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
