import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import useDB from "../../hooks/useDB";
import PortalNavbar from "../../components/portal/PortalNavbar";

// ── Format helpers ─────────────────────────────────────────────────────────────
function formatRupiah(n) {
  return "Rp " + Number(n).toLocaleString("id-ID");
}

function formatBulan(str) {
  const months = [
    "",
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];
  const [y, m] = str.split("-");
  return `${months[parseInt(m)]} ${y}`;
}

function formatTanggal(str) {
  const d = new Date(str);
  return d.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// ── Token generator untuk nota ─────────────────────────────────────────────────
function makeNotaToken(siswa_id, history_id) {
  const payload = `${siswa_id}|${history_id}|${Date.now()}`;
  return btoa(payload);
}

// ── SPP Engine ────────────────────────────────────────────────────────────────
function computeTagihanStatus(tagihan_list, history_spp_list, siswa_id) {
  const paid_map = {};
  for (const h of history_spp_list) {
    if (h.siswa_id !== siswa_id) continue;
    for (const item of h.items) {
      paid_map[item.bulan] = (paid_map[item.bulan] || 0) + item.nominal;
    }
  }
  return tagihan_list.map((t) => {
    const paid = paid_map[t.bulan] || 0;
    let status;
    if (t.nominal === 0) status = "lunas";
    else if (paid === 0) status = "belum";
    else if (paid < t.nominal) status = "kurang";
    else status = "lunas";
    return { ...t, terbayar: paid, status };
  });
}

// ── Status badge ───────────────────────────────────────────────────────────────
function StatusBadge({ status, size = "sm" }) {
  const map = {
    lunas: {
      bg: "bg-emerald-100",
      text: "text-emerald-800",
      border: "border-emerald-200",
      label: "Lunas",
    },
    kurang: {
      bg: "bg-amber-100",
      text: "text-amber-800",
      border: "border-amber-200",
      label: "Kurang Bayar",
    },
    belum: {
      bg: "bg-red-100",
      text: "text-red-800",
      border: "border-red-200",
      label: "Belum Bayar",
    },
  };
  const s = map[status] || map.belum;
  const pad = size === "lg" ? "px-4 py-1.5 text-sm" : "px-2.5 py-0.5 text-xs";
  return (
    <span
      className={`inline-block font-semibold rounded-full border ${s.bg} ${s.text} ${s.border} ${pad} whitespace-nowrap`}
    >
      {s.label}
    </span>
  );
}

// ── Session Timer ─────────────────────────────────────────────────────────────
function SessionTimer({ auth, onExpired }) {
  const [remaining, setRemaining] = useState(null);

  useEffect(() => {
    const update = () => {
      if (!auth.isAuthenticated()) {
        onExpired();
        return;
      }
      setRemaining(auth.getTimeRemaining());
    };
    update();
    const interval = setInterval(update, 30 * 1000);
    const tick = setInterval(() => {
      const r = auth.getTimeRemaining();
      if (r < 120) setRemaining(r);
    }, 1000);
    return () => {
      clearInterval(interval);
      clearInterval(tick);
    };
  }, [auth, onExpired]);

  useEffect(() => {
    return auth.setupSessionExtend();
  }, [auth]);

  if (!remaining || remaining > 120) return null;

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;

  return (
    <div className="fixed top-16 left-0 right-0 z-30 flex justify-center pointer-events-none">
      <div className="mt-2 flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-full px-4 py-1.5 shadow-lg pointer-events-auto">
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#d97706"
          strokeWidth="2.5"
        >
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
        <span className="text-xs font-semibold text-amber-700">
          Sesi berakhir dalam {mins}:{String(secs).padStart(2, "0")}
        </span>
        <button
          onClick={() => auth.extendSession()}
          className="text-xs text-amber-700 underline font-medium hover:text-amber-900"
        >
          Perpanjang
        </button>
      </div>
    </div>
  );
}

// ── Profil Card ────────────────────────────────────────────────────────────────
function ProfilCard({ siswa, sekolah }) {
  const jenjangColor =
    {
      TK: "bg-emerald-100 text-emerald-800 border-emerald-200",
      SD: "bg-sky-100 text-sky-800 border-sky-200",
      SMP: "bg-amber-100 text-amber-800 border-amber-200",
      SMA: "bg-violet-100 text-violet-800 border-violet-200",
    }[sekolah?.jenjang] || "bg-stone-100 text-stone-700 border-stone-200";

  return (
    <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
      <div className="h-1 bg-gradient-to-r from-emerald-700 to-emerald-900" />
      <div className="p-5 flex items-start gap-4">
        <div className="w-14 h-14 rounded-2xl bg-emerald-900 flex items-center justify-center text-xl font-bold text-white flex-shrink-0 shadow-lg shadow-emerald-900/20">
          {siswa?.nama
            ?.split(" ")
            .map((w) => w[0])
            .slice(0, 2)
            .join("")}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <h2 className="font-serif text-lg font-bold text-stone-900 leading-tight">
              {siswa?.nama}
            </h2>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full border flex-shrink-0 ${jenjangColor}`}
            >
              {sekolah?.jenjang}
            </span>
          </div>
          <p className="text-sm text-stone-500 mt-1">{sekolah?.nama}</p>
          <div className="flex gap-4 mt-3">
            <div>
              <p className="text-xs text-stone-400 uppercase tracking-wide font-medium">
                NISN
              </p>
              <p className="text-sm font-mono font-semibold text-stone-700">
                {siswa?.nisn}
              </p>
            </div>
            <div className="w-px bg-stone-100" />
            <div className="w-px bg-stone-100" />
            <div>
              <p className="text-xs text-stone-400 uppercase tracking-wide font-medium">
                Terdaftar
              </p>
              <p className="text-sm font-semibold text-stone-700">
                {siswa?.created_at}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Tab Tagihan SPP ────────────────────────────────────────────────────────────
function TabTagihan({ tagihan_computed, currentMonth }) {
  const totalTunggakan = tagihan_computed
    .filter((t) => t.status !== "lunas")
    .reduce((sum, t) => sum + (t.nominal - t.terbayar), 0);

  const currentTag = tagihan_computed.find((t) => t.bulan === currentMonth);

  return (
    <div className="space-y-5">
      {currentTag && (
        <div
          className={`p-5 rounded-2xl flex items-center justify-between gap-4 border ${
            currentTag.status === "lunas"
              ? "bg-emerald-50 border-emerald-100"
              : currentTag.status === "kurang"
                ? "bg-amber-50 border-amber-100"
                : "bg-red-50 border-red-100"
          }`}
        >
          <div>
            <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1">
              Status Bulan Ini
            </p>
            <p className="font-serif text-lg font-bold text-stone-900">
              {formatBulan(currentMonth)}
            </p>
            <p className="text-sm text-stone-500 mt-0.5">
              Nominal: {formatRupiah(currentTag.nominal)} · Terbayar:{" "}
              {formatRupiah(currentTag.terbayar)}
            </p>
          </div>
          <StatusBadge status={currentTag.status} size="lg" />
        </div>
      )}

      {totalTunggakan > 0 && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-100 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#dc2626"
              strokeWidth="2"
            >
              <path d="M12 8v4m0 4h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-red-800">
              Total Tunggakan
            </p>
            <p className="text-lg font-bold text-red-700 font-serif">
              {formatRupiah(totalTunggakan)}
            </p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-stone-50 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-stone-700">
            Semua Tagihan SPP
          </h3>
          <span className="text-xs text-stone-400">
            {tagihan_computed.length} bulan
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-stone-50/80">
                <th className="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-5 py-3">
                  Bulan
                </th>
                <th className="text-right text-xs font-semibold text-stone-400 uppercase tracking-wide px-4 py-3">
                  Nominal
                </th>
                <th className="text-right text-xs font-semibold text-stone-400 uppercase tracking-wide px-4 py-3">
                  Terbayar
                </th>
                <th className="text-center text-xs font-semibold text-stone-400 uppercase tracking-wide px-5 py-3">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-50">
              {tagihan_computed.map((t) => (
                <tr
                  key={t.id}
                  className={`hover:bg-stone-50/60 transition-colors ${t.bulan === currentMonth ? "bg-emerald-50/30" : ""}`}
                >
                  <td className="px-5 py-3.5 font-medium text-stone-700">
                    <span>{formatBulan(t.bulan)}</span>
                    {t.bulan === currentMonth && (
                      <span className="ml-2 text-xs text-emerald-600 font-semibold">
                        · Ini
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right text-stone-600 font-mono text-xs">
                    {formatRupiah(t.nominal)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs">
                    <span
                      className={
                        t.terbayar > 0
                          ? "text-emerald-700 font-semibold"
                          : "text-stone-300"
                      }
                    >
                      {formatRupiah(t.terbayar)}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <StatusBadge status={t.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Tab Riwayat Bayar ─────────────────────────────────────────────────────────
function TabRiwayat({ history_spp, siswa_id, onNotaClick }) {
  const riwayat = [...history_spp]
    .filter((h) => h.siswa_id === siswa_id)
    .sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

  if (riwayat.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-14 h-14 rounded-2xl bg-stone-100 mx-auto mb-4 flex items-center justify-center">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#a8a29e"
            strokeWidth="1.5"
          >
            <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z" />
          </svg>
        </div>
        <p className="text-stone-500 font-medium">
          Belum ada riwayat pembayaran
        </p>
        <p className="text-sm text-stone-400 mt-1">
          Riwayat akan muncul setelah ada transaksi
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {riwayat.map((h) => (
        <button
          key={h.id}
          onClick={() => onNotaClick(h)}
          className="w-full text-left bg-white rounded-2xl border border-stone-100 shadow-sm hover:border-emerald-200 hover:shadow-md transition-all duration-200 overflow-hidden group"
        >
          <div className="p-5 flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 group-hover:bg-emerald-100 flex items-center justify-center flex-shrink-0 transition-colors">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#065f46"
                strokeWidth="2"
              >
                <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-stone-800">
                  {formatTanggal(h.tanggal)}
                </p>
                <svg
                  className="w-4 h-4 text-stone-300 group-hover:text-emerald-600 transition-colors flex-shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {h.items.map((item, i) => (
                  <span
                    key={i}
                    className="text-xs bg-stone-50 border border-stone-100 text-stone-600 px-2.5 py-0.5 rounded-full font-medium"
                  >
                    {formatBulan(item.bulan)}: {formatRupiah(item.nominal)}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="px-5 py-3 bg-stone-50/60 border-t border-stone-50 flex items-center justify-between">
            <span className="text-xs text-stone-400 font-medium">
              {h.items.length} item pembayaran · Klik untuk lihat nota
            </span>
            <span className="font-serif text-base font-bold text-emerald-800">
              {formatRupiah(h.total)}
            </span>
          </div>
        </button>
      ))}
    </div>
  );
}

// ── FAB WhatsApp ───────────────────────────────────────────────────────────────
function WhatsAppFAB({ no_wa, nama_siswa }) {
  if (!no_wa) return null;
  const msg = encodeURIComponent(
    `Halo Admin, saya ${nama_siswa} ingin menanyakan tentang pembayaran SPP.`,
  );
  return (
    <a
      href={`https://wa.me/${no_wa}?text=${msg}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl bg-green-500 hover:bg-green-600 shadow-xl shadow-green-500/40 hover:shadow-green-500/60 flex items-center justify-center transition-all duration-200 hover:-translate-y-1 hover:scale-105 group"
      title="Hubungi Admin via WhatsApp"
    >
      <svg width="26" height="26" viewBox="0 0 24 24" fill="white">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
      </svg>
      <span className="absolute right-full mr-3 bg-stone-900 text-white text-xs font-medium px-3 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        Hubungi Admin
      </span>
    </a>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function PortalHomePage() {
  const navigate = useNavigate();
  const auth = useAuth();
  const db = useDB();

  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState("tagihan");
  const [loading, setLoading] = useState(true);

  const currentMonth = new Date().toISOString().slice(0, 7);

  const handleLogout = useCallback(() => {
    auth.logout();
    navigate("/portal-siswa", { replace: true });
  }, [auth, navigate]);

  const handleExpired = useCallback(() => {
    auth.logout();
    navigate("/portal-siswa", { replace: true });
  }, [auth, navigate]);

  useEffect(() => {
    // Guard: cek session
    if (!auth.isAuthenticated()) {
      navigate("/portal-siswa", { replace: true });
      return;
    }

    auth.extendSession();

    const siswa_id = auth.getSessionSiswaId();
    const siswa = db.getById("siswa", siswa_id);

    if (!siswa) {
      handleLogout();
      return;
    }

    const sekolah = db.findOne("sekolah", { id: siswa.sekolah_id });
    const tagihanAll = db
      .findWhere("tagihan", { siswa_id: siswa.id })
      .sort((a, b) => a.bulan.localeCompare(b.bulan));
    const historyAll = db.getAll("history_spp");
    const tagihan_computed = computeTagihanStatus(
      tagihanAll,
      historyAll,
      siswa.id,
    );

    setData({ siswa, sekolah, tagihan_computed, history_spp: historyAll });
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-watcher session
  useEffect(() => {
    if (!data) return;
    return auth.startSessionWatcher(handleExpired);
  }, [auth, data, handleExpired]);

  function handleNotaClick(history) {
    const siswa_id = auth.getSessionSiswaId();
    if (!siswa_id) {
      handleLogout();
      return;
    }
    const token = makeNotaToken(siswa_id, history.id);
    navigate(`/portal-siswa/nota/${token}`);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-emerald-900 mx-auto mb-4 flex items-center justify-center">
            <svg
              className="animate-spin"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2.5"
            >
              <path d="M21 12a9 9 0 1 1-6.219-8.56" strokeLinecap="round" />
            </svg>
          </div>
          <p className="text-stone-500 text-sm font-medium">
            Memuat data siswa…
          </p>
        </div>
      </div>
    );
  }

  const { siswa, sekolah, tagihan_computed, history_spp } = data;

  const tabs = [
    {
      id: "tagihan",
      label: "Tagihan SPP",
      icon: (
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      ),
    },
    {
      id: "riwayat",
      label: "Riwayat Bayar",
      icon: (
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z" />
        </svg>
      ),
      badge: history_spp.filter((h) => h.siswa_id === siswa.id).length || null,
    },
  ];

  return (
    <div className="min-h-screen bg-stone-50">
      <PortalNavbar siswa={siswa} onLogout={handleLogout} />
      <SessionTimer auth={auth} onExpired={handleExpired} />

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-5">
        <ProfilCard siswa={siswa} sekolah={sekolah} />

        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
          <div className="flex border-b border-stone-100">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-4 text-sm font-semibold transition-all relative ${
                  activeTab === tab.id
                    ? "text-emerald-800"
                    : "text-stone-400 hover:text-stone-600"
                }`}
              >
                {tab.icon}
                {tab.label}
                {tab.badge && (
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center justify-center">
                    {tab.badge}
                  </span>
                )}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-emerald-700 rounded-full" />
                )}
              </button>
            ))}
          </div>

          <div className="p-5">
            {activeTab === "tagihan" && (
              <TabTagihan
                tagihan_computed={tagihan_computed}
                currentMonth={currentMonth}
              />
            )}
            {activeTab === "riwayat" && (
              <TabRiwayat
                history_spp={history_spp}
                siswa_id={siswa.id}
                onNotaClick={handleNotaClick}
              />
            )}
          </div>
        </div>

        <p className="text-center text-xs text-stone-400 pb-4">
          Data ditampilkan dari sistem lokal LPIH Malinau · Untuk pertanyaan,
          hubungi admin sekolah
        </p>
      </main>

      <WhatsAppFAB no_wa={sekolah?.no_admin_wa} nama_siswa={siswa?.nama} />
    </div>
  );
}
