import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import useAdminAuth from "../../hooks/useAdminAuth";

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const MOCK_SEKOLAH = [
  { id: "sch1", nama: "TK Islam Terpadu",   jenjang: "TK",  siswa_aktif: 42,  tunggakan: 3200000,  ppdb_pending: 5  },
  { id: "sch2", nama: "SD Integral Malinau", jenjang: "SD",  siswa_aktif: 187, tunggakan: 12800000, ppdb_pending: 14 },
  { id: "sch3", nama: "SMP IT Al-Hikmah",    jenjang: "SMP", siswa_aktif: 134, tunggakan: 9500000,  ppdb_pending: 8  },
  { id: "sch4", nama: "SMA IT Malinau",      jenjang: "SMA", siswa_aktif: 98,  tunggakan: 7100000,  ppdb_pending: 3  },
];

const MOCK_GRAFIK = [
  { bulan: "Mei", nilai: 18400000 },
  { bulan: "Jun", nilai: 21200000 },
  { bulan: "Jul", nilai: 9800000  },
  { bulan: "Agu", nilai: 24600000 },
  { bulan: "Sep", nilai: 22100000 },
  { bulan: "Okt", nilai: 25800000 },
  { bulan: "Nov", nilai: 23400000 },
  { bulan: "Des", nilai: 19600000 },
  { bulan: "Jan", nilai: 28200000 },
  { bulan: "Feb", nilai: 26900000 },
  { bulan: "Mar", nilai: 31400000 },
  { bulan: "Apr", nilai: 27600000 },
];

const MOCK_TUNGGAKAN_SISWA = [
  { nama: "Ahmad Fauzan Rabbani",    kelas: "5A", bulan: 5, tunggakan: 750000 },
  { nama: "Siti Rahmah Azzahra",     kelas: "4B", bulan: 4, tunggakan: 600000 },
  { nama: "Muhammad Rizki Pratama",  kelas: "6A", bulan: 3, tunggakan: 450000 },
  { nama: "Nadia Putri Wulandari",   kelas: "3C", bulan: 2, tunggakan: 300000 },
  { nama: "Bilal Ihsan Putra",       kelas: "5B", bulan: 1, tunggakan: 150000 },
];

// ─── Aggregates ──────────────────────────────────────────────────────────────
const totalSiswa     = MOCK_SEKOLAH.reduce((s, x) => s + x.siswa_aktif, 0);
const totalTunggakan = MOCK_SEKOLAH.reduce((s, x) => s + x.tunggakan,   0);
const totalPPDB      = MOCK_SEKOLAH.reduce((s, x) => s + x.ppdb_pending, 0);
const totalTestimoni = 4;

// ─── Helpers ─────────────────────────────────────────────────────────────────
function rupiah(n) {
  if (n >= 1_000_000) return "Rp " + (n / 1_000_000).toFixed(1).replace(".0", "") + " Jt";
  if (n >= 1_000)     return "Rp " + Math.round(n / 1_000) + " Rb";
  return "Rp " + n.toLocaleString("id");
}
function rupiahFull(n) {
  return "Rp " + n.toLocaleString("id-ID");
}

// ─── Icons (dipakai di stat cards) ───────────────────────────────────────────
const Ic = {
  siswa: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  spp: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  ),
  ppdb: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  ),
  testi: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
};

// ─── CSS (hanya konten dashboard, layout sudah di AdminLayout) ────────────────
const css = `
  /* badge */
  .badge { display: inline-flex; align-items: center; padding: 2px 7px; border-radius: 20px; font-size: .62rem; font-weight: 500; }
  .b-tk  { background: #f5f3ff; color: #6d28d9; border: 1px solid #ede9fe; }
  .b-sd  { background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; }
  .b-smp { background: #eff6ff; color: #1e40af; border: 1px solid #bfdbfe; }
  .b-sma { background: #fffbeb; color: #92400e; border: 1px solid #fde68a; }
  .b-warn { background: #fee2e2; color: #991b1b; border: 1px solid #fecaca; }

  /* page */
  .ad-page { padding: 26px 26px 56px; flex: 1; }
  @media (max-width: 640px) { .ad-page { padding: 18px 14px 48px; } }
  .ad-ptitle { font-family: 'Lora', serif; font-size: 1.3rem; font-weight: 600; color: #111827; }
  .ad-psub   { font-size: .77rem; color: #9ca3af; margin-top: 3px; font-weight: 300; }

  /* stat grid */
  .ad-stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin: 18px 0 22px; }
  @media (max-width: 1100px) { .ad-stat-grid { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 480px)  { .ad-stat-grid { grid-template-columns: 1fr; } }
  .ad-stat { background: #fff; border: 1px solid #f3f4f6; border-radius: 12px; padding: 16px 18px; transition: box-shadow .15s, border-color .15s; }
  .ad-stat:hover { border-color: #e5e7eb; box-shadow: 0 2px 10px rgba(0,0,0,.05); }
  .ad-stat-top { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 10px; }
  .ad-stat-icon { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; }
  .ad-stat-val  { font-family: 'Lora', serif; font-size: 1.45rem; font-weight: 600; color: #111827; line-height: 1; }
  .ad-stat-lbl  { font-size: .73rem; color: #6b7280; margin-top: 3px; }
  .ad-stat-meta { font-size: .67rem; margin-top: 10px; display: flex; align-items: center; gap: 4px; }

  /* 2-col row */
  .ad-2col { display: grid; gap: 16px; margin-bottom: 18px; }

  /* card */
  .ad-card { background: #fff; border: 1px solid #f3f4f6; border-radius: 12px; overflow: hidden; }
  .ad-card-head { display: flex; align-items: center; justify-content: space-between; padding: 13px 18px; border-bottom: 1px solid #f9fafb; }
  .ad-card-title { font-size: .84rem; font-weight: 500; color: #111827; }
  .ad-card-sub   { font-size: .7rem; color: #9ca3af; margin-top: 1px; }
  .ad-card-body  { padding: 18px; }

  /* LINE CHART (SVG) */
  .ad-chart-outer { position: relative; user-select: none; }
  .ad-chart-svg { display: block; width: 100%; }
  .ad-chart-x { display: flex; padding-top: 6px; }
  .ad-chart-xlbl { flex: 1; text-align: center; font-size: .58rem; color: #d1d5db; }
  .ad-chart-xlbl.hi { color: #1a3a2a; font-weight: 500; }
  .ad-chart-tip {
    position: absolute; background: #1a3a2a; color: #f9f7f4;
    font-size: .7rem; padding: 4px 10px; border-radius: 6px;
    pointer-events: none; white-space: nowrap;
    transform: translate(-50%, -100%) translateY(-8px);
    box-shadow: 0 2px 8px rgba(0,0,0,.15);
  }
  .ad-chart-tip::after {
    content: ''; position: absolute; top: 100%; left: 50%;
    transform: translateX(-50%);
    border: 5px solid transparent; border-top-color: #1a3a2a;
  }

  /* table */
  .ad-table { width: 100%; border-collapse: collapse; }
  .ad-table thead th { font-size: .64rem; letter-spacing: .1em; text-transform: uppercase; color: #9ca3af; font-weight: 500; padding: 9px 18px; text-align: left; border-bottom: 1px solid #f3f4f6; white-space: nowrap; background: #fafafa; }
  .ad-table tbody tr { border-bottom: 1px solid #f9fafb; transition: background .1s; }
  .ad-table tbody tr:last-child { border-bottom: none; }
  .ad-table tbody tr:hover { background: #fafafa; }
  .ad-table tbody td { padding: 11px 18px; font-size: .81rem; color: #111827; }
  .td-m { color: #9ca3af !important; }
  .td-r { text-align: right !important; }

  /* progress */
  .ad-prog { height: 3px; background: #f3f4f6; border-radius: 3px; overflow: hidden; margin-top: 4px; }
  .ad-prog-fill { height: 100%; border-radius: 3px; }

  /* animations */
  @keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
  .fu  { animation: fadeUp .28s ease both; }
  .fu1 { animation-delay: .03s; }
  .fu2 { animation-delay: .07s; }
  .fu3 { animation-delay: .11s; }
  .fu4 { animation-delay: .15s; }
`;

// ─── LINE CHART ───────────────────────────────────────────────────────────────
function LineChart({ data }) {
  const [hovered, setHovered] = useState(null);

  const W = 600, H = 130, PT = 14, PB = 2, PL = 0, PR = 0;
  const plotW = W - PL - PR;
  const plotH = H - PT - PB;
  const vals = data.map((d) => d.nilai);
  const maxV = Math.max(...vals);
  const range = maxV || 1;

  const pts = data.map((d, i) => ({
    x: PL + (i / (data.length - 1)) * plotW,
    y: PT + plotH - (d.nilai / range) * plotH,
    ...d,
  }));

  function smoothPath(ps) {
    if (!ps.length) return "";
    let d = `M ${ps[0].x.toFixed(2)} ${ps[0].y.toFixed(2)}`;
    for (let i = 0; i < ps.length - 1; i++) {
      const p0 = ps[Math.max(i - 1, 0)];
      const p1 = ps[i];
      const p2 = ps[i + 1];
      const p3 = ps[Math.min(i + 2, ps.length - 1)];
      const cp1x = (p1.x + (p2.x - p0.x) / 6).toFixed(2);
      const cp1y = (p1.y + (p2.y - p0.y) / 6).toFixed(2);
      const cp2x = (p2.x - (p3.x - p1.x) / 6).toFixed(2);
      const cp2y = (p2.y - (p3.y - p1.y) / 6).toFixed(2);
      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
    }
    return d;
  }

  const linePath = smoothPath(pts);
  const lastPt = pts[pts.length - 1];
  const firstPt = pts[0];
  const fillPath = `${linePath} L ${lastPt.x} ${PT + plotH} L ${firstPt.x} ${PT + plotH} Z`;
  const hov = hovered !== null ? pts[hovered] : null;

  return (
    <div className="ad-chart-outer">
      <svg
        className="ad-chart-svg"
        viewBox={`0 0 ${W} ${H}`}
        height={H}
        preserveAspectRatio="none"
        onMouseLeave={() => setHovered(null)}
        style={{ overflow: "visible" }}
      >
        <defs>
          <linearGradient id="lgFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#1a3a2a" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#1a3a2a" stopOpacity="0" />
          </linearGradient>
          <clipPath id="lgClip">
            <rect x={PL} y={PT} width={plotW} height={plotH} />
          </clipPath>
        </defs>

        {[0.25, 0.5, 0.75, 1].map((p, i) => (
          <line key={i} x1={PL} y1={PT + plotH * (1 - p)} x2={PL + plotW} y2={PT + plotH * (1 - p)} stroke="#f3f4f6" strokeWidth="1" />
        ))}

        <path d={fillPath} fill="url(#lgFill)" clipPath="url(#lgClip)" />
        <path d={linePath} fill="none" stroke="#1a3a2a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

        {pts.map((p, i) => {
          const prev = i > 0 ? pts[i - 1] : p;
          const next = i < pts.length - 1 ? pts[i + 1] : p;
          const x0 = i === 0 ? 0 : (prev.x + p.x) / 2;
          const x1 = i === pts.length - 1 ? W : (p.x + next.x) / 2;
          return (
            <rect key={i} x={x0} y={0} width={x1 - x0} height={H} fill="transparent" onMouseEnter={() => setHovered(i)} style={{ cursor: "crosshair" }} />
          );
        })}

        {hov && (
          <>
            <line x1={hov.x} y1={PT} x2={hov.x} y2={PT + plotH} stroke="#e5e7eb" strokeWidth="1" strokeDasharray="3 3" />
            <circle cx={hov.x} cy={hov.y} r="4.5" fill="#fff" stroke="#1a3a2a" strokeWidth="2" />
          </>
        )}
      </svg>

      {hov && (
        <div className="ad-chart-tip" style={{ left: `${(hov.x / W) * 100}%`, top: `${((hov.y - PT) / H) * 100}%` }}>
          {hov.bulan} — {rupiahFull(hov.nilai)}
        </div>
      )}

      <div className="ad-chart-x">
        {data.map((d, i) => (
          <span key={i} className={`ad-chart-xlbl ${i === data.length - 1 ? "hi" : ""}`}>{d.bulan}</span>
        ))}
      </div>
    </div>
  );
}

// ─── Jenjang badge ────────────────────────────────────────────────────────────
function JBadge({ j }) {
  const m = { TK: "b-tk", SD: "b-sd", SMP: "b-smp", SMA: "b-sma" };
  return <span className={`badge ${m[j] || "b-sd"}`}>{j}</span>;
}

// ─── DASHBOARD CONTENT ────────────────────────────────────────────────────────
function DashboardContent({ isSA }) {
  const maxTk = Math.max(...MOCK_SEKOLAH.map((s) => s.tunggakan));

  const STATS = isSA
    ? [
        { label: "Total Siswa Aktif",  value: totalSiswa.toLocaleString("id"), Icon: Ic.siswa, iconBg: "#f0fdf4", iconC: "#16a34a", meta: "+12 siswa bulan ini",      metaC: "#16a34a" },
        { label: "Total Tunggakan",    value: rupiah(totalTunggakan),           Icon: Ic.spp,   iconBg: "#fef2f2", iconC: "#dc2626", meta: "32 siswa belum lunas",     metaC: "#dc2626" },
        { label: "Pendaftar PPDB",     value: String(totalPPDB),                Icon: Ic.ppdb,  iconBg: "#fffbeb", iconC: "#d97706", meta: "Perlu diverifikasi",       metaC: "#d97706" },
        { label: "Testimoni Pending",  value: String(totalTestimoni),           Icon: Ic.testi, iconBg: "#eff6ff", iconC: "#2563eb", meta: "Menunggu persetujuan",     metaC: "#6b7280" },
      ]
    : [
        { label: "Siswa Aktif",        value: String(MOCK_SEKOLAH[1].siswa_aktif),  Icon: Ic.siswa, iconBg: "#f0fdf4", iconC: "#16a34a", meta: "+3 siswa bulan ini",   metaC: "#16a34a" },
        { label: "Tunggakan SPP",      value: rupiah(MOCK_SEKOLAH[1].tunggakan),    Icon: Ic.spp,   iconBg: "#fef2f2", iconC: "#dc2626", meta: "18 siswa belum lunas", metaC: "#dc2626" },
        { label: "PPDB Pending",       value: String(MOCK_SEKOLAH[1].ppdb_pending), Icon: Ic.ppdb,  iconBg: "#fffbeb", iconC: "#d97706", meta: "Perlu diverifikasi",   metaC: "#d97706" },
      ];

  return (
    <div className="ad-page">
      <div className="fu fu1">
        <div className="ad-ptitle">Dashboard</div>
        <div className="ad-psub">
          {isSA ? "Ringkasan seluruh unit sekolah" : "Ringkasan SD Integral Malinau"} · Tahun Ajaran 2026/2027
        </div>
      </div>

      {/* Stats */}
      <div className="ad-stat-grid fu fu2">
        {STATS.map((s, i) => (
          <div key={i} className="ad-stat">
            <div className="ad-stat-top">
              <div>
                <div className="ad-stat-val">{s.value}</div>
                <div className="ad-stat-lbl">{s.label}</div>
              </div>
              <div className="ad-stat-icon" style={{ background: s.iconBg }}>
                <span style={{ color: s.iconC, display: "flex" }}><s.Icon /></span>
              </div>
            </div>
            <div className="ad-stat-meta" style={{ color: s.metaC }}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                <polyline points="17 6 23 6 23 12" />
              </svg>
              {s.meta}
            </div>
          </div>
        ))}
      </div>

      {/* Chart row */}
      <div className="ad-2col fu fu3" style={{ gridTemplateColumns: "3fr 2fr" }}>
        <div className="ad-card">
          <div className="ad-card-head">
            <div>
              <div className="ad-card-title">Pemasukan SPP per Bulan</div>
              <div className="ad-card-sub">12 bulan terakhir{isSA ? " · semua sekolah" : " · SD Integral"}</div>
            </div>
            <span style={{ fontSize: ".72rem", color: "#1a3a2a", fontWeight: 500 }}>
              {rupiah(MOCK_GRAFIK[MOCK_GRAFIK.length - 1].nilai)} bulan ini
            </span>
          </div>
          <div className="ad-card-body">
            <LineChart data={MOCK_GRAFIK} />
          </div>
        </div>

        {isSA ? (
          <div className="ad-card">
            <div className="ad-card-head">
              <div>
                <div className="ad-card-title">Tunggakan per Sekolah</div>
                <div className="ad-card-sub">Proporsi dari total</div>
              </div>
            </div>
            <div style={{ padding: "6px 0" }}>
              {MOCK_SEKOLAH.map((s, i) => (
                <div key={s.id} style={{ padding: "10px 18px", borderBottom: i < MOCK_SEKOLAH.length - 1 ? "1px solid #f9fafb" : "none" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                      <JBadge j={s.jenjang} />
                      <span style={{ fontSize: ".79rem", color: "#374151" }}>{s.nama}</span>
                    </div>
                    <span style={{ fontSize: ".74rem", color: "#dc2626", fontWeight: 500 }}>{rupiah(s.tunggakan)}</span>
                  </div>
                  <div className="ad-prog">
                    <div className="ad-prog-fill" style={{ width: `${(s.tunggakan / maxTk) * 100}%`, background: "#fca5a5" }} />
                  </div>
                  <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                    <span style={{ fontSize: ".62rem", color: "#9ca3af" }}>{s.siswa_aktif} siswa aktif</span>
                    <span style={{ fontSize: ".62rem", color: "#9ca3af" }}>{s.ppdb_pending} PPDB</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="ad-card">
            <div className="ad-card-head">
              <div>
                <div className="ad-card-title">Tunggakan Terbanyak</div>
                <div className="ad-card-sub">Top 5 siswa</div>
              </div>
            </div>
            <table className="ad-table">
              <tbody>
                {MOCK_TUNGGAKAN_SISWA.map((s, i) => (
                  <tr key={i}>
                    <td>
                      <div style={{ fontWeight: 500, fontSize: ".8rem" }}>{s.nama}</div>
                      <div style={{ fontSize: ".67rem", color: "#9ca3af" }}>Kelas {s.kelas} · {s.bulan} bulan</div>
                    </td>
                    <td className="td-r" style={{ color: "#dc2626", fontWeight: 500, whiteSpace: "nowrap", fontSize: ".8rem" }}>
                      {rupiahFull(s.tunggakan)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* SA: full table semua sekolah */}
      {isSA && (
        <div className="ad-card fu fu4">
          <div className="ad-card-head">
            <div>
              <div className="ad-card-title">Ringkasan Semua Sekolah</div>
              <div className="ad-card-sub">Data per unit · TA 2026/2027</div>
            </div>
          </div>
          <table className="ad-table">
            <thead>
              <tr>
                <th>Nama Sekolah</th>
                <th>Jenjang</th>
                <th className="td-r">Siswa Aktif</th>
                <th className="td-r">Tunggakan SPP</th>
                <th className="td-r">PPDB Pending</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_SEKOLAH.map((s) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 500 }}>{s.nama}</td>
                  <td><JBadge j={s.jenjang} /></td>
                  <td className="td-r td-m">{s.siswa_aktif}</td>
                  <td className="td-r" style={{ color: s.tunggakan > 10_000_000 ? "#dc2626" : "#6b7280" }}>
                    {rupiahFull(s.tunggakan)}
                  </td>
                  <td className="td-r">
                    {s.ppdb_pending > 0
                      ? <span className="badge b-warn">{s.ppdb_pending} pending</span>
                      : <span style={{ color: "#d1d5db" }}>—</span>
                    }
                  </td>
                </tr>
              ))}
              <tr style={{ background: "#fafafa" }}>
                <td colSpan={2} style={{ fontSize: ".71rem", color: "#9ca3af", fontWeight: 500, letterSpacing: ".05em" }}>TOTAL</td>
                <td className="td-r" style={{ fontWeight: 600 }}>{totalSiswa}</td>
                <td className="td-r" style={{ fontWeight: 600, color: "#dc2626" }}>{rupiahFull(totalTunggakan)}</td>
                <td className="td-r" style={{ fontWeight: 600, color: "#d97706" }}>{totalPPDB}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Page export ──────────────────────────────────────────────────────────────
export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isSuperAdmin, getAdminSession, logout } = useAdminAuth();

  // Guard: belum login → redirect ke /admin
  useEffect(() => {
    if (!isAuthenticated()) {
      navigate("/admin", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const session = getAdminSession();
  const admin = session
    ? { nama: session.nama, role: session.role, sekolah_id: session.sekolah_id }
    : { nama: "Admin", role: "admin_sekolah", sekolah_id: null };

  const isSA = isSuperAdmin();

  function handleLogout() {
    logout();
    navigate("/admin", { replace: true });
  }

  return (
    <>
      <style>{css}</style>
      <AdminLayout admin={admin} onLogout={handleLogout}>
        <DashboardContent isSA={isSA} />
      </AdminLayout>
    </>
  );
}
