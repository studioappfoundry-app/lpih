import { useState, useCallback, useEffect, useRef } from "react";

/**
 * Toast.jsx — Toast notifikasi 2.5 detik
 *
 * Exports:
 *   - Toast       → komponen render (letakkan sekali di root layout)
 *   - useToast    → hook untuk trigger toast dari komponen mana saja
 *
 * Cara pakai:
 *
 *   1. Pasang <Toast /> di dalam AdminLayout atau root app (sekali saja):
 *      import Toast from "../../components/ui/Toast";
 *      <Toast />
 *
 *   2. Panggil hook di komponen mana saja:
 *      import { useToast } from "../../components/ui/Toast";
 *      const toast = useToast();
 *      toast.success("Data berhasil disimpan");
 *      toast.error("Terjadi kesalahan");
 *      toast.info("3 data diperbarui");
 *      toast.warning("Koneksi lambat");
 *
 * Atau pakai helper global (tanpa hook — untuk kode di luar komponen):
 *      import { showToast } from "../../components/ui/Toast";
 *      showToast("Berhasil!", "success");
 */

// ─── GLOBAL EVENT BUS ─────────────────────────────────────────────────────────
// Sederhana: dispatch custom event ke window

const TOAST_EVENT = "lpih:toast";

export function showToast(message, type = "success") {
  window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: { message, type } }));
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const css = `
  @keyframes toast-in  { from { opacity:0; transform: translateX(20px); } to { opacity:1; transform: translateX(0); } }
  @keyframes toast-out { from { opacity:1; transform: translateX(0); }    to { opacity:0; transform: translateX(20px); } }

  .toast-container {
    position: fixed;
    bottom: 24px; right: 24px;
    z-index: 300;
    display: flex; flex-direction: column; gap: 8px;
    pointer-events: none;
  }
  .toast-item {
    display: flex; align-items: center; gap: 10px;
    padding: 11px 16px;
    border-radius: 10px;
    font-size: .82rem;
    font-family: 'DM Sans', sans-serif;
    font-weight: 500;
    box-shadow: 0 4px 16px rgba(0,0,0,.2);
    animation: toast-in .2s ease forwards;
    pointer-events: auto;
    min-width: 220px;
    max-width: 360px;
    line-height: 1.4;
  }
  .toast-item.exiting {
    animation: toast-out .2s ease forwards;
  }
  .toast-success { background: #1a3a2a; color: #fff; }
  .toast-error   { background: #dc2626; color: #fff; }
  .toast-warning { background: #d97706; color: #fff; }
  .toast-info    { background: #1e40af; color: #fff; }
  .toast-icon { display: flex; flex-shrink: 0; opacity: .85; }
  .toast-msg  { flex: 1; }
`;

const ICONS = {
  success: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  error: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  ),
  warning: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  info: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
};

const DURATION = 2500; // ms
const EXIT_DURATION = 200; // ms

let toastId = 0;

// ─── TOAST COMPONENT ──────────────────────────────────────────────────────────

export default function Toast() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback(({ message, type = "success" }) => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, message, type, exiting: false }]);

    // Mulai exit animation sebelum remove
    setTimeout(() => {
      setToasts((prev) => prev.map((t) => t.id === id ? { ...t, exiting: true } : t));
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, EXIT_DURATION);
    }, DURATION);
  }, []);

  // Subscribe ke event bus global
  useEffect(() => {
    const handler = (e) => addToast(e.detail);
    window.addEventListener(TOAST_EVENT, handler);
    return () => window.removeEventListener(TOAST_EVENT, handler);
  }, [addToast]);

  if (toasts.length === 0) return null;

  return (
    <>
      <style>{css}</style>
      <div className="toast-container" aria-live="polite" aria-atomic="false">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`toast-item toast-${t.type} ${t.exiting ? "exiting" : ""}`}
            role="status"
          >
            <span className="toast-icon">{ICONS[t.type] || ICONS.info}</span>
            <span className="toast-msg">{t.message}</span>
          </div>
        ))}
      </div>
    </>
  );
}

// ─── useToast HOOK ────────────────────────────────────────────────────────────

export function useToast() {
  return {
    success: (msg) => showToast(msg, "success"),
    error:   (msg) => showToast(msg, "error"),
    warning: (msg) => showToast(msg, "warning"),
    info:    (msg) => showToast(msg, "info"),
    show:    (msg, type = "success") => showToast(msg, type),
  };
}
