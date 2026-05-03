import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import useAdminAuth from "../../hooks/useAdminAuth";
import useDB from "../../hooks/useDB";
import useTagihan from "../../hooks/useTagihan";
import useBackupRestore from "../../hooks/useBackupRestore";
import { formatBulanPendek, getBulanTahunAjaran } from "../../utils/formatters";

// ─── Helpers ─────────────────────────────────────────────────────────────────
function rupiah(n) {
  if (!n) return "Rp 0";
  if (n >= 1_000_000)
    return "Rp " + (n / 1_000_000).toFixed(1).replace(".0", "") + " Jt";
  if (n >= 1_000) return "Rp " + Math.round(n / 1_000) + " Rb";
  return "Rp " + n.toLocaleString("id");
}
function rupiahFull(n) {
  return "Rp " + (n || 0).toLocaleString("id-ID");
}

// ─── Icons ────────────────────────────────────────────────────────────────────
const Ic = {
  siswa: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  spp: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  ),
  ppdb: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  ),
  testi: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  trend: () => (
    <svg
      width="10"
      height="10"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
};

// ─── CSS ──────────────────────────────────────────────────────────────────────
const css = `
  .badge { display: inline-flex; align-items: center; padding: 2px 7px; border-radius: 20px; font-size: .62rem; font-weight: 500; }
  .b-tk  { background: #f5f3ff; color: #6d28d9; border: 1px solid #ede9fe; }
  .b-sd  { background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; }
  .b-smp { background: #eff6ff; color: #1e40af; border: 1px solid #bfdbfe; }
  .b-sma { background: #fffbeb; color: #92400e; border: 1px solid #fde68a; }
  .b-warn { background: #fee2e2; color: #991b1b; border: 1px solid #fecaca; }

  .ad-page { padding: 26px 26px 56px; flex: 1; }
  @media (max-width: 640px) { .ad-page { padding: 18px 14px 48px; } }
  .ad-ptitle { font-family: 'Lora', serif; font-size: 1.3rem; font-weight: 600; color: #111827; }
  .ad-psub   { font-size: .77rem; color: #9ca3af; margin-top: 3px; font-weight: 300; }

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

  .ad-2col { display: grid; gap: 16px; margin-bottom: 18px; }
  .ad-card { background: #fff; border: 1px solid #f3f4f6; border-radius: 12px; overflow: hidden; }
  .ad-card-head { display: flex; align-items: center; justify-content: space-between; padding: 13px 18px; border-bottom: 1px solid #f9fafb; }
  .ad-card-title { font-size: .84rem; font-weight: 500; color: #111827; }
  .ad-card-sub   { font-size: .7rem; color: #9ca3af; margin-top: 1px; }
  .ad-card-body  { padding: 18px; }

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

  .ad-table { width: 100%; border-collapse: collapse; }
  .ad-table thead th { font-size: .64rem; letter-spacing: .1em; text-transform: uppercase; color: #9ca3af; font-weight: 500; padding: 9px 18px; text-align: left; border-bottom: 1px solid #f3f4f6; white-space: nowrap; background: #fafafa; }
  .ad-table tbody tr { border-bottom: 1px solid #f9fafb; transition: background .1s; }
  .ad-table tbody tr:last-child { border-bottom: none; }
  .ad-table tbody tr:hover { background: #fafafa; }
  .ad-table tbody td { padding: 11px 18px; font-size: .81rem; color: #111827; }
  .td-m { color: #9ca3af !important; }
  .td-r { text-align: right !important; }

  .ad-prog { height: 3px; background: #f3f4f6; border-radius: 3px; overflow: hidden; margin-top: 4px; }
  .ad-prog-fill { height: 100%; border-radius: 3px; }

  .ad-empty { padding: 40px 20px; text-align: center; font-size: .82rem; color: #9ca3af; }

  @keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
  .fu  { animation: fadeUp .28s ease both; }
  .fu1 { animation-delay: .03s; }
  .fu2 { animation-delay: .07s; }
  .fu3 { animation-delay: .11s; }
  .fu4 { animation-delay: .15s; }
  @media (max-width: 480px) { .stats-mob { grid-template-columns: 1fr !important; } }
  .stats-mob{ grid-template-columns: 3fr 2fr; }
`;

// ─── Line Chart ───────────────────────────────────────────────────────────────
function LineChart({ data }) {
  const [hovered, setHovered] = useState(null);

  const W = 600,
    H = 130,
    PT = 14,
    PB = 2,
    PL = 0,
    PR = 0;
  const plotW = W - PL - PR;
  const plotH = H - PT - PB;
  const vals = data.map((d) => d.nilai);
  const maxV = Math.max(...vals, 1);

  const pts = data.map((d, i) => ({
    x: data.length > 1 ? PL + (i / (data.length - 1)) * plotW : PL + plotW / 2,
    y: PT + plotH - (d.nilai / maxV) * plotH,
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
  const fillPath = linePath
    ? `${linePath} L ${lastPt.x} ${PT + plotH} L ${firstPt.x} ${PT + plotH} Z`
    : "";
  const hov = hovered !== null ? pts[hovered] : null;

  if (!data.length)
    return <div className="ad-empty">Belum ada data pemasukan.</div>;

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
            <stop offset="0%" stopColor="#1a3a2a" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#1a3a2a" stopOpacity="0" />
          </linearGradient>
          <clipPath id="lgClip">
            <rect x={PL} y={PT} width={plotW} height={plotH} />
          </clipPath>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((p, i) => (
          <line
            key={i}
            x1={PL}
            y1={PT + plotH * (1 - p)}
            x2={PL + plotW}
            y2={PT + plotH * (1 - p)}
            stroke="#f3f4f6"
            strokeWidth="1"
          />
        ))}
        <path d={fillPath} fill="url(#lgFill)" clipPath="url(#lgClip)" />
        <path
          d={linePath}
          fill="none"
          stroke="#1a3a2a"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {pts.map((p, i) => {
          const prev = i > 0 ? pts[i - 1] : p;
          const next = i < pts.length - 1 ? pts[i + 1] : p;
          const x0 = i === 0 ? 0 : (prev.x + p.x) / 2;
          const x1 = i === pts.length - 1 ? W : (p.x + next.x) / 2;
          return (
            <rect
              key={i}
              x={x0}
              y={0}
              width={x1 - x0}
              height={H}
              fill="transparent"
              onMouseEnter={() => setHovered(i)}
              style={{ cursor: "crosshair" }}
            />
          );
        })}
        {hov && (
          <>
            <line
              x1={hov.x}
              y1={PT}
              x2={hov.x}
              y2={PT + plotH}
              stroke="#e5e7eb"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <circle
              cx={hov.x}
              cy={hov.y}
              r="4.5"
              fill="#fff"
              stroke="#1a3a2a"
              strokeWidth="2"
            />
          </>
        )}
      </svg>
      {hov && (
        <div
          className="ad-chart-tip"
          style={{
            left: `${(hov.x / W) * 100}%`,
            top: `${((hov.y - PT) / H) * 100}%`,
          }}
        >
          {hov.bulan} — {rupiahFull(hov.nilai)}
        </div>
      )}
      <div className="ad-chart-x">
        {data.map((d, i) => (
          <span
            key={i}
            className={`ad-chart-xlbl ${i === data.length - 1 ? "hi" : ""}`}
          >
            {d.bulan}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Jenjang badge ─────────────────────────────────────────────────────────────
function JBadge({ j }) {
  const m = { TK: "b-tk", SD: "b-sd", SMP: "b-smp", SMA: "b-sma" };
  return <span className={`badge ${m[j] || "b-sd"}`}>{j}</span>;
}

// ─── DASHBOARD CONTENT ────────────────────────────────────────────────────────
function DashboardContent({ admin, isSA }) {
  const db = useDB();
  const tagihanHook = useTagihan();

  // ── Tahun ajaran dari settings DB (single source of truth) ──
  const settings = db.getSettings();
  const tahunAjaran = settings.tahun_ajaran || "2026/2027";

  // ── Data dari DB ──
  const allSiswa = db.getAll("siswa");
  const allSekolah = db.getAll("sekolah");
  const allPPDB = db.getAll("ppdb");
  const allTestimoni = db.getAll("testimoni");

  const adminSekolah = admin.sekolah_id
    ? allSekolah.find((s) => s.id === admin.sekolah_id)
    : null;

  const sekolahIdFilter = isSA ? null : admin.sekolah_id;

  const siswaScope = sekolahIdFilter
    ? allSiswa.filter((s) => s.sekolah_id === sekolahIdFilter)
    : allSiswa;
  const siswaAktif = siswaScope.filter((s) => s.status === "aktif").length;

  const ppdbScope = sekolahIdFilter
    ? allPPDB.filter((p) => p.sekolah_id === sekolahIdFilter)
    : allPPDB;
  const ppdbPending = ppdbScope.filter((p) => p.status === "pending").length;

  const testimoniPending = allTestimoni.filter(
    (t) => t.status === "pending",
  ).length;

  const totalTunggakan = isSA
    ? allSekolah.reduce(
        (sum, s) =>
          sum + tagihanHook.getTotalTunggakanSekolah(s.id, tahunAjaran),
        0,
      )
    : admin.sekolah_id
      ? tagihanHook.getTotalTunggakanSekolah(admin.sekolah_id, tahunAjaran)
      : 0;

  const siswaBelumLunas = siswaScope.filter(
    (s) =>
      s.status === "aktif" &&
      tagihanHook.getTotalTunggakan(s.id, tahunAjaran) > 0,
  ).length;

  // ── Grafik dari DB ──
  const pemasukanRaw = tagihanHook.getPemasukanPerBulan(
    sekolahIdFilter,
    tahunAjaran,
  );
  const grafikData = pemasukanRaw.map((item) => ({
    bulan: formatBulanPendek(item.bulan).split(" ")[0],
    nilai: item.total,
  }));
  const pemasukanBulanIni = pemasukanRaw[pemasukanRaw.length - 1]?.total || 0;

  // ── Data per sekolah untuk SA ──
  const sekolahStats = allSekolah.map((s) => ({
    ...s,
    siswa_aktif: allSiswa.filter(
      (sw) => sw.sekolah_id === s.id && sw.status === "aktif",
    ).length,
    tunggakan: tagihanHook.getTotalTunggakanSekolah(s.id, tahunAjaran),
    ppdb_pending: allPPDB.filter(
      (p) => p.sekolah_id === s.id && p.status === "pending",
    ).length,
  }));
  const maxTk = Math.max(...sekolahStats.map((s) => s.tunggakan), 1);

  // ── Top tunggakan (admin sekolah) ──
  const topTunggakan =
    !isSA && admin.sekolah_id
      ? tagihanHook.getTopTunggakan(admin.sekolah_id, tahunAjaran)
      : [];

  // ── Stats cards ──
  const STATS = isSA
    ? [
        {
          label: "Total Siswa Aktif",
          value: siswaAktif.toLocaleString("id"),
          Icon: Ic.siswa,
          iconBg: "#f0fdf4",
          iconC: "#16a34a",
          meta: `${siswaAktif} siswa terdaftar aktif`,
          metaC: "#16a34a",
        },
        {
          label: "Total Tunggakan",
          value: rupiah(totalTunggakan),
          Icon: Ic.spp,
          iconBg: "#fef2f2",
          iconC: "#dc2626",
          meta: `${siswaBelumLunas} siswa belum lunas`,
          metaC: "#dc2626",
        },
        {
          label: "Pendaftar PPDB",
          value: String(ppdbPending),
          Icon: Ic.ppdb,
          iconBg: "#fffbeb",
          iconC: "#d97706",
          meta: "Perlu diverifikasi",
          metaC: "#d97706",
        },
        {
          label: "Testimoni Pending",
          value: String(testimoniPending),
          Icon: Ic.testi,
          iconBg: "#eff6ff",
          iconC: "#2563eb",
          meta: "Menunggu persetujuan",
          metaC: "#6b7280",
        },
      ]
    : [
        {
          label: "Siswa Aktif",
          value: String(siswaAktif),
          Icon: Ic.siswa,
          iconBg: "#f0fdf4",
          iconC: "#16a34a",
          meta: `Terdaftar di ${adminSekolah?.nama || "sekolah Anda"}`,
          metaC: "#16a34a",
        },
        {
          label: "Tunggakan SPP",
          value: rupiah(totalTunggakan),
          Icon: Ic.spp,
          iconBg: "#fef2f2",
          iconC: "#dc2626",
          meta: `${siswaBelumLunas} siswa belum lunas`,
          metaC: "#dc2626",
        },
        {
          label: "PPDB Pending",
          value: String(ppdbPending),
          Icon: Ic.ppdb,
          iconBg: "#fffbeb",
          iconC: "#d97706",
          meta: "Perlu diverifikasi",
          metaC: "#d97706",
        },
      ];

  return (
    <div className="ad-page">
      <div className="fu fu1">
        <div className="ad-ptitle">Dashboard</div>
        <div className="ad-psub">
          {isSA
            ? "Ringkasan seluruh unit sekolah"
            : `Ringkasan ${adminSekolah?.nama || "Sekolah Anda"}`}
          {" · "}Tahun Ajaran {tahunAjaran}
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
                <span style={{ color: s.iconC, display: "flex" }}>
                  <s.Icon />
                </span>
              </div>
            </div>
            <div className="ad-stat-meta" style={{ color: s.metaC }}>
              <Ic.trend />
              {s.meta}
            </div>
          </div>
        ))}
      </div>

      {/* Chart row */}
      <div className="ad-2col fu fu3 stats-mob">
        <div className="ad-card">
          <div className="ad-card-head">
            <div>
              <div className="ad-card-title">Pemasukan SPP per Bulan</div>
              <div className="ad-card-sub">
                TA {tahunAjaran}
                {isSA ? " · semua sekolah" : ` · ${adminSekolah?.nama || ""}`}
              </div>
            </div>
            <span
              style={{ fontSize: ".72rem", color: "#1a3a2a", fontWeight: 500 }}
            >
              {rupiah(pemasukanBulanIni)} bulan ini
            </span>
          </div>
          <div className="ad-card-body">
            <LineChart data={grafikData} />
          </div>
        </div>

        {isSA ? (
          <div className="ad-card">
            <div className="ad-card-head">
              <div>
                <div className="ad-card-title">Tunggakan per Sekolah</div>
                <div className="ad-card-sub">TA {tahunAjaran}</div>
              </div>
            </div>
            <div style={{ padding: "6px 0" }}>
              {sekolahStats.length === 0 && (
                <div className="ad-empty">Belum ada data sekolah.</div>
              )}
              {sekolahStats.map((s, i) => (
                <div
                  key={s.id}
                  style={{
                    padding: "10px 18px",
                    borderBottom:
                      i < sekolahStats.length - 1
                        ? "1px solid #f9fafb"
                        : "none",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 4,
                    }}
                  >
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 7 }}
                    >
                      <JBadge j={s.jenjang} />
                      <span style={{ fontSize: ".79rem", color: "#374151" }}>
                        {s.nama}
                      </span>
                    </div>
                    <span
                      style={{
                        fontSize: ".74rem",
                        color: "#dc2626",
                        fontWeight: 500,
                      }}
                    >
                      {rupiah(s.tunggakan)}
                    </span>
                  </div>
                  <div className="ad-prog">
                    <div
                      className="ad-prog-fill"
                      style={{
                        width: `${(s.tunggakan / maxTk) * 100}%`,
                        background: "#fca5a5",
                      }}
                    />
                  </div>
                  <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                    <span style={{ fontSize: ".62rem", color: "#9ca3af" }}>
                      {s.siswa_aktif} siswa aktif
                    </span>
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
            {topTunggakan.length === 0 ? (
              <div className="ad-empty">🎉 Tidak ada tunggakan.</div>
            ) : (
              <table className="ad-table">
                <tbody>
                  {topTunggakan.map((s, i) => (
                    <tr key={i}>
                      <td>
                        <div style={{ fontWeight: 500, fontSize: ".8rem" }}>
                          {s.nama}
                        </div>
                        <div style={{ fontSize: ".67rem", color: "#9ca3af" }}>
                          Kelas {s.kelas}
                        </div>
                      </td>
                      <td
                        className="td-r"
                        style={{
                          color: "#dc2626",
                          fontWeight: 500,
                          whiteSpace: "nowrap",
                          fontSize: ".8rem",
                        }}
                      >
                        {rupiahFull(s.tunggakan)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* SA: Ringkasan semua sekolah */}
      {isSA && (
        <div className="ad-card fu fu4" style={{ overflowX: "auto" }}>
          <div className="ad-card-head">
            <div>
              <div className="ad-card-title">Ringkasan Semua Sekolah</div>
              <div className="ad-card-sub">
                Data per unit · TA {tahunAjaran}
              </div>
            </div>
          </div>
          {sekolahStats.length === 0 ? (
            <div className="ad-empty">Belum ada data sekolah.</div>
          ) : (
            <table className="ad-table">
              <thead>
                <tr>
                  <th>Nama Sekolah</th>
                  <th>Jenjang</th>
                  <th className="td-r">Siswa Aktif</th>
                  <th className="td-r">PPDB Pending</th>
                </tr>
              </thead>
              <tbody>
                {sekolahStats.map((s) => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 500 }}>{s.nama}</td>
                    <td>
                      <JBadge j={s.jenjang} />
                    </td>
                    <td className="td-r td-m">{s.siswa_aktif}</td>
                    <td className="td-r">
                      {s.ppdb_pending > 0 ? (
                        <span className="badge b-warn">
                          {s.ppdb_pending} pending
                        </span>
                      ) : (
                        <span style={{ color: "#d1d5db" }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
                <tr style={{ background: "#fafafa" }}>
                  <td
                    colSpan={2}
                    style={{
                      fontSize: ".71rem",
                      color: "#9ca3af",
                      fontWeight: 500,
                      letterSpacing: ".05em",
                    }}
                  >
                    TOTAL
                  </td>
                  <td className="td-r" style={{ fontWeight: 600 }}>
                    {sekolahStats.reduce((s, x) => s + x.siswa_aktif, 0)}
                  </td>
                  <td
                    className="td-r"
                    style={{ fontWeight: 600, color: "#d97706" }}
                  >
                    {sekolahStats.reduce((s, x) => s + x.ppdb_pending, 0)}
                  </td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Page export ──────────────────────────────────────────────────────────────
export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isSuperAdmin, getAdminSession, logout } =
    useAdminAuth();

  if (!isAuthenticated()) {
    navigate("/admin", { replace: true });
    return null;
  }

  const session = getAdminSession();
  const admin = session
    ? { nama: session.nama, role: session.role, sekolah_id: session.sekolah_id }
    : { nama: "Admin", role: "admin_sekolah", sekolah_id: null };

  const isSA = isSuperAdmin();

  function handleLogout() {
    logout();
    navigate("/admin", { replace: true });
  }

  const { handleBackup, handleRestore } = useBackupRestore();

  return (
    <>
      <style>{css}</style>
      <AdminLayout
        admin={admin}
        onLogout={handleLogout}
        onBackup={isSA ? handleBackup : undefined}
        onRestore={isSA ? handleRestore : undefined}
      >
        <DashboardContent admin={admin} isSA={isSA} />
      </AdminLayout>
    </>
  );
}
