import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import Navbar from "../../components/shared/Navbar";
import Footer from "../../components/shared/Footer";

// ── Icons ─────────────────────────────────────────────────────────────────────
const IconUser = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const IconKey = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
  </svg>
);

const IconQr = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="7" height="7" />
    <rect x="14" y="3" width="7" height="7" />
    <rect x="14" y="14" width="7" height="7" />
    <rect x="3" y="14" width="3" height="3" />
    <rect x="8" y="14" width="3" height="3" />
    <rect x="3" y="19" width="3" height="3" />
    <rect x="8" y="19" width="3" height="3" />
  </svg>
);

const IconShield = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

const IconArrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

const IconEye = ({ show }) =>
  show ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );

// ── QR Scanner Modal ──────────────────────────────────────────────────────────
/**
 * QrScanModal — Meminta izin kamera, lalu tampilkan video stream.
 * State: idle → requesting → granted (stream aktif) | denied | unsupported
 */
function QrScanModal({ onClose }) {
  const [camState, setCamState] = useState("idle");
  // idle | requesting | granted | denied | unsupported
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Minta izin kamera saat modal dibuka
  useEffect(() => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCamState("unsupported");
      return;
    }

    setCamState("requesting");

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" } })
      .then((stream) => {
        streamRef.current = stream;
        setCamState("granted");
        // Pasang stream ke elemen video
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      })
      .catch((err) => {
        if (
          err.name === "NotAllowedError" ||
          err.name === "PermissionDeniedError"
        ) {
          setCamState("denied");
        } else {
          setCamState("unsupported");
        }
      });

    // Cleanup: matikan kamera saat modal tutup
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  // Pasang stream ke video setelah elemen siap (saat camState berubah ke granted)
  useEffect(() => {
    if (camState === "granted" && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [camState]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)" }}
    >
      <div className="bg-white rounded-2xl w-full max-w-sm p-8 shadow-2xl text-center">
        {/* Tombol tutup */}
        <div className="flex justify-end mb-4">
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center transition-colors text-stone-500"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* ── Viewport kamera / placeholder ── */}
        <div className="mx-auto mb-6 relative w-44 h-44 overflow-hidden rounded-2xl bg-stone-900">

          {/* Jika kamera aktif: tampilkan video */}
          {camState === "granted" && (
            <video
              ref={videoRef}
              className="absolute inset-0 w-full h-full object-cover"
              muted
              playsInline
            />
          )}

          {/* Overlay sudut-sudut scanner */}
          {(camState === "granted" || camState === "requesting") && (
            <>
              {[
                ["top-0 left-0", "rounded-tl-lg"],
                ["top-0 right-0", "rounded-tr-lg"],
                ["bottom-0 left-0", "rounded-bl-lg"],
                ["bottom-0 right-0", "rounded-br-lg"],
              ].map(([pos, rnd]) => (
                <div
                  key={pos}
                  className={`absolute ${pos} w-7 h-7 ${rnd}`}
                  style={{ borderWidth: "3px", borderStyle: "solid", borderColor: "#6ee7b7", zIndex: 2 }}
                />
              ))}
              <div
                className="absolute inset-x-4 h-0.5 bg-emerald-400 rounded-full animate-bounce"
                style={{ top: "50%", boxShadow: "0 0 8px rgba(52,211,153,0.9)", zIndex: 2 }}
              />
            </>
          )}

          {/* State: requesting — spinner tunggu izin */}
          {camState === "requesting" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-800 bg-opacity-70 z-10">
              <div
                className="w-8 h-8 border-2 border-stone-400 border-t-emerald-400 rounded-full"
                style={{ animation: "spin .7s linear infinite" }}
              />
              <p className="mt-2 text-xs text-stone-300">Meminta izin kamera…</p>
            </div>
          )}

          {/* State: idle — placeholder default */}
          {camState === "idle" && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="absolute inset-6 grid grid-cols-5 gap-1 opacity-20">
                {Array.from({ length: 25 }).map((_, i) => (
                  <div key={i} className={`rounded-sm ${i % 3 === 0 || i % 7 === 0 ? "bg-stone-300" : "bg-transparent"}`} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Teks status ── */}
        {(camState === "idle" || camState === "requesting" || camState === "granted") && (
          <>
            <p className="font-serif text-lg font-bold text-stone-900 mb-2">Scan Kartu Siswa</p>
            <p className="text-sm text-stone-500 leading-relaxed">
              {camState === "granted"
                ? "Arahkan kamera ke QR Code di kartu siswa Anda."
                : "Menunggu izin akses kamera…"}
            </p>
            <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-100">
              <p className="text-xs text-amber-700 font-medium leading-relaxed">
                💡 Login akan otomatis setelah QR terdeteksi. Gunakan login manual sebagai alternatif.
              </p>
            </div>
          </>
        )}

        {/* ── State: denied ── */}
        {camState === "denied" && (
          <>
            <div className="mx-auto mb-4 w-14 h-14 rounded-full bg-red-50 flex items-center justify-center">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
              </svg>
            </div>
            <p className="font-serif text-base font-bold text-stone-900 mb-2">Akses Kamera Ditolak</p>
            <p className="text-sm text-stone-500 leading-relaxed mb-4">
              Izin kamera diperlukan untuk scan QR. Aktifkan akses kamera di pengaturan browser Anda, lalu coba lagi.
            </p>
            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-stone-800 text-white text-sm font-semibold hover:bg-stone-700 transition-colors"
            >
              Tutup &amp; Gunakan Login Manual
            </button>
          </>
        )}

        {/* ── State: unsupported ── */}
        {camState === "unsupported" && (
          <>
            <div className="mx-auto mb-4 w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <p className="font-serif text-base font-bold text-stone-900 mb-2">Kamera Tidak Tersedia</p>
            <p className="text-sm text-stone-500 leading-relaxed mb-4">
              Browser atau perangkat ini tidak mendukung akses kamera. Gunakan login manual dengan NISN dan kode masuk.
            </p>
            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-stone-800 text-white text-sm font-semibold hover:bg-stone-700 transition-colors"
            >
              Tutup &amp; Gunakan Login Manual
            </button>
          </>
        )}
      </div>

      {/* Keyframe untuk spinner */}
      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function PortalLoginPage() {
  const navigate = useNavigate();
  const auth = useAuth();

  const [nisn, setNisn] = useState("");
  const [code, setCode] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showQr, setShowQr] = useState(false);
  const [tokenLoading, setTokenLoading] = useState(false);

  useEffect(() => {
    // Cek existing session — redirect ke home jika masih aktif
    if (auth.isAuthenticated()) {
      navigate("/portal-siswa/home", { replace: true });
      return;
    }

    // Cek QR token di URL
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    if (token) handleQrToken(token);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleQrToken(encodedToken) {
    setTokenLoading(true);
    setError("");
    const result = auth.loginWithQR(encodedToken);
    if (!result.success) {
      setError(result.error || "QR Code tidak valid.");
      setTokenLoading(false);
      return;
    }
    // Bersihkan token dari URL lalu redirect
    window.history.replaceState({}, document.title, "/portal-siswa");
    setTimeout(() => {
      navigate("/portal-siswa/home", { replace: true });
    }, 300);
  }

  function handleLogin(e) {
    e.preventDefault();
    setError("");
    if (!nisn.trim() || !code.trim()) {
      setError("NISN dan Kode harus diisi.");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const result = auth.loginManual(nisn.trim(), code.trim());
      if (!result.success) {
        setError(result.error || "Login gagal. Periksa kembali data Anda.");
        setLoading(false);
        return;
      }
      navigate("/portal-siswa/home", { replace: true });
    }, 700);
  }

  // Loading state saat proses QR token
  if (tokenLoading) {
    return (
      <div className="min-h-screen bg-stone-50 flex flex-col">
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Lora:wght@400;600;700&family=DM+Sans:wght@300;400;500;600&display=swap'); .font-serif{font-family:'Lora',serif;} .font-sans{font-family:'DM Sans',sans-serif;}`}</style>
        <Navbar activePage="portal" />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-14 h-14 rounded-2xl bg-emerald-900 mx-auto mb-5 flex items-center justify-center animate-pulse shadow-lg shadow-emerald-900/20">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="14" y="14" width="7" height="7" />
                <rect x="3" y="14" width="3" height="3" />
              </svg>
            </div>
            <p className="font-serif text-lg font-semibold text-stone-900 mb-1">Memverifikasi QR Code…</p>
            <p className="text-sm text-stone-400">Mohon tunggu sebentar</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col font-sans antialiased">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Lora:wght@400;600;700&family=DM+Sans:wght@300;400;500;600&display=swap'); .font-serif{font-family:'Lora',serif;} .font-sans{font-family:'DM Sans',sans-serif;}`}</style>

      <Navbar activePage="portal" />

      {showQr && <QrScanModal onClose={() => setShowQr(false)} />}

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">
          {/* Page header */}
          <div className="mb-10">
            <span className="inline-block text-xs font-semibold tracking-widest uppercase text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full mb-4">
              Portal Siswa
            </span>
            <h1 className="font-serif text-3xl font-bold text-stone-900 leading-snug mb-2">
              Masuk ke Akun Anda
            </h1>
            <p className="text-stone-500 text-sm leading-relaxed">
              Lihat tagihan SPP dan riwayat pembayaran Anda dengan mudah dan aman.
            </p>
          </div>

          {/* Login card */}
          <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-emerald-700 to-emerald-900" />

            <div className="p-8">
              {/* Error */}
              {error && (
                <div className="mb-6 p-3.5 rounded-xl bg-red-50 border border-red-100 flex gap-2.5 items-start">
                  <div className="w-4 h-4 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="3">
                      <path d="M12 8v4m0 4h.01" />
                    </svg>
                  </div>
                  <p className="text-sm text-red-700 leading-relaxed">{error}</p>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-5">
                {/* NISN */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-stone-800">
                    NISN <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400">
                      <IconUser />
                    </div>
                    <input
                      type="number"
                      value={nisn}
                      onChange={e => setNisn(e.target.value)}
                      placeholder="Nomor Induk Siswa Nasional"
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-stone-200 rounded-xl text-stone-900 placeholder:text-stone-300 transition-all outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 hover:border-stone-300"
                    />
                  </div>
                </div>

                {/* Kode */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-stone-800">
                    Kode Akses <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400">
                      <IconKey />
                    </div>
                    <input
                      type={showCode ? "text" : "password"}
                      value={code}
                      onChange={e => setCode(e.target.value.toUpperCase())}
                      placeholder="Kode 4 karakter (contoh: 8F3A)"
                      maxLength={4}
                      className="w-full pl-10 pr-10 py-2.5 text-sm bg-white border border-stone-200 rounded-xl text-stone-900 placeholder:text-stone-300 transition-all outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 hover:border-stone-300 tracking-widest font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCode(v => !v)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors"
                    >
                      <IconEye show={showCode} />
                    </button>
                  </div>
                  <p className="text-xs text-stone-400">Kode tertera di kartu siswa Anda</p>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-200 shadow-sm hover:shadow-md hover:shadow-emerald-900/20 hover:-translate-y-0.5 active:translate-y-0"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M21 12a9 9 0 1 1-6.219-8.56" strokeLinecap="round" />
                      </svg>
                      Memverifikasi…
                    </>
                  ) : (
                    <>
                      Masuk ke Portal
                      <IconArrow />
                    </>
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="flex items-center gap-4 my-6">
                <div className="flex-1 h-px bg-stone-100" />
                <span className="text-xs text-stone-400 font-medium">atau</span>
                <div className="flex-1 h-px bg-stone-100" />
              </div>

              {/* QR CTA */}
              <button
                onClick={() => setShowQr(true)}
                className="w-full py-3 rounded-xl border-2 border-dashed border-stone-200 hover:border-emerald-300 hover:bg-emerald-50/40 text-stone-500 hover:text-emerald-800 font-medium text-sm flex items-center justify-center gap-2.5 transition-all duration-200 group"
              >
                <span className="text-stone-400 group-hover:text-emerald-700 transition-colors">
                  <IconQr />
                </span>
                Punya QR Code? Scan di sini
              </button>

              {/* Security note */}
              <div className="mt-5 flex items-center justify-center gap-1.5 text-xs text-stone-400">
                <IconShield />
                <span>Sesi aman · Data terenkripsi · Auto logout 10 menit</span>
              </div>
            </div>
          </div>

          {/* Demo hint */}
          <div className="mt-5 p-4 rounded-2xl bg-emerald-950/5 border border-emerald-900/10">
            <p className="text-xs font-semibold text-emerald-800 mb-3 flex items-center gap-1.5">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v4m0 4h.01" />
              </svg>
              Demo — Akun Percobaan
            </p>
            <div className="space-y-1">
              {[
                ["Ahmad Fauzan (SD)", "4567890123", "RN5T", "SD Integral"],
                ["Dewi Ayu (SD)", "5678901234", "JC9W", "SD Integral"],
                ["M. Ilham (SMP)", "7890123456", "PL3K", "SMP IT"],
              ].map(([nama, n, c, sch]) => (
                <button
                  key={n}
                  onClick={() => { setNisn(n); setCode(c); setError(""); }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/70 transition-colors"
                >
                  <span className="text-xs text-emerald-900 font-medium">{nama}</span>
                  <span className="text-xs text-stone-400 ml-2">· {n} · {c} · {sch}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
