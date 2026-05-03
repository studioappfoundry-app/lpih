/**
 * useTagihan.js — Generate tagihan & compute status SPP
 *
 * Rules dari Blueprint:
 * - Generate tagihan: dari bulan input → Juni tahun ajaran
 * - Override nominal: hapus tagihan bulan perubahan–Juni, generate ulang
 * - history_spp TIDAK PERNAH disentuh saat override
 * - Status DIHITUNG DINAMIS — tidak disimpan sebagai field
 * - Tahun ajaran: Juli – Juni (12 bulan)
 *
 * Status rules:
 *   nominal = 0     → "Lunas" (bebas SPP)
 *   paid = 0        → "Belum Bayar"
 *   paid < nominal  → "Kurang"
 *   paid >= nominal → "Lunas"
 */

import { useCallback } from "react";
import useDB from "./useDB";
import {
  getBulanTahunAjaran,
  getBulanDariSampaiJuni,
  getBulanSekarang,
  getTanggalHariIni,
} from "../utils/formatters";

const useTagihan = () => {
  const db = useDB();

  // ─── Compute Status (Dynamic) ─────────────────────────────

  /**
   * Hitung total yang sudah dibayar untuk satu bulan dari history_spp.
   *
   * @param {string} siswaId
   * @param {string} bulan - "YYYY-MM"
   * @param {object[]} allHistory - semua history_spp siswa (opsional, untuk efisiensi)
   * @returns {number} total yang sudah dibayar
   */
  const getPaidAmount = useCallback(
    (siswaId, bulan, allHistory = null) => {
      const history =
        allHistory ?? db.findWhere("history_spp", { siswa_id: siswaId });
      let total = 0;
      for (const h of history) {
        for (const item of h.items || []) {
          if (item.bulan === bulan) {
            total += item.nominal || 0;
          }
        }
      }
      return total;
    },
    [db],
  );

  /**
   * Hitung status SPP satu bulan secara dinamis.
   *
   * @param {number} nominal - nominal tagihan bulan ini
   * @param {number} paid - total yang sudah dibayar
   * @returns {'Lunas'|'Kurang'|'Belum Bayar'}
   */
  const computeStatus = useCallback((nominal, paid) => {
    if (nominal === 0) return "Lunas"; // bebas SPP
    if (paid === 0) return "Belum Bayar";
    if (paid < nominal) return "Kurang";
    return "Lunas";
  }, []);

  /**
   * Ambil tagihan satu siswa lengkap dengan status dinamis.
   * Sudah include tagihan_arsip (tunggakan tahun sebelumnya).
   *
   * @param {string} siswaId
   * @param {string} tahunAjaran - "2026/2027"
   * @returns {object[]} array tagihan dengan field tambahan: paid, sisa, statusLabel
   */
  const getTagihanWithStatus = useCallback(
    (siswaId, tahunAjaran) => {
      // Ambil semua history untuk siswa ini (sekali, untuk efisiensi)
      const history = db.findWhere("history_spp", { siswa_id: siswaId });

      // Tagihan aktif tahun ajaran ini
      const tagihan = db
        .findWhere("tagihan", { siswa_id: siswaId })
        .filter((t) => t.tahun_ajaran === tahunAjaran)
        .sort((a, b) => a.bulan.localeCompare(b.bulan));

      // Tagihan arsip (tahun sebelumnya yang belum lunas)
      const arsip = db.findWhere("tagihan_arsip", { siswa_id: siswaId });

      const mapTagihan = (t) => {
        const paid = getPaidAmount(siswaId, t.bulan, history);
        const sisa = Math.max(0, t.nominal - paid);
        return {
          ...t,
          paid,
          sisa,
          statusLabel: computeStatus(t.nominal, paid),
        };
      };

      return {
        tagihan: tagihan.map(mapTagihan),
        arsip: arsip.map(mapTagihan),
      };
    },
    [db, getPaidAmount, computeStatus],
  );

  /**
   * Ambil tagihan outstanding (belum/kurang bayar) satu siswa.
   * Dipakai di form input pembayaran untuk menampilkan berapa yang perlu dibayar.
   *
   * @param {string} siswaId
   * @param {string} tahunAjaran
   * @returns {object[]} tagihan outstanding, urut bulan
   */
  const getTagihanOutstanding = useCallback(
    (siswaId, tahunAjaran) => {
      const { tagihan, arsip } = getTagihanWithStatus(siswaId, tahunAjaran);
      const semua = [...arsip, ...tagihan]; // arsip duluan (lebih lama)
      return semua.filter((t) => t.statusLabel !== "Lunas");
    },
    [getTagihanWithStatus],
  );

  /**
   * Hitung total tunggakan satu siswa.
   * @param {string} siswaId
   * @param {string} tahunAjaran
   * @returns {number}
   */
  const getTotalTunggakan = useCallback(
    (siswaId, tahunAjaran) => {
      const outstanding = getTagihanOutstanding(siswaId, tahunAjaran);
      return outstanding.reduce((sum, t) => sum + t.sisa, 0);
    },
    [getTagihanOutstanding],
  );

  // ─── Generate Tagihan ─────────────────────────────────────

  /**
   * Generate tagihan untuk satu siswa dari bulan tertentu sampai Juni.
   * Trigger: saat set/ubah nominal SPP siswa.
   *
   * @param {string} siswaId
   * @param {number} nominal
   * @param {string} tahunAjaran - "2026/2027"
   * @param {string|null} startBulan - mulai dari bulan ini (default: bulan ini)
   * @returns {{ success: boolean, count: number }}
   */
  const generateTagihan = useCallback(
    (siswaId, nominal, tahunAjaran, startBulan = null) => {
      const mulai = startBulan || getBulanSekarang();
      const bulanList = getBulanDariSampaiJuni(mulai, tahunAjaran);

      let count = 0;
      for (const bulan of bulanList) {
        // Cek apakah tagihan sudah ada untuk bulan ini
        const existing = db.findOne("tagihan", { siswa_id: siswaId, bulan });
        if (!existing) {
          db.insert("tagihan", {
            id: db.generateId("t"),
            siswa_id: siswaId,
            bulan,
            nominal,
            tahun_ajaran: tahunAjaran,
          });
          count++;
        }
      }

      return { success: true, count };
    },
    [db],
  );

  /**
   * Override nominal SPP satu siswa dari bulan tertentu.
   * - Hapus tagihan dari bulan perubahan → Juni
   * - Generate ulang dengan nominal baru
   * - history_spp TIDAK disentuh
   *
   * @param {string} siswaId
   * @param {number} nominalBaru
   * @param {string} tahunAjaran
   * @param {string} startBulan - mulai dari bulan ini
   * @returns {{ success: boolean, deleted: number, created: number }}
   */
  const overrideNominal = useCallback(
    (siswaId, nominalBaru, tahunAjaran, startBulan) => {
      // Selalu default ke bulan sekarang jika startBulan tidak diberikan
      const mulai = startBulan || getBulanSekarang();
      const bulanList = getBulanDariSampaiJuni(mulai, tahunAjaran);

      // Hapus tagihan dari mulai → Juni untuk siswa ini
      let deleted = 0;
      const semuaTagihan = db.findWhere("tagihan", {
        siswa_id: siswaId,
        tahun_ajaran: tahunAjaran,
      });
      for (const t of semuaTagihan) {
        if (bulanList.includes(t.bulan)) {
          db.remove("tagihan", t.id);
          deleted++;
        }
      }

      // Generate ulang dengan nominal baru
      let created = 0;
      for (const bulan of bulanList) {
        db.insert("tagihan", {
          id: db.generateId("t"),
          siswa_id: siswaId,
          bulan,
          nominal: nominalBaru,
          tahun_ajaran: tahunAjaran,
        });
        created++;
      }

      return { success: true, deleted, created };
    },
    [db],
  );

  /**
   * Set nominal bulk: terapkan nominal yang sama untuk semua siswa aktif di satu sekolah.
   *
   * @param {string} sekolahId
   * @param {number} nominal
   * @param {string} tahunAjaran
   * @param {string} startBulan
   * @returns {{ success: boolean, siswaCount: number }}
   */
  const setNominalBulk = useCallback(
    (sekolahId, nominal, tahunAjaran, startBulan) => {
      const siswaAktif = db.findWhere("siswa", {
        sekolah_id: sekolahId,
        status: "aktif",
      });

      for (const siswa of siswaAktif) {
        overrideNominal(siswa.id, nominal, tahunAjaran, startBulan);
      }

      return { success: true, siswaCount: siswaAktif.length };
    },
    [db, overrideNominal],
  );

  // ─── Tagihan Arsip ────────────────────────────────────────

  /**
   * Arsipkan tagihan siswa yang lulus/keluar.
   * Tagihan yang belum lunas dipindahkan ke tagihan_arsip.
   *
   * @param {string} siswaId
   * @param {string} tahunAjaran
   * @param {'tahun_sebelumnya'|'siswa_lulus'} kategori
   * @returns {{ success: boolean, count: number }}
   */
  const arsipkanTagihan = useCallback(
    (siswaId, tahunAjaran, kategori = "siswa_lulus") => {
      const history = db.findWhere("history_spp", { siswa_id: siswaId });
      const tagihan = db.findWhere("tagihan", {
        siswa_id: siswaId,
        tahun_ajaran: tahunAjaran,
      });

      let count = 0;
      for (const t of tagihan) {
        const paid = getPaidAmount(siswaId, t.bulan, history);
        if (paid < t.nominal) {
          // Belum lunas → pindah ke arsip
          db.insert("tagihan_arsip", {
            id: db.generateId("ta"),
            siswa_id: siswaId,
            bulan: t.bulan,
            nominal: t.nominal,
            tahun_ajaran: tahunAjaran,
            kategori,
          });
          count++;
        }
        db.remove("tagihan", t.id);
      }

      return { success: true, count };
    },
    [db, getPaidAmount],
  );

  // ─── Dashboard Stats ──────────────────────────────────────

  /**
   * Hitung total tunggakan SPP seluruh siswa di satu sekolah.
   * @param {string} sekolahId
   * @param {string} tahunAjaran
   * @returns {number}
   */
  const getTotalTunggakanSekolah = useCallback(
    (sekolahId, tahunAjaran) => {
      const siswa = db.findWhere("siswa", {
        sekolah_id: sekolahId,
        status: "aktif",
      });

      let total = 0;
      for (const s of siswa) {
        total += getTotalTunggakan(s.id, tahunAjaran);
      }
      return total;
    },
    [db, getTotalTunggakan],
  );

  /**
   * Hitung pemasukan SPP per bulan untuk grafik dashboard.
   * @param {string|null} sekolahId - null = semua sekolah (SA)
   * @param {string} tahunAjaran
   * @returns {{ bulan: string, total: number }[]} 12 bulan urut Juli–Juni
   */
  const getPemasukanPerBulan = useCallback(
    (sekolahId, tahunAjaran) => {
      const bulanList = getBulanTahunAjaran(tahunAjaran);
      const allHistory = db.getAll("history_spp");

      // Filter history berdasarkan sekolah jika bukan SA
      let filteredHistory = allHistory;
      if (sekolahId) {
        const siswaIds = db
          .findWhere("siswa", { sekolah_id: sekolahId })
          .map((s) => s.id);
        filteredHistory = allHistory.filter((h) =>
          siswaIds.includes(h.siswa_id),
        );
      }

      return bulanList.map((bulan) => {
        let total = 0;
        for (const h of filteredHistory) {
          for (const item of h.items || []) {
            if (item.bulan === bulan) {
              total += item.nominal || 0;
            }
          }
        }
        return { bulan, total };
      });
    },
    [db],
  );

  /**
   * Ambil top 5 siswa dengan tunggakan terbanyak di sekolah.
   * Dipakai di dashboard admin sekolah.
   *
   * @param {string} sekolahId
   * @param {string} tahunAjaran
   * @returns {object[]} max 5 siswa, urut tunggakan terbesar
   */
  const getTopTunggakan = useCallback(
    (sekolahId, tahunAjaran) => {
      const siswa = db.findWhere("siswa", {
        sekolah_id: sekolahId,
        status: "aktif",
      });

      const withTunggakan = siswa.map((s) => ({
        ...s,
        tunggakan: getTotalTunggakan(s.id, tahunAjaran),
      }));

      return withTunggakan
        .filter((s) => s.tunggakan > 0)
        .sort((a, b) => b.tunggakan - a.tunggakan)
        .slice(0, 5);
    },
    [db, getTotalTunggakan],
  );

  return {
    // Status & Query
    getPaidAmount,
    computeStatus,
    getTagihanWithStatus,
    getTagihanOutstanding,
    getTotalTunggakan,

    // Generate & Override
    generateTagihan,
    overrideNominal,
    setNominalBulk,

    // Arsip
    arsipkanTagihan,

    // Dashboard stats
    getTotalTunggakanSekolah,
    getPemasukanPerBulan,
    getTopTunggakan,
  };
};

export default useTagihan;
