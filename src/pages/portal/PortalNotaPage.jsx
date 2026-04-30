import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import useDB from "../../hooks/useDB";

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatRupiah(n) {
  return "Rp " + Number(n).toLocaleString("id-ID");
}

function formatBulanItem(str) {
  const months = [
    "", "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ];
  const [y, m] = str.split("-");
  return `SPP ${months[parseInt(m)]} ${y}`;
}

function formatTanggalFull(str) {
  const d = new Date(str);
  const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jum'at", "Sabtu"];
  const months = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ];
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function generateNotaId(nisn, tanggal) {
  const nis6 = (nisn || "000000").slice(-6).toUpperCase();
  const rand6 = Math.random().toString(36).slice(2, 8).toUpperCase();
  const d = new Date(tanggal);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hash6 = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${nis6}-${rand6}-${dd}${mm}${yyyy}-${hash6}`;
}

// ── Canvas renderer (untuk download PNG) ─────────────────────────────────────
function renderToCanvas({ notaId, siswa, sekolah, history, tanggalFull }) {
  const scale = 2;
  const W = 480;
  const itemCount = history.items.length;
  const estimH = 280 + 5 * 26 + 20 + itemCount * 26 + 80 + 80;

  const canvas = document.createElement("canvas");
  canvas.width = W * scale;
  canvas.height = estimH * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);

  ctx.fillStyle = "#f8f7f5";
  ctx.fillRect(0, 0, W, estimH);

  const cx = 16, cy = 16, cw = W - 32;
  ctx.shadowColor = "rgba(6,78,59,0.12)";
  ctx.shadowBlur = 32;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(cx, cy, cw, estimH - 32, 20);
  ctx.fill();
  ctx.shadowBlur = 0;

  const headerH = 200;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(cx, cy, cw, headerH, [20, 20, 0, 0]);
  ctx.clip();
  ctx.fillStyle = "#064e3b";
  ctx.fillRect(cx, cy, cw, headerH);
  ctx.restore();

  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.font = "bold 10px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("LPIH MALINAU", W / 2, cy + 22);

  ctx.beginPath();
  ctx.arc(W / 2, cy + 90, 36, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.15)";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(W / 2, cy + 90, 26, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#064e3b";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(W / 2 - 11, cy + 90);
  ctx.lineTo(W / 2 - 3, cy + 99);
  ctx.lineTo(W / 2 + 13, cy + 78);
  ctx.stroke();

  ctx.fillStyle = "#a7f3d0";
  ctx.font = "bold 9px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("TRANSAKSI SUKSES", W / 2, cy + 132);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 28px serif";
  ctx.textAlign = "center";
  ctx.fillText(formatRupiah(history.total), W / 2, cy + 165);

  let y = cy + headerH;

  const scallR = 10, scallN = 9, scallS = cw / (scallN + 1);
  ctx.fillStyle = "#f8f7f5";
  ctx.beginPath(); ctx.arc(cx, y, scallR, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + cw, y, scallR, 0, Math.PI * 2); ctx.fill();
  for (let i = 1; i <= scallN; i++) {
    ctx.fillStyle = "#f8f7f5";
    ctx.beginPath(); ctx.arc(cx + i * scallS, y, scallR - 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = "#e5e7e6";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx + scallR, y); ctx.lineTo(cx + cw - scallR, y); ctx.stroke();
  ctx.setLineDash([]);
  y += 22;

  ctx.fillStyle = "#a8a29e"; ctx.font = "9px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("ID Transaksi", W / 2, y); y += 14;
  ctx.fillStyle = "#57534e"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
  ctx.fillText(notaId, W / 2, y); y += 22;

  const secX = cx + 16, secW = cw - 32;

  function drawBox(title, rows) {
    const boxH = 26 + rows.length * 26 + 12;
    ctx.fillStyle = "#fafaf9";
    ctx.beginPath(); ctx.roundRect(secX, y, secW, boxH, 10); ctx.fill();
    ctx.strokeStyle = "#f0efed"; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = "#065f46"; ctx.font = "bold 8px sans-serif"; ctx.textAlign = "left";
    ctx.fillText(title, secX + 12, y + 16); y += 28;
    for (const [lbl, val] of rows) {
      ctx.fillStyle = "#a8a29e"; ctx.font = "9px sans-serif"; ctx.textAlign = "left";
      ctx.fillText(lbl, secX + 12, y);
      ctx.fillStyle = "#1c1917"; ctx.font = "bold 9px sans-serif"; ctx.textAlign = "right";
      ctx.fillText(val, secX + secW - 12, y); y += 26;
    }
    y += 10;
  }

  drawBox("DATA TRANSAKSI", [
    ["Nama Siswa", siswa.nama],
    ["NISN", siswa.nisn],
    ["Sekolah", sekolah?.nama || "-"],
    ["Tgl Pembayaran", tanggalFull],
    ["Jenis Pembayaran", "Cash"],
  ]);

  const detH = 26 + history.items.length * 26 + 14 + 28 + 12;
  ctx.fillStyle = "#fafaf9";
  ctx.beginPath(); ctx.roundRect(secX, y, secW, detH, 10); ctx.fill();
  ctx.strokeStyle = "#f0efed"; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = "#065f46"; ctx.font = "bold 8px sans-serif"; ctx.textAlign = "left";
  ctx.fillText("DETAIL PEMBAYARAN", secX + 12, y + 16); y += 28;
  for (const it of history.items) {
    ctx.fillStyle = "#78716c"; ctx.font = "9px sans-serif"; ctx.textAlign = "left";
    ctx.fillText("• " + formatBulanItem(it.bulan), secX + 12, y);
    ctx.fillStyle = "#1c1917"; ctx.font = "bold 9px sans-serif"; ctx.textAlign = "right";
    ctx.fillText(formatRupiah(it.nominal), secX + secW - 12, y); y += 26;
  }
  y += 6;
  ctx.setLineDash([4, 4]); ctx.strokeStyle = "#d6d3d1"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(secX + 12, y); ctx.lineTo(secX + secW - 12, y); ctx.stroke();
  ctx.setLineDash([]); y += 14;
  ctx.fillStyle = "#064e3b"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "left";
  ctx.fillText("Total Pembayaran", secX + 12, y);
  ctx.font = "bold 12px serif"; ctx.textAlign = "right";
  ctx.fillText(formatRupiah(history.total), secX + secW - 12, y); y += 20;

  y += 18;
  ctx.fillStyle = "#a8a29e"; ctx.font = "8px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("Struk ini adalah bukti pembayaran yang sah.", W / 2, y); y += 13;
  ctx.fillText("Simpan sebagai bukti transaksi Anda.", W / 2, y); y += 24;

  const finalH = y + 20;
  const fc = document.createElement("canvas");
  fc.width = W * scale; fc.height = finalH * scale;
  fc.getContext("2d").drawImage(canvas, 0, 0);
  return fc.toDataURL("image/png");
}

// ── Nota Card ────────────────────────────────────────────────────────────────
function NotaCard({ notaId, siswa, sekolah, history, tanggalFull, onDownload, onBack, downloading, downloaded }) {
  return (
    <div className="max-w-sm mx-auto w-full">
      <div className="bg-white rounded-3xl overflow-hidden shadow-2xl shadow-emerald-950/20">
        {/* Header */}
        <div className="bg-emerald-900 pt-7 pb-10 px-6 text-center relative overflow-hidden">
          <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/5" />
          <div className="absolute -bottom-4 -left-6 w-24 h-24 rounded-full bg-white/5" />

          <div className="absolute top-4 left-5 flex items-center gap-1.5 opacity-50">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2">
              <path d="M12 3L2 9l10 6 10-6-10-6z" />
              <path d="M2 17l10 6 10-6" />
            </svg>
            <span className="text-white text-xs font-semibold tracking-wide">LPIH Malinau</span>
          </div>

          <div className="w-16 h-16 rounded-full bg-white/15 flex items-center justify-center mx-auto mb-4 ring-4 ring-white/10">
            <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center shadow-md">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#064e3b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
          </div>

          <p className="text-emerald-200 text-xs font-bold uppercase tracking-widest mb-1.5">Transaksi Sukses</p>
          <p className="text-white font-serif text-4xl font-bold">{formatRupiah(history.total)}</p>
          <p className="text-emerald-400 text-xs mt-1.5">{tanggalFull}</p>
        </div>

        {/* Scallop divider atas */}
        <div className="relative bg-emerald-900 h-0">
          <div className="absolute inset-x-0 top-0 flex justify-between px-3 -translate-y-1/2 pointer-events-none">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="w-5 h-5 rounded-full bg-stone-100" />
            ))}
          </div>
          <div className="absolute inset-x-7 top-0 border-t-2 border-dashed border-stone-200/60" />
        </div>

        {/* Body nota */}
        <div className="bg-stone-100 pt-8 pb-2 px-5 space-y-3">
          <div className="text-center py-1">
            <p className="text-xs text-stone-400 mb-0.5">ID Transaksi</p>
            <p className="font-mono text-xs font-bold text-stone-600 tracking-wider break-all">{notaId}</p>
          </div>

          <div className="bg-white rounded-2xl px-5 py-4 shadow-sm">
            <p className="text-xs font-bold text-emerald-800 uppercase tracking-widest mb-3">Data Transaksi</p>
            <div className="space-y-2.5">
              {[
                ["Nama Siswa", siswa.nama],
                ["NISN", siswa.nisn],
                ["Sekolah", sekolah?.nama || "-"],
                ["Tgl Pembayaran", tanggalFull],
                ["Jenis Pembayaran", "Cash"],
              ].map(([label, val]) => (
                <div key={label} className="flex items-start justify-between gap-4">
                  <span className="text-xs text-stone-400 flex-shrink-0">{label}</span>
                  <span className="text-xs font-semibold text-stone-800 text-right leading-relaxed">{val}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl px-5 py-4 shadow-sm">
            <p className="text-xs font-bold text-emerald-800 uppercase tracking-widest mb-3">Detail Pembayaran</p>
            <div className="space-y-2.5">
              {history.items.map((item, i) => (
                <div key={i} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                    <span className="text-xs text-stone-600">{formatBulanItem(item.bulan)}</span>
                  </div>
                  <span className="text-xs font-bold text-stone-800 font-mono">{formatRupiah(item.nominal)}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t-2 border-dashed border-stone-100 flex items-center justify-between">
              <span className="text-sm font-bold text-stone-900">Total Pembayaran</span>
              <span className="font-serif text-base font-bold text-emerald-800">{formatRupiah(history.total)}</span>
            </div>
          </div>

          <div className="text-center py-2">
            <p className="text-xs text-stone-400 leading-relaxed">
              Struk ini adalah bukti pembayaran yang sah.<br />
              Simpan sebagai bukti transaksi Anda.
            </p>
          </div>
        </div>

        {/* Scallop divider bawah */}
        <div className="relative bg-stone-100 h-0">
          <div className="absolute inset-x-0 top-0 flex justify-between px-3 -translate-y-1/2 pointer-events-none">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="w-5 h-5 rounded-full bg-white" />
            ))}
          </div>
          <div className="absolute inset-x-7 top-0 border-t-2 border-dashed border-stone-200/60" />
        </div>

        {/* Actions */}
        <div className="bg-white px-5 pt-8 pb-6 space-y-3">
          <button
            onClick={onDownload}
            disabled={downloading}
            className={`w-full py-3.5 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2.5 transition-all duration-200 ${
              downloaded
                ? "bg-emerald-100 text-emerald-800 border-2 border-emerald-200"
                : "bg-emerald-900 hover:bg-emerald-800 text-white shadow-lg shadow-emerald-900/20 hover:-translate-y-0.5"
            } disabled:opacity-60`}
          >
            {downloading ? (
              <>
                <svg className="animate-spin" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" strokeLinecap="round" />
                </svg>
                Menyiapkan gambar…
              </>
            ) : downloaded ? (
              <>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Berhasil diunduh!
              </>
            ) : (
              <>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                Unduh Nota (PNG)
              </>
            )}
          </button>

          <button
            onClick={onBack}
            className="w-full py-3 rounded-2xl border border-stone-200 hover:border-emerald-300 text-stone-500 hover:text-emerald-700 text-sm font-medium flex items-center justify-center gap-2 transition-all"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Kembali ke Riwayat
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Export ───────────────────────────────────────────────────────────────
export default function PortalNotaPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const auth = useAuth();
  const db = useDB();

  const [nota, setNota] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    // Guard: cek session
    if (!auth.isAuthenticated()) {
      navigate("/portal-siswa", { replace: true });
      return;
    }

    const sessionSiswaId = auth.getSessionSiswaId();

    // Decode token dari URL: btoa(`${siswa_id}|${history_id}|${timestamp}`)
    try {
      const decoded = atob(token);
      const [tokenSiswaId, historyId] = decoded.split("|");

      // Verifikasi: token harus milik siswa yang sedang login
      if (tokenSiswaId !== sessionSiswaId) {
        setError("Token tidak valid atau bukan milik akun ini.");
        setLoading(false);
        return;
      }

      // Ambil data dari DB
      const history = db.getById("history_spp", historyId);
      if (!history) {
        setError("Nota tidak ditemukan.");
        setLoading(false);
        return;
      }

      const siswa = db.getById("siswa", history.siswa_id);
      if (!siswa) {
        setError("Data siswa tidak ditemukan.");
        setLoading(false);
        return;
      }

      const sekolah = db.findOne("sekolah", { id: siswa.sekolah_id });

      setNota({
        siswa,
        sekolah,
        history,
        notaId: generateNotaId(siswa.nisn, history.tanggal),
        tanggalFull: formatTanggalFull(history.tanggal),
      });
    } catch {
      setError("Token tidak dapat dibaca. Silakan kembali dan coba lagi.");
    }

    setLoading(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  function handleDownload() {
    if (!nota) return;
    setDownloading(true);
    try {
      const dataUrl = renderToCanvas(nota);
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `Nota-SPP-${nota.siswa.nisn}-${nota.notaId}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setDownloading(false);
    }
  }

  function handleBack() {
    navigate("/portal-siswa/home");
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-emerald-900 mx-auto mb-4 flex items-center justify-center">
            <svg className="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M21 12a9 9 0 1 1-6.219-8.56" strokeLinecap="round"/>
            </svg>
          </div>
          <p className="text-stone-500 text-sm font-medium">Memuat nota…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-stone-100 flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <div className="w-14 h-14 rounded-2xl bg-rose-100 mx-auto mb-4 flex items-center justify-center">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#e11d48" strokeWidth="2">
              <path d="M12 8v4m0 4h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z"/>
            </svg>
          </div>
          <p className="text-stone-700 font-semibold mb-2">Nota Tidak Dapat Dimuat</p>
          <p className="text-sm text-stone-400 mb-6">{error}</p>
          <button onClick={handleBack}
            className="px-6 py-2.5 rounded-xl bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors">
            Kembali ke Portal
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col font-sans antialiased">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Lora:wght@500;600;700&family=DM+Sans:wght@300;400;500;600&display=swap');
        .font-serif { font-family:'Lora',serif; }
        .font-sans  { font-family:'DM Sans',sans-serif; }
      `}</style>

      <div className="flex-1 flex items-start justify-center px-4 py-10">
        {nota ? (
          <NotaCard
            {...nota}
            onDownload={handleDownload}
            onBack={handleBack}
            downloading={downloading}
            downloaded={downloaded}
          />
        ) : (
          <div className="text-center py-20">
            <p className="text-stone-400 text-sm">Nota tidak ditemukan.</p>
          </div>
        )}
      </div>
    </div>
  );
}
