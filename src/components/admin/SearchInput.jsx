/**
 * SearchInput.jsx — Input pencarian reusable untuk panel admin
 *
 * Props:
 *   - value       {string}    - nilai input (controlled)
 *   - onChange    {function}  - dipanggil saat nilai berubah (e.target.value)
 *   - placeholder {string}    - placeholder (default: "Cari…")
 *   - width       {string}    - lebar input css, default "180px"
 *   - onClear     {function}  - opsional, tampilkan tombol X jika diisi
 *
 * Penggunaan:
 *   <SearchInput value={q} onChange={setQ} placeholder="Cari nama siswa…" />
 */

const css = `
  .si-search {
    display: flex; align-items: center; gap: 7px;
    padding: 6px 10px; border: 1px solid #e5e7eb;
    border-radius: 8px; background: #fff;
    transition: border-color .15s;
  }
  .si-search:focus-within { border-color: #86efac; }
  .si-search svg { color: #9ca3af; flex-shrink: 0; }
  .si-search input {
    border: none; background: none; outline: none;
    font-family: 'DM Sans', sans-serif; font-size: .8rem;
    color: #111827;
  }
  .si-search input::placeholder { color: #d1d5db; }
  .si-clear {
    background: none; border: none; padding: 0; cursor: pointer;
    color: #9ca3af; display: flex; align-items: center;
    transition: color .12s;
  }
  .si-clear:hover { color: #374151; }
`;

export default function SearchInput({
  value,
  onChange,
  placeholder = "Cari…",
  width = "180px",
  onClear,
}) {
  return (
    <>
      <style>{css}</style>
      <div className="si-search">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={{ width }}
        />
        {onClear && value && (
          <button className="si-clear" onClick={onClear} title="Hapus pencarian">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>
    </>
  );
}
