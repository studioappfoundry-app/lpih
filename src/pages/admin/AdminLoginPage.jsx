import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useAdminAuth from "../../hooks/useAdminAuth";

// ─── font loader ──────────────────────────────────────────────────────────────
function useFonts() {
  useEffect(() => {
    if (document.getElementById("lpih-fonts")) return;
    const l = document.createElement("link");
    l.id = "lpih-fonts";
    l.rel = "stylesheet";
    l.href =
      "https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;0,600;0,700;1,600&family=DM+Sans:wght@300;400;500;600&display=swap";
    document.head.appendChild(l);
  }, []);
}

// ─── css ──────────────────────────────────────────────────────────────────────
const CSS = `
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(18px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  .al-root {
    min-height: 100vh;
    display: grid;
    grid-template-columns: 420px 1fr;
    font-family: 'DM Sans', sans-serif;
  }
  @media (max-width: 900px) {
    .al-root { grid-template-columns: 1fr; }
    .al-sidebar { display: none !important; }
  }

  /* ── sidebar ── */
  .al-sidebar {
    background: #0a2018;
    border-right: 1px solid rgba(255,255,255,0.05);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 2.5rem;
    position: relative;
    overflow: hidden;
  }
  .al-sidebar-grid {
    position: absolute; inset: 0;
    background-image:
      linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
    background-size: 36px 36px;
    pointer-events: none;
  }
  .al-sidebar-glow {
    position: absolute;
    bottom: -10%; left: -10%;
    width: 60%; height: 60%;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(16,185,129,0.10) 0%, transparent 70%);
    pointer-events: none;
  }
  .al-sidebar-glow2 {
    position: absolute;
    top: -5%; right: -5%;
    width: 40%; height: 40%;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(245,158,11,0.06) 0%, transparent 70%);
    pointer-events: none;
  }

  /* ── form side ── */
  .al-form-side {
    background: #fafaf8;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2rem 1.5rem;
  }
  .al-card {
    width: 100%;
    max-width: 380px;
    animation: fadeUp 0.5s ease both;
  }

  /* ── inputs ── */
  .al-input {
    width: 100%; box-sizing: border-box;
    padding: 0.75rem 1rem 0.75rem 2.75rem;
    background: #fff;
    border: 1.5px solid #e7e5e4;
    border-radius: 10px;
    font-size: 0.875rem;
    font-family: 'DM Sans', sans-serif;
    color: #1c1917;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .al-input::placeholder { color: #c4b5a8; }
  .al-input:focus {
    border-color: #059669;
    box-shadow: 0 0 0 3px rgba(5,150,105,0.10);
  }
  .al-input.error { border-color: #fca5a5; }
  .al-input-pw { padding-right: 2.75rem; }

  /* ── button ── */
  .al-btn {
    width: 100%;
    padding: 0.85rem;
    background: #064e3b;
    border: none;
    border-radius: 10px;
    color: #fff;
    font-size: 0.875rem;
    font-family: 'DM Sans', sans-serif;
    font-weight: 600;
    cursor: pointer;
    letter-spacing: 0.01em;
    display: flex; align-items: center; justify-content: center; gap: 8px;
    transition: background 0.18s, transform 0.12s;
  }
  .al-btn:hover:not(:disabled) { background: #065f46; }
  .al-btn:active:not(:disabled) { transform: scale(0.985); }
  .al-btn:disabled { opacity: 0.5; cursor: not-allowed; }

  /* ── icon btn (eye) ── */
  .al-eye {
    position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
    background: none; border: none;
    color: #a8a29e; cursor: pointer; padding: 4px;
    display: flex; align-items: center;
    transition: color 0.15s;
  }
  .al-eye:hover { color: #064e3b; }

  /* ── demo btn ── */
  .al-demo {
    flex: 1;
    padding: 0.55rem 0.5rem;
    border-radius: 8px;
    font-size: 0.72rem;
    font-family: 'DM Sans', sans-serif;
    font-weight: 600;
    cursor: pointer;
    letter-spacing: 0.03em;
    transition: background 0.18s, border-color 0.18s;
  }
  .al-demo-sa {
    background: rgba(245,158,11,0.08);
    border: 1px solid rgba(245,158,11,0.25);
    color: #b45309;
  }
  .al-demo-sa:hover { background: rgba(245,158,11,0.14); border-color: rgba(245,158,11,0.4); }
  .al-demo-as {
    background: rgba(5,150,105,0.07);
    border: 1px solid rgba(5,150,105,0.2);
    color: #047857;
  }
  .al-demo-as:hover { background: rgba(5,150,105,0.13); border-color: rgba(5,150,105,0.35); }
`;

// ─── icon helpers ─────────────────────────────────────────────────────────────
const IconUser = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);
const IconLock = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);
const IconEyeOn = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
const IconEyeOff = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);
const IconArrow = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);
const IconSpinner = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    style={{ animation: "spin 0.7s linear infinite" }}
  >
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

// ─── Logo LPIH ────────────────────────────────────────────────────────────────
function Logo({ size = 40 }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.25,
        background: "#064e3b",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <svg
        width={size * 0.44}
        height={size * 0.44}
        viewBox="0 0 24 24"
        fill="none"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 3L2 9l10 6 10-6-10-6z" />
        <path d="M2 17l10 6 10-6" />
      </svg>
    </div>
  );
}

// ─── Role badge ───────────────────────────────────────────────────────────────
function RoleBadge({ role }) {
  const isSA = role === "superadmin";
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontSize: "0.68rem",
        fontWeight: 700,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        padding: "3px 10px",
        borderRadius: 99,
        background: isSA ? "rgba(245,158,11,0.12)" : "rgba(5,150,105,0.1)",
        border: `1px solid ${isSA ? "rgba(245,158,11,0.3)" : "rgba(5,150,105,0.25)"}`,
        color: isSA ? "#b45309" : "#047857",
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: isSA ? "#f59e0b" : "#059669",
          flexShrink: 0,
        }}
      />
      {isSA ? "Superadmin" : "Admin Sekolah"}
    </span>
  );
}

// ─── Success screen ───────────────────────────────────────────────────────────
function SuccessScreen({ admin, onEnter, onBack }) {
  return (
    <div style={{ textAlign: "center", animation: "fadeUp 0.4s ease both" }}>
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: 16,
          background: "#ecfdf5",
          border: "1.5px solid #a7f3d0",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 1.25rem",
        }}
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#059669"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>

      <p
        style={{
          fontSize: "0.7rem",
          fontWeight: 700,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "#059669",
          marginBottom: "0.5rem",
        }}
      >
        Login Berhasil
      </p>
      <h2
        style={{
          fontFamily: "'Lora', serif",
          fontSize: "1.5rem",
          fontWeight: 700,
          color: "#1c1917",
          marginBottom: "0.75rem",
          lineHeight: 1.25,
        }}
      >
        {admin.nama}
      </h2>
      <div style={{ marginBottom: "1.75rem" }}>
        <RoleBadge role={admin.role} />
      </div>

      <div
        style={{
          background: "#f5f5f0",
          border: "1px solid #e7e5e4",
          borderRadius: 12,
          padding: "1rem 1.25rem",
          marginBottom: "1.25rem",
          textAlign: "left",
        }}
      >
        {[
          [
            "Role",
            admin.role === "superadmin"
              ? "Superadmin Yayasan"
              : "Admin Sekolah",
          ],
          [
            "Akses",
            admin.role === "superadmin"
              ? "Semua unit sekolah & settings"
              : "Unit sekolah yang ditugaskan",
          ],
          ["Username", admin.username],
        ].map(([k, v]) => (
          <div
            key={k}
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 12,
              padding: "0.375rem 0",
              borderBottom: "1px solid #e7e5e4",
            }}
          >
            <span style={{ fontSize: "0.78rem", color: "#a8a29e" }}>{k}</span>
            <span
              style={{
                fontSize: "0.78rem",
                fontWeight: 600,
                color: "#292524",
                textAlign: "right",
              }}
            >
              {v}
            </span>
          </div>
        ))}
      </div>

      <button className="al-btn" onClick={onEnter}>
        Masuk ke Dashboard <IconArrow />
      </button>

      <button
        onClick={onBack}
        style={{
          marginTop: "0.875rem",
          fontSize: "0.78rem",
          color: "#a8a29e",
          background: "none",
          border: "none",
          cursor: "pointer",
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        ← Kembali ke login
      </button>
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────
export default function AdminLoginPage() {
  useFonts();
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAdminAuth();

  // Jika sudah login, redirect langsung ke dashboard
  useEffect(() => {
    if (isAuthenticated()) {
      navigate("/admin/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const [form, setForm] = useState({ username: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const change = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError("");
  };
  const fill = (u, p) => {
    setForm({ username: u, password: p });
    setError("");
  };

  function submit(e) {
    e?.preventDefault();
    setLoading(true);
    setError("");

    setTimeout(() => {
      const result = login(form.username, form.password);
      if (!result.success) {
        setError(result.error);
        setLoading(false);
        return;
      }
      // Langsung masuk ke dashboard tanpa konfirmasi
      navigate("/admin/dashboard", { replace: true });
    }, 650);
  }

  return (
    <>
      <style>{CSS}</style>
      <div className="al-root">
        {/* ── Sidebar kiri ─────────────────────────────────────────── */}
        <aside className="al-sidebar">
          <div className="al-sidebar-grid" />
          <div className="al-sidebar-glow" />
          <div className="al-sidebar-glow2" />

          {/* Logo */}
          <div style={{ position: "relative", zIndex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Logo size={40} />
              <div>
                <p
                  style={{
                    fontFamily: "'Lora', serif",
                    fontSize: "0.95rem",
                    fontWeight: 600,
                    color: "#f5f0e8",
                    margin: 0,
                    lineHeight: 1.2,
                  }}
                >
                  LPIH Malinau
                </p>
                <p
                  style={{
                    fontSize: "0.68rem",
                    color: "rgba(255,255,255,0.35)",
                    margin: 0,
                    letterSpacing: "0.06em",
                  }}
                >
                  Panel Administrasi
                </p>
              </div>
            </div>
          </div>

          {/* Tagline tengah */}
          <div style={{ position: "relative", zIndex: 1 }}>
            <p
              style={{
                fontSize: "0.68rem",
                fontWeight: 700,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "rgba(16,185,129,0.6)",
                marginBottom: "1rem",
              }}
            >
              Sistem Manajemen
            </p>
            <h2
              style={{
                fontFamily: "'Lora', serif",
                fontSize: "2.4rem",
                fontWeight: 700,
                color: "#f5f0e8",
                lineHeight: 1.2,
                margin: "0 0 1rem",
              }}
            >
              Kelola Data
              <br />
              <em style={{ fontStyle: "italic", color: "#34d399" }}>Yayasan</em>
              <br />
              dengan Mudah
            </h2>
            <p
              style={{
                fontSize: "0.82rem",
                color: "rgba(255,255,255,0.3)",
                lineHeight: 1.75,
                maxWidth: 280,
              }}
            >
              Platform administrasi terpadu untuk pengelolaan siswa, SPP, PPDB,
              dan data sekolah di bawah naungan Yayasan LPIH Malinau.
            </p>
          </div>

          {/* Role info bawah */}
        </aside>

        {/* ── Form kanan ───────────────────────────────────────────── */}
        <main className="al-form-side">
          <div className="al-card">
            {/* Logo (mobile) */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                marginBottom: "2rem",
              }}
            >
              <Logo size={36} />
              <div>
                <p
                  style={{
                    fontFamily: "'Lora', serif",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    color: "#1c1917",
                    margin: 0,
                  }}
                >
                  LPIH Malinau
                </p>
                <p style={{ fontSize: "0.68rem", color: "#a8a29e", margin: 0 }}>
                  Panel Administrasi
                </p>
              </div>
            </div>

            {/* Form */}
            <>
              {/* Heading */}
              <div style={{ marginBottom: "1.75rem" }}>
                <h1
                  style={{
                    fontFamily: "'Lora', serif",
                    fontSize: "1.9rem",
                    fontWeight: 700,
                    color: "#1c1917",
                    lineHeight: 1.2,
                    margin: "0 0 0.375rem",
                  }}
                >
                  Selamat datang
                  <br />
                  kembali
                </h1>
                <p style={{ fontSize: "0.85rem", color: "#a8a29e", margin: 0 }}>
                  Masuk dengan kredensial admin Anda.
                </p>
              </div>

              {/* Form */}
              <form
                onSubmit={submit}
                noValidate
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                }}
              >
                {/* Username */}
                <div>
                  <label
                    htmlFor="al-u"
                    style={{
                      display: "block",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      color: "#78716c",
                      marginBottom: "0.45rem",
                      letterSpacing: "0.04em",
                      textTransform: "uppercase",
                    }}
                  >
                    Username
                  </label>
                  <div style={{ position: "relative" }}>
                    <span
                      style={{
                        position: "absolute",
                        left: 13,
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "#c4b5a8",
                        pointerEvents: "none",
                        display: "flex",
                      }}
                    >
                      <IconUser />
                    </span>
                    <input
                      id="al-u"
                      name="username"
                      type="text"
                      value={form.username}
                      onChange={change}
                      onKeyDown={(e) => e.key === "Enter" && submit()}
                      placeholder="Masukkan username"
                      autoComplete="username"
                      className={`al-input${error && !form.username ? " error" : ""}`}
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="al-p"
                    style={{
                      display: "block",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      color: "#78716c",
                      marginBottom: "0.45rem",
                      letterSpacing: "0.04em",
                      textTransform: "uppercase",
                    }}
                  >
                    Password
                  </label>
                  <div style={{ position: "relative" }}>
                    <span
                      style={{
                        position: "absolute",
                        left: 13,
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "#c4b5a8",
                        pointerEvents: "none",
                        display: "flex",
                      }}
                    >
                      <IconLock />
                    </span>
                    <input
                      id="al-p"
                      name="password"
                      type={showPw ? "text" : "password"}
                      value={form.password}
                      onChange={change}
                      onKeyDown={(e) => e.key === "Enter" && submit()}
                      placeholder="Masukkan password"
                      autoComplete="current-password"
                      className={`al-input al-input-pw${error && !form.password ? " error" : ""}`}
                    />
                    <button
                      type="button"
                      className="al-eye"
                      onClick={() => setShowPw((s) => !s)}
                    >
                      {showPw ? <IconEyeOff /> : <IconEyeOn />}
                    </button>
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div
                    role="alert"
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 8,
                      padding: "0.625rem 0.875rem",
                      background: "#fef2f2",
                      border: "1px solid #fecaca",
                      borderRadius: 10,
                      fontSize: "0.8rem",
                      color: "#b91c1c",
                    }}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ flexShrink: 0, marginTop: 1 }}
                    >
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    {error}
                  </div>
                )}

                {/* Tombol */}
                <button
                  type="submit"
                  disabled={loading}
                  className="al-btn"
                  style={{ marginTop: "0.25rem" }}
                >
                  {loading ? (
                    <>
                      <IconSpinner /> Memverifikasi…
                    </>
                  ) : (
                    <>
                      Masuk ke Dasbor <IconArrow />
                    </>
                  )}
                </button>
              </form>

              {/* Demo accounts */}
              <div
                style={{
                  marginTop: "1.5rem",
                  paddingTop: "1.25rem",
                  borderTop: "1px solid #f0ece8",
                }}
              >
                <p
                  style={{
                    fontSize: "0.68rem",
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "#c4b5a8",
                    textAlign: "center",
                    margin: "0 0 0.625rem",
                  }}
                >
                  Akun Demo
                </p>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    type="button"
                    className="al-demo al-demo-sa"
                    onClick={() => fill("superadmin", "lpih2026")}
                  >
                    ★ Superadmin
                  </button>
                  <button
                    type="button"
                    className="al-demo al-demo-as"
                    onClick={() => fill("admin.sd", "sdintegral2026")}
                  >
                    Admin Sekolah
                  </button>
                </div>
              </div>

              {/* Kembali ke website */}
              <div style={{ marginTop: "1.25rem", textAlign: "center" }}>
                <a
                  href="/"
                  style={{
                    fontSize: "0.75rem",
                    color: "#c4b5a8",
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    transition: "color 0.15s",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.color = "#78716c")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.color = "#c4b5a8")
                  }
                >
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                  </svg>
                  Kembali ke website yayasan
                </a>
              </div>
            </>

            {/* Copyright */}
            <p
              style={{
                marginTop: "2rem",
                textAlign: "center",
                fontSize: "0.68rem",
                color: "#d6d3d0",
              }}
            >
              © {new Date().getFullYear()} Yayasan LPIH Malinau
            </p>
          </div>
        </main>
      </div>
    </>
  );
}
