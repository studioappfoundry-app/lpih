import { useRef, useEffect, useState } from "react";

/**
 * WysiwygEditor.jsx — WYSIWYG editor dengan 13 tools toolbar
 * Diextract dari AdminArtikel.jsx & dipakai juga di AdminSekolah.jsx
 *
 * Props:
 *   - value       {string}    - HTML content awal (dikontrol dari luar)
 *   - onChange    {function}  - dipanggil dengan HTML string setiap kali konten berubah
 *   - placeholder {string}    - placeholder teks saat editor kosong
 *   - minHeight   {string}    - min-height CSS editor area, default "280px"
 *   - showCharCount {boolean} - tampilkan char count di bawah editor, default true
 *
 * Penggunaan:
 *   import WysiwygEditor from "../../components/ui/WysiwygEditor";
 *
 *   const [konten, setKonten] = useState("");
 *   <WysiwygEditor value={konten} onChange={setKonten} placeholder="Tulis konten artikel..." />
 *
 * 13 Tools:
 *   1. Undo          2. Redo
 *   3. Format Block (Paragraph / H1 / H2 / H3 / Blockquote)
 *   4. Bold          5. Italic       6. Underline    7. Strikethrough
 *   8. Bullet List   9. Numbered List
 *   10. Align Left  11. Align Center 12. Align Right  13. Align Justify
 *   + Insert Link   + Insert Image (URL)
 */

// ─── CSS ──────────────────────────────────────────────────────────────────────
const css = `
  .ed-wysiwyg-wrap {
    border: 1.5px solid #e5e7eb;
    border-radius: 8px;
    overflow: hidden;
    transition: border-color .14s;
  }
  .ed-wysiwyg-wrap:focus-within { border-color: #1a3a2a; }

  .ed-toolbar {
    display: flex; align-items: center; gap: 2px;
    padding: 6px 8px;
    border-bottom: 1px solid #f3f4f6;
    background: #fafaf8;
    flex-wrap: wrap;
  }
  .ed-tb-btn {
    width: 28px; height: 26px;
    border-radius: 5px;
    background: none; border: none;
    cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    color: #6b7280;
    transition: all .12s;
    flex-shrink: 0;
  }
  .ed-tb-btn:hover { background: #f3f4f6; color: #111827; }
  .ed-tb-btn.active { background: #f0fdf4; color: #1a3a2a; }

  .ed-tb-div {
    width: 1px; height: 16px;
    background: #e5e7eb;
    margin: 0 3px;
    flex-shrink: 0;
  }
  .ed-tb-select {
    height: 26px;
    border: 1px solid #e5e7eb;
    border-radius: 5px;
    font-size: .72rem;
    font-family: 'DM Sans', sans-serif;
    color: #374151;
    background: #fff;
    padding: 0 4px;
    outline: none;
    cursor: pointer;
    transition: border-color .12s;
  }
  .ed-tb-select:hover { border-color: #d1d5db; background: #f3f4f6; }

  .ed-content {
    min-height: 280px;
    padding: 14px 16px;
    font-size: .86rem;
    font-family: 'DM Sans', sans-serif;
    line-height: 1.75;
    color: #374151;
    outline: none;
  }
  .ed-content:empty::before {
    content: attr(data-placeholder);
    color: #9ca3af;
    pointer-events: none;
  }
  .ed-content h1 { font-family: 'Lora', serif; font-size: 1.2rem; font-weight: 700; color: #111827; margin: 16px 0 8px; }
  .ed-content h2 { font-family: 'Lora', serif; font-size: 1.05rem; font-weight: 600; color: #111827; margin: 14px 0 6px; }
  .ed-content h3 { font-family: 'Lora', serif; font-size: .93rem; font-weight: 600; color: #374151; margin: 12px 0 5px; }
  .ed-content p  { margin-bottom: 10px; }
  .ed-content ul, .ed-content ol { margin: 0 0 10px 20px; }
  .ed-content li { margin-bottom: 4px; }
  .ed-content strong { font-weight: 600; color: #111827; }
  .ed-content em { font-style: italic; }
  .ed-content u  { text-decoration: underline; }
  .ed-content s  { text-decoration: line-through; }
  .ed-content blockquote {
    border-left: 3px solid #a7f3d0;
    padding: 8px 14px;
    background: #f0fdf4;
    margin: 10px 0;
    color: #374151;
    font-style: italic;
    border-radius: 0 6px 6px 0;
  }
  .ed-content a   { color: #1a3a2a; text-decoration: underline; }
  .ed-content img { max-width: 100%; border-radius: 8px; margin: 8px 0; }

  .ed-char-count {
    font-size: .65rem;
    color: #9ca3af;
    text-align: right;
    padding: 4px 12px 6px;
    border-top: 1px solid #f9fafb;
    background: #fafaf8;
    font-family: 'DM Sans', sans-serif;
  }
`;

// ─── ICON HELPERS ──────────────────────────────────────────────────────────────

function Svg({ children, size = 13 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

// ─── TOOLBAR BUTTON ──────────────────────────────────────────────────────────

function TbBtn({ title, onMD, children, active = false }) {
  return (
    <button
      className={`ed-tb-btn ${active ? "active" : ""}`}
      title={title}
      onMouseDown={(e) => {
        e.preventDefault(); // jangan hilangkan focus dari editor
        onMD();
      }}
    >
      {children}
    </button>
  );
}

// ─── TOOLBAR ─────────────────────────────────────────────────────────────────

function WysiwygToolbar({ editorRef }) {
  const exec = (cmd, val = null) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, val);
  };

  const insertLink = () => {
    editorRef.current?.focus();
    const url = prompt("Masukkan URL:", "https://");
    if (url && url !== "https://") exec("createLink", url);
  };

  const insertImage = () => {
    editorRef.current?.focus();
    const url = prompt("Masukkan URL gambar:");
    if (url) exec("insertImage", url);
  };

  return (
    <div className="ed-toolbar">
      {/* 1 & 2: Undo / Redo */}
      <TbBtn title="Undo (Ctrl+Z)" onMD={() => exec("undo")}>
        <Svg><path d="M3 7v6h6" /><path d="M3 13C3 8.029 7.029 4 12 4a9 9 0 0 1 9 9" /></Svg>
      </TbBtn>
      <TbBtn title="Redo (Ctrl+Y)" onMD={() => exec("redo")}>
        <Svg><path d="M21 7v6h-6" /><path d="M21 13C21 8.029 16.971 4 12 4a9 9 0 0 0-9 9" /></Svg>
      </TbBtn>

      <div className="ed-tb-div" />

      {/* 3: Format Block */}
      <select
        className="ed-tb-select"
        title="Format blok"
        defaultValue=""
        onChange={(e) => {
          if (e.target.value) {
            editorRef.current?.focus();
            document.execCommand("formatBlock", false, e.target.value);
          }
          e.target.value = "";
        }}
      >
        <option value="" disabled>Format</option>
        <option value="p">Paragraph</option>
        <option value="h1">Heading 1</option>
        <option value="h2">Heading 2</option>
        <option value="h3">Heading 3</option>
        <option value="blockquote">Blockquote</option>
      </select>

      <div className="ed-tb-div" />

      {/* 4: Bold */}
      <TbBtn title="Bold (Ctrl+B)" onMD={() => exec("bold")}>
        <Svg strokeWidth="2.5"><path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z" /><path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z" /></Svg>
      </TbBtn>

      {/* 5: Italic */}
      <TbBtn title="Italic (Ctrl+I)" onMD={() => exec("italic")}>
        <Svg strokeWidth="2.5"><line x1="19" y1="4" x2="10" y2="4" /><line x1="14" y1="20" x2="5" y2="20" /><line x1="15" y1="4" x2="9" y2="20" /></Svg>
      </TbBtn>

      {/* 6: Underline */}
      <TbBtn title="Underline (Ctrl+U)" onMD={() => exec("underline")}>
        <Svg strokeWidth="2.5"><path d="M6 4v6a6 6 0 0 0 12 0V4" /><line x1="4" y1="20" x2="20" y2="20" /></Svg>
      </TbBtn>

      {/* 7: Strikethrough */}
      <TbBtn title="Strikethrough" onMD={() => exec("strikeThrough")}>
        <Svg strokeWidth="2.5">
          <path d="M17.3 12H6.7" />
          <path d="M10 7.7C10 6.2 10.9 5 12.5 5S15 6.2 15 7.7" />
          <path d="M14 16.3C14 17.8 13.1 19 11.5 19S9 17.8 9 16.3" />
        </Svg>
      </TbBtn>

      <div className="ed-tb-div" />

      {/* 8: Bullet list */}
      <TbBtn title="Bullet list" onMD={() => exec("insertUnorderedList")}>
        <Svg>
          <line x1="9" y1="6" x2="20" y2="6" /><line x1="9" y1="12" x2="20" y2="12" /><line x1="9" y1="18" x2="20" y2="18" />
          <circle cx="4" cy="6" r="1" fill="currentColor" stroke="none" />
          <circle cx="4" cy="12" r="1" fill="currentColor" stroke="none" />
          <circle cx="4" cy="18" r="1" fill="currentColor" stroke="none" />
        </Svg>
      </TbBtn>

      {/* 9: Numbered list */}
      <TbBtn title="Numbered list" onMD={() => exec("insertOrderedList")}>
        <Svg>
          <line x1="10" y1="6" x2="21" y2="6" /><line x1="10" y1="12" x2="21" y2="12" /><line x1="10" y1="18" x2="21" y2="18" />
          <path d="M4 6h1v4" /><path d="M4 10h2" />
          <path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />
        </Svg>
      </TbBtn>

      <div className="ed-tb-div" />

      {/* 10: Align Left */}
      <TbBtn title="Rata kiri" onMD={() => exec("justifyLeft")}>
        <Svg><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="15" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></Svg>
      </TbBtn>

      {/* 11: Align Center */}
      <TbBtn title="Rata tengah" onMD={() => exec("justifyCenter")}>
        <Svg><line x1="3" y1="6" x2="21" y2="6" /><line x1="6" y1="12" x2="18" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></Svg>
      </TbBtn>

      {/* 12: Align Right */}
      <TbBtn title="Rata kanan" onMD={() => exec("justifyRight")}>
        <Svg><line x1="3" y1="6" x2="21" y2="6" /><line x1="9" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></Svg>
      </TbBtn>

      {/* 13: Justify */}
      <TbBtn title="Rata kanan-kiri" onMD={() => exec("justifyFull")}>
        <Svg><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></Svg>
      </TbBtn>

      <div className="ed-tb-div" />

      {/* Link */}
      <TbBtn title="Insert Link" onMD={insertLink}>
        <Svg><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></Svg>
      </TbBtn>

      {/* Image URL */}
      <TbBtn title="Insert Image (URL)" onMD={insertImage}>
        <Svg><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></Svg>
      </TbBtn>
    </div>
  );
}

// ─── WYSIWYG EDITOR COMPONENT ────────────────────────────────────────────────

export default function WysiwygEditor({
  value = "",
  onChange,
  placeholder = "Tulis konten di sini...",
  minHeight = "280px",
  showCharCount = true,
}) {
  const editorRef = useRef(null);
  const [charCount, setCharCount] = useState(0);
  const isFirstMount = useRef(true);

  // Set konten awal sekali (saat mount atau saat value berubah dari luar)
  useEffect(() => {
    if (editorRef.current && isFirstMount.current) {
      editorRef.current.innerHTML = value || "";
      setCharCount(editorRef.current.innerText.length);
      isFirstMount.current = false;
    }
  }, []);

  // Sinkronisasi jika value dari luar berubah secara programatik
  // (misal: reset form, load data edit)
  useEffect(() => {
    if (!editorRef.current) return;
    const current = editorRef.current.innerHTML;
    if (value !== current && !editorRef.current.contains(document.activeElement)) {
      editorRef.current.innerHTML = value || "";
      setCharCount(editorRef.current.innerText.length);
    }
  }, [value]);

  const handleInput = () => {
    if (!editorRef.current) return;
    const html = editorRef.current.innerHTML;
    setCharCount(editorRef.current.innerText.length);
    if (onChange) onChange(html);
  };

  return (
    <>
      <style>{css}</style>
      <div className="ed-wysiwyg-wrap">
        <WysiwygToolbar editorRef={editorRef} />
        <div
          ref={editorRef}
          className="ed-content"
          contentEditable
          suppressContentEditableWarning
          data-placeholder={placeholder}
          style={{ minHeight }}
          onInput={handleInput}
        />
        {showCharCount && (
          <div className="ed-char-count">{charCount} karakter</div>
        )}
      </div>
    </>
  );
}
