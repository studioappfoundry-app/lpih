/**
 * DevKartuPage.jsx — Preview & playground kartu siswa
 *
 * Route: /dev-kartu (tanpa auth guard)
 * Source of truth: cardGenerator.js
 *
 * Fitur:
 * - Edit parameter kartu: nama, nisn, kelas, code, jenjang, nama sekolah
 * - Preview live kartu via renderKartuToDataUrl()
 * - Download kartu PNG
 * - Pilih tema warna (TK / SD / SMP / SMA)
 */

import { useState, useEffect, useCallback, useRef } from "react";
import {
  renderKartuToDataUrl,
  downloadKartu,
  JENJANG_THEME,
} from "../../utils/cardGenerator";

// ── Default data dummy ────────────────────────────────────────────────────────

const DEFAULT_SISWA = {
  id: "dev-001",
  nama: "Ananda Putri Lestari",
  nisn: "1234567890",
  kelas: "VII-A",
  code: "A1B2",
  qr_token: "dev-qr-token-001",
};

const DEFAULT_SEKOLAH = {
  id: "dev-sekolah-1",
  nama: "SMP Islam LPIH Malinau",
  jenjang: "SMP",
};

const JENJANG_OPTIONS = ["TK", "SD", "SMP", "SMA"];

// ── Ikon kecil ────────────────────────────────────────────────────────────────

const IcRefresh = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" />
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
  </svg>
);

const IcDownload = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

// ── Form Field ────────────────────────────────────────────────────────────────

function Field({ label, value, onChange, placeholder, hint }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{
        display: "block", fontSize: 11, fontWeight: 600,
        textTransform: "uppercase", letterSpacing: "0.06em",
        color: "#64748b", marginBottom: 6,
      }}>
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: "100%", boxSizing: "border-box",
          padding: "8px 12px", borderRadius: 8,
          border: "1.5px solid #e2e8f0", fontSize: 13,
          color: "#1e293b", outline: "none", background: "#fff",
          transition: "border-color .15s",
        }}
        onFocus={(e) => (e.target.style.borderColor = "#059669")}
        onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
      />
      {hint && <p style={{ margin: "4px 0 0", fontSize: 11, color: "#94a3b8" }}>{hint}</p>}
    </div>
  );
}

// ── JenjangPicker ─────────────────────────────────────────────────────────────

function JenjangPicker({ value, onChange }) {
  const colors = {
    TK: { bg: "#ecfdf5", border: "#059669", text: "#065f46" },
    SD: { bg: "#f0f9ff", border: "#0284c7", text: "#0c4a6e" },
    SMP: { bg: "#fffbeb", border: "#d97706", text: "#78350f" },
    SMA: { bg: "#f5f3ff", border: "#7c3aed", text: "#4c1d95" },
  };

  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{
        display: "block", fontSize: 11, fontWeight: 600,
        textTransform: "uppercase", letterSpacing: "0.06em",
        color: "#64748b", marginBottom: 8,
      }}>
        Jenjang / Tema Warna
      </label>
      <div style={{ display: "flex", gap: 8 }}>
        {JENJANG_OPTIONS.map((j) => {
          const c = colors[j];
          const active = value === j;
          return (
            <button
              key={j}
              onClick={() => onChange(j)}
              style={{
                flex: 1, padding: "8px 0", borderRadius: 8, fontSize: 13,
                fontWeight: 700, cursor: "pointer", transition: "all .15s",
                background: active ? c.bg : "#f8fafc",
                border: `2px solid ${active ? c.border : "#e2e8f0"}`,
                color: active ? c.text : "#94a3b8",
              }}
            >
              {j}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function DevKartuPage() {
  const [siswa, setSiswa] = useState({ ...DEFAULT_SISWA });
  const [sekolah, setSekolah] = useState({ ...DEFAULT_SEKOLAH });
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [downloadLoading, setDownloadLoading] = useState(false);

  const debounceRef = useRef(null);

  const setSiswaField = (key, val) =>
    setSiswa((prev) => ({ ...prev, [key]: val }));

  const setSekolahField = (key, val) =>
    setSekolah((prev) => ({ ...prev, [key]: val }));

  const handleJenjang = (j) => {
    const namaMap = {
      TK: "TK Islam LPIH Malinau",
      SD: "SD Islam LPIH Malinau",
      SMP: "SMP Islam LPIH Malinau",
      SMA: "SMA Islam LPIH Malinau",
    };
    setSekolah((prev) => ({ ...prev, jenjang: j, nama: namaMap[j] }));
  };

  const generate = useCallback(async (s, sch) => {
    setLoading(true);
    setError("");
    try {
      const url = await renderKartuToDataUrl({ siswa: s, sekolah: sch });
      setPreviewUrl(url);
    } catch (e) {
      setError("Gagal render kartu: " + e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-refresh dengan debounce 500ms saat parameter berubah
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => generate(siswa, sekolah), 500);
    return () => clearTimeout(debounceRef.current);
  }, [siswa, sekolah, generate]);

  const handleDownload = async () => {
    setDownloadLoading(true);
    try {
      await downloadKartu({ siswa, sekolah });
    } catch (e) {
      setError("Gagal download: " + e.message);
    } finally {
      setDownloadLoading(false);
    }
  };

  const handleReset = () => {
    setSiswa({ ...DEFAULT_SISWA });
    setSekolah({ ...DEFAULT_SEKOLAH });
  };

  // Tema aktif untuk aksen UI
  const theme = JENJANG_THEME[sekolah.jenjang] || JENJANG_THEME.SD;

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>

      {/* ── Header ─────────────────────────────────────────────── */}
      <div style={{
        background: "#fff", borderBottom: "1px solid #e2e8f0",
        padding: "16px 24px", display: "flex", alignItems: "center", gap: 12,
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: theme.accentLight, display: "flex",
          alignItems: "center", justifyContent: "center",
        }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={theme.accent} strokeWidth="2.5">
            <rect x="2" y="5" width="20" height="14" rx="3" />
            <line x1="7" y1="10" x2="7" y2="14" />
            <line x1="12" y1="9" x2="12" y2="15" />
          </svg>
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#1e293b" }}>
            Dev — Kartu Siswa
          </h1>
          <p style={{ margin: 0, fontSize: 12, color: "#94a3b8" }}>
            Preview &amp; playground • <code style={{ background: "#f1f5f9", padding: "1px 5px", borderRadius: 4, fontSize: 11 }}>/dev-kartu</code>
          </p>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
          <button
            onClick={handleReset}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "7px 14px", borderRadius: 8, fontSize: 12,
              fontWeight: 600, cursor: "pointer",
              background: "#f1f5f9", border: "1px solid #e2e8f0", color: "#64748b",
            }}
          >
            <IcRefresh /> Reset
          </button>
          <button
            onClick={handleDownload}
            disabled={!previewUrl || downloadLoading}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "7px 14px", borderRadius: 8, fontSize: 12,
              fontWeight: 600, cursor: previewUrl ? "pointer" : "not-allowed",
              background: previewUrl ? theme.accent : "#e2e8f0",
              border: "none", color: previewUrl ? "#fff" : "#94a3b8",
              opacity: downloadLoading ? 0.7 : 1,
            }}
          >
            <IcDownload /> {downloadLoading ? "Menyimpan..." : "Download PNG"}
          </button>
        </div>
      </div>

      {/* ── Body ───────────────────────────────────────────────── */}
      <div style={{
        maxWidth: 1100, margin: "0 auto", padding: "32px 24px",
        display: "grid", gridTemplateColumns: "340px 1fr", gap: 24,
      }}>

        {/* ── Panel kiri: Form parameter ─── */}
        <div style={{
          background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0",
          padding: 24, height: "fit-content",
        }}>
          <p style={{ margin: "0 0 20px", fontSize: 13, fontWeight: 700, color: "#334155" }}>
            Parameter Kartu
          </p>

          <JenjangPicker value={sekolah.jenjang} onChange={handleJenjang} />

          <Field
            label="Nama Sekolah"
            value={sekolah.nama}
            onChange={(v) => setSekolahField("nama", v)}
            placeholder="ex: SMP Islam LPIH Malinau"
          />

          <div style={{ borderTop: "1px solid #f1f5f9", margin: "20px 0" }} />

          <Field
            label="Nama Siswa"
            value={siswa.nama}
            onChange={(v) => setSiswaField("nama", v)}
            placeholder="Nama lengkap siswa"
          />
          <Field
            label="NISN"
            value={siswa.nisn}
            onChange={(v) => setSiswaField("nisn", v)}
            placeholder="10 digit NISN"
          />
          <Field
            label="Kelas"
            value={siswa.kelas}
            onChange={(v) => setSiswaField("kelas", v)}
            placeholder="ex: VII-A"
          />
          <Field
            label="Kode Masuk (4 karakter)"
            value={siswa.code}
            onChange={(v) => setSiswaField("code", v)}
            placeholder="ex: A1B2"
            hint="Kode yang tampil di kartu untuk login manual portal siswa."
          />
          <Field
            label="QR Token"
            value={siswa.qr_token}
            onChange={(v) => setSiswaField("qr_token", v)}
            placeholder="token untuk QR code"
            hint="Di-encode menjadi URL QR. Ubah untuk menguji QR yang berbeda."
          />

          {/* Info */}
          <div style={{
            marginTop: 20, padding: "12px 14px", borderRadius: 10,
            background: theme.accentLight, border: `1px solid ${theme.accent}22`,
          }}>
            <p style={{ margin: 0, fontSize: 11, color: theme.text, lineHeight: 1.6 }}>
              Preview otomatis diperbarui 0.5 detik setelah perubahan.
              Gunakan halaman ini sebagai <strong>source of truth</strong> sebelum cetak kartu massal.
            </p>
          </div>
        </div>

        {/* ── Panel kanan: Preview ─── */}
        <div>
          {/* Kartu preview */}
          <div style={{
            background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0",
            padding: 32, marginBottom: 16,
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#334155" }}>
                Preview Kartu (1:1 pixel)
              </p>
              {loading && (
                <span style={{ fontSize: 12, color: "#94a3b8", display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{
                    display: "inline-block", width: 12, height: 12,
                    border: "2px solid #e2e8f0", borderTopColor: theme.accent,
                    borderRadius: "50%", animation: "spin 0.7s linear infinite",
                  }} />
                  Rendering...
                </span>
              )}
            </div>

            {error && (
              <div style={{
                padding: "12px 16px", borderRadius: 10,
                background: "#fef2f2", border: "1px solid #fecaca",
                color: "#b91c1c", fontSize: 12, marginBottom: 16,
              }}>
                ⚠️ {error}
              </div>
            )}

            <div style={{
              display: "flex", justifyContent: "center", alignItems: "center",
              minHeight: 220,
            }}>
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Preview kartu siswa"
                  style={{
                    maxWidth: "100%", borderRadius: 12,
                    boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
                    opacity: loading ? 0.5 : 1,
                    transition: "opacity .2s",
                  }}
                />
              ) : (
                <div style={{
                  width: 320, height: 200, borderRadius: 12,
                  background: "#f1f5f9", display: "flex",
                  alignItems: "center", justifyContent: "center",
                  color: "#94a3b8", fontSize: 13,
                }}>
                  {loading ? "Memuat..." : "Belum ada preview"}
                </div>
              )}
            </div>
          </div>

          {/* Info teknis */}
          <div style={{
            background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0",
            padding: 24,
          }}>
            <p style={{ margin: "0 0 16px", fontSize: 13, fontWeight: 700, color: "#334155" }}>
              Info Teknis
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              {[
                ["Ukuran Canvas", "640 × 400 px"],
                ["Output File", "PNG @2x (retina)"],
                ["Tema Aktif", sekolah.jenjang],
                ["Warna BG", JENJANG_THEME[sekolah.jenjang]?.bg || "-"],
                ["Warna Aksen", JENJANG_THEME[sekolah.jenjang]?.accent || "-"],
                ["QR URL", `/portal-siswa?token=...`],
              ].map(([label, val]) => (
                <div key={label} style={{
                  padding: "10px 12px", borderRadius: 8, background: "#f8fafc",
                  border: "1px solid #f1f5f9",
                }}>
                  <p style={{ margin: 0, fontSize: 10, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    {label}
                  </p>
                  <p style={{ margin: "4px 0 0", fontSize: 12, fontWeight: 600, color: "#334155", wordBreak: "break-all" }}>
                    {val}
                  </p>
                </div>
              ))}
            </div>

            {/* Tema color swatches */}
            <div style={{ marginTop: 16, borderTop: "1px solid #f1f5f9", paddingTop: 16 }}>
              <p style={{ margin: "0 0 10px", fontSize: 11, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Semua Tema
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {Object.entries(JENJANG_THEME).map(([jenjang, t]) => (
                  <div key={jenjang} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ width: 16, height: 16, borderRadius: 4, background: t.accent }} />
                    <div style={{ width: 16, height: 16, borderRadius: 4, background: t.bg, border: "1px solid #e2e8f0" }} />
                    <span style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}>{jenjang}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── CSS keyframes ─────────────────────────────────────── */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
