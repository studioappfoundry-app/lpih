import { useEffect, useRef } from "react";

/**
 * Modal.jsx — Base modal reusable
 *
 * Props:
 *   - open      {boolean}    - tampilkan/sembunyikan modal
 *   - onClose   {function}   - dipanggil saat backdrop diklik atau tombol X ditekan
 *   - title     {string}     - judul modal (opsional)
 *   - maxWidth  {string}     - Tailwind max-w-* class, default "max-w-lg"
 *   - children  {ReactNode}  - konten modal
 *   - footer    {ReactNode}  - slot footer (tombol aksi), opsional
 *   - hideClose {boolean}    - sembunyikan tombol X di pojok kanan atas
 *
 * Penggunaan:
 *   <Modal open={showModal} onClose={() => setShowModal(false)} title="Judul">
 *     <p>Konten modal</p>
 *     <Modal.Footer>
 *       <button onClick={() => setShowModal(false)}>Batal</button>
 *     </Modal.Footer>
 *   </Modal>
 *
 *   Atau pakai prop footer:
 *   <Modal footer={<button>OK</button>}>...</Modal>
 */

const css = `
  @keyframes modal-fade-in  { from { opacity: 0 } to { opacity: 1 } }
  @keyframes modal-slide-up { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
  .modal-overlay {
    position: fixed; inset: 0;
    background: rgba(0,0,0,.45);
    z-index: 100;
    display: flex; align-items: center; justify-content: center;
    padding: 16px;
    animation: modal-fade-in .15s ease;
  }
  .modal-box {
    background: #fff;
    border-radius: 16px;
    width: 100%;
    box-shadow: 0 20px 60px rgba(0,0,0,.2);
    animation: modal-slide-up .2s ease;
    overflow: hidden;
    display: flex; flex-direction: column;
    max-height: calc(100vh - 32px);
  }
  .modal-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 18px 22px 16px;
    border-bottom: 1px solid #f3f4f6;
    flex-shrink: 0;
  }
  .modal-title {
    font-family: 'Lora', serif;
    font-size: .98rem;
    font-weight: 600;
    color: #111827;
  }
  .modal-close-btn {
    width: 30px; height: 30px;
    border-radius: 7px;
    border: 1.5px solid #e5e7eb;
    background: none;
    cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    color: #9ca3af;
    transition: all .13s;
    flex-shrink: 0;
  }
  .modal-close-btn:hover { background: #f9fafb; color: #111827; border-color: #d1d5db; }
  .modal-body {
    padding: 20px 22px;
    overflow-y: auto;
    flex: 1;
    font-family: 'DM Sans', sans-serif;
    font-size: .85rem;
    color: #374151;
    line-height: 1.6;
  }
  .modal-footer {
    padding: 12px 20px 18px;
    display: flex; gap: 10px; justify-content: flex-end;
    border-top: 1px solid #f9fafb;
    flex-shrink: 0;
  }
`;

export default function Modal({
  open,
  onClose,
  title,
  maxWidth = "max-w-lg",
  children,
  footer,
  hideClose = false,
}) {
  const overlayRef = useRef(null);

  // Tutup dengan Escape
  useEffect(() => {
    if (!open) return;
    const fn = (e) => { if (e.key === "Escape") onClose?.(); };
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, [open, onClose]);

  // Cegah scroll body saat modal buka
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;

  // Pisahkan Modal.Footer dari children biasa
  const childArray = Array.isArray(children) ? children : [children];
  const footerSlot = childArray.find((c) => c?.type === Modal.Footer);
  const bodyChildren = childArray.filter((c) => c?.type !== Modal.Footer);

  return (
    <>
      <style>{css}</style>
      <div
        className="modal-overlay"
        ref={overlayRef}
        onClick={(e) => { if (e.target === overlayRef.current) onClose?.(); }}
      >
        <div
          className={`modal-box w-full ${maxWidth}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? "modal-title" : undefined}
        >
          {/* Header */}
          {(title || !hideClose) && (
            <div className="modal-header">
              {title && <div className="modal-title" id="modal-title">{title}</div>}
              {!title && <div />}
              {!hideClose && (
                <button className="modal-close-btn" onClick={onClose} aria-label="Tutup">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          )}

          {/* Body */}
          <div className="modal-body">{bodyChildren}</div>

          {/* Footer — dari prop atau dari slot Modal.Footer */}
          {(footer || footerSlot) && (
            <div className="modal-footer">
              {footer || footerSlot?.props?.children}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

/**
 * Modal.Footer — slot helper agar bisa ditulis di dalam children
 * <Modal>
 *   <p>Konten</p>
 *   <Modal.Footer>
 *     <button>OK</button>
 *   </Modal.Footer>
 * </Modal>
 */
Modal.Footer = function ModalFooter({ children }) {
  return <>{children}</>;
};
