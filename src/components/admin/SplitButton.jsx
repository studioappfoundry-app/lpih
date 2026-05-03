/**
 * SplitButton.jsx — Tombol aksi split reusable untuk tabel admin
 *
 * Props:
 *   - label      {string}     - teks tombol utama (default: "Edit")
 *   - onMain     {function}   - aksi tombol utama (kiri)
 *   - items      {Array}      - array item dropdown:
 *                               { label, icon, onClick, divider, danger, disabled }
 *   - mainIcon   {ReactNode}  - icon tombol utama (opsional)
 *   - disabled   {boolean}    - nonaktifkan semua tombol
 *
 * Penggunaan:
 *   <SplitButton
 *     label="Edit"
 *     onMain={handleEdit}
 *     items={[
 *       { label: "Hapus", icon: <IcTrash />, onClick: handleDelete, danger: true },
 *       { divider: true },
 *       { label: "Arsip", icon: <IcArchive />, onClick: handleArchive },
 *     ]}
 *   />
 */

import { useState, useEffect, useRef } from "react";

const css = `
  .sb-wrap { position: relative; display: inline-flex; }
  .sb-main {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 5px 10px; font-size: .75rem; font-weight: 500;
    font-family: 'DM Sans', sans-serif;
    background: #f0fdf4; color: #166534;
    border: 1px solid #bbf7d0; border-right: none;
    border-radius: 7px 0 0 7px; cursor: pointer;
    transition: background .12s; white-space: nowrap;
  }
  .sb-main:hover { background: #dcfce7; }
  .sb-caret {
    display: inline-flex; align-items: center; justify-content: center;
    width: 26px;
    background: #f0fdf4; color: #166534;
    border: 1px solid #bbf7d0;
    border-radius: 0 7px 7px 0; cursor: pointer;
    transition: background .12s;
  }
  .sb-caret:hover { background: #dcfce7; }
  .sb-caret svg { transition: transform .15s; }
  .sb-caret.open svg { transform: rotate(180deg); }
  .sb-dropdown {
    position: absolute; top: calc(100% + 4px); right: 0;
    background: #fff; border: 1px solid #e5e7eb;
    border-radius: 9px; box-shadow: 0 6px 24px rgba(0,0,0,.12);
    min-width: 160px; z-index: 50;
    overflow: hidden;
    animation: sbFade .12s ease;
  }
  @keyframes sbFade { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
  .sb-item {
    display: flex; align-items: center; gap: 8px;
    width: 100%; padding: 8px 13px;
    font-size: .78rem; font-family: 'DM Sans', sans-serif;
    background: none; border: none; cursor: pointer;
    color: #374151; text-align: left;
    transition: background .1s;
  }
  .sb-item:hover { background: #f9fafb; }
  .sb-item.danger { color: #dc2626; }
  .sb-item.danger:hover { background: #fef2f2; }
  .sb-item:disabled { opacity: .45; cursor: not-allowed; }
  .sb-divider { height: 1px; background: #f3f4f6; margin: 3px 0; }
`;

export default function SplitButton({
  label = "Edit",
  onMain,
  items = [],
  mainIcon,
  disabled = false,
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

  return (
    <>
      <style>{css}</style>
      <div className="sb-wrap" ref={ref}>
        <button
          className="sb-main"
          onClick={onMain}
          disabled={disabled}
        >
          {mainIcon && mainIcon}
          {label}
        </button>
        <button
          className={`sb-caret ${open ? "open" : ""}`}
          onClick={() => setOpen((o) => !o)}
          title="Aksi lainnya"
          disabled={disabled}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
        {open && (
          <div className="sb-dropdown">
            {items.map((item, i) => {
              if (item.divider) return <div key={i} className="sb-divider" />;
              return (
                <button
                  key={i}
                  className={`sb-item ${item.danger ? "danger" : ""}`}
                  onClick={() => {
                    setOpen(false);
                    if (item.onClick) item.onClick();
                  }}
                  disabled={item.disabled}
                >
                  {item.icon && item.icon}
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
