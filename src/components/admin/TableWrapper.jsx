/**
 * TableWrapper.jsx — Wrapper tabel dengan overflow-x hanya di dalam wrapper
 *
 * Solusi untuk masalah overflow-x di mobile:
 * Overflow scroll hanya di div ini (bukan di halaman/body), sehingga
 * halaman tetap muat di layar mobile tanpa scroll horizontal.
 *
 * Props:
 *   - children   {ReactNode}  - elemen <table> atau konten tabel
 *   - className  {string}     - class tambahan untuk wrapper luar (card)
 *   - style      {object}     - style tambahan untuk wrapper luar
 *
 * Penggunaan:
 *   <TableWrapper>
 *     <table>...</table>
 *   </TableWrapper>
 */

const css = `
  .tw-card {
    background: #fff;
    border: 1px solid #f3f4f6;
    border-radius: 12px;
    overflow: hidden;   /* clip radius saja, bukan scroll */
  }
  .tw-scroll {
    overflow-x: auto;   /* scroll hanya di sini */
    -webkit-overflow-scrolling: touch;
  }
  /* Scrollbar tipis di dalam tabel */
  .tw-scroll::-webkit-scrollbar { height: 4px; }
  .tw-scroll::-webkit-scrollbar-track { background: transparent; }
  .tw-scroll::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 2px; }
`;

export default function TableWrapper({ children, className = "", style = {}, noCard = false }) {
  if (noCard) {
    return (
      <>
        <style>{css}</style>
        <div className={`tw-scroll ${className}`} style={style}>
          {children}
        </div>
      </>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div className={`tw-card ${className}`} style={style}>
        <div className="tw-scroll">
          {children}
        </div>
      </div>
    </>
  );
}
