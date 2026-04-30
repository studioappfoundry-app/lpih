/**
 * useHistorySPP.js — Riwayat pembayaran SPP (immutable + audit trail)
 *
 * Rules dari Blueprint (WAJIB):
 * - history_spp bersifat IMMUTABLE — tidak pernah diedit/dihapus oleh siapapun
 * - Tidak ada fungsi delete/update di hook ini
 * - Setiap record wajib punya audit trail: input_oleh, input_nama, input_role
 * - Source of Truth untuk compute status pembayaran
 */

import { useCallback } from 'react';
import useDB from './useDB';
import { getTanggalHariIni } from '../utils/formatters';

const useHistorySPP = () => {
  const db = useDB();

  // ─── Read ─────────────────────────────────────────────────

  /**
   * Ambil semua history_spp satu siswa, urut tanggal terbaru dulu.
   * @param {string} siswaId
   * @returns {object[]}
   */
  const getHistoryBySiswa = useCallback(
    (siswaId) => {
      return db
        .findWhere('history_spp', { siswa_id: siswaId })
        .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
    },
    [db]
  );

  /**
   * Ambil semua history_spp, opsional filter sekolah.
   * Untuk tab Riwayat di AdminSPP.
   *
   * @param {string|null} sekolahId - null = semua (SA)
   * @returns {object[]} history_spp dengan info siswa+sekolah di-embed
   */
  const getAllHistory = useCallback(
    (sekolahId = null) => {
      const allHistory = db.getAll('history_spp');
      const allSiswa = db.getAll('siswa');
      const allSekolah = db.getAll('sekolah');

      // Buat lookup map untuk performa
      const siswaMap = Object.fromEntries(allSiswa.map((s) => [s.id, s]));
      const sekolahMap = Object.fromEntries(allSekolah.map((s) => [s.id, s]));

      let result = allHistory.map((h) => {
        const siswa = siswaMap[h.siswa_id] || null;
        const sekolah = siswa ? sekolahMap[siswa.sekolah_id] || null : null;
        return {
          ...h,
          siswa_nama: siswa?.nama || '(Siswa Dihapus)',
          siswa_nisn: siswa?.nisn || '-',
          sekolah_id: siswa?.sekolah_id || null,
          sekolah_nama: sekolah?.nama || '-',
        };
      });

      // Filter sekolah jika admin sekolah
      if (sekolahId) {
        result = result.filter((h) => h.sekolah_id === sekolahId);
      }

      // Urut terbaru dulu
      return result.sort((a, b) => b.tanggal.localeCompare(a.tanggal));
    },
    [db]
  );

  /**
   * Ambil satu history_spp berdasarkan id.
   * Dipakai di PortalNota untuk decode token nota.
   *
   * @param {string} id
   * @returns {object|null}
   */
  const getHistoryById = useCallback(
    (id) => db.getById('history_spp', id),
    [db]
  );

  /**
   * Filter history berdasarkan admin yang input (untuk audit).
   * @param {string} adminId
   * @param {string|null} sekolahId
   * @returns {object[]}
   */
  const getHistoryByAdmin = useCallback(
    (adminId, sekolahId = null) => {
      return getAllHistory(sekolahId).filter((h) => h.input_oleh === adminId);
    },
    [getAllHistory]
  );

  // ─── Create (satu-satunya write operation yang diizinkan) ─

  /**
   * Simpan record pembayaran baru ke history_spp.
   * Dipanggil hanya dari useSPP.distributePayment.
   *
   * @param {{
   *   siswa_id: string,
   *   tanggal: string,
   *   items: { bulan: string, nominal: number }[],
   *   total: number,
   *   input_oleh: string,
   *   input_nama: string,
   *   input_role: string,
   * }} data
   * @returns {{ success: boolean, history?: object, error?: string }}
   */
  const simpanHistory = useCallback(
    (data) => {
      const { siswa_id, items, total, input_oleh, input_nama, input_role } = data;

      if (!siswa_id || !items || !items.length || !input_oleh) {
        return { success: false, error: 'Data history tidak lengkap.' };
      }

      if (total <= 0) {
        return { success: false, error: 'Total pembayaran harus lebih dari 0.' };
      }

      // Validasi audit trail wajib
      if (!input_nama || !input_role) {
        return { success: false, error: 'Audit trail (nama & role admin) wajib diisi.' };
      }

      const history = {
        id: db.generateId('h'),
        siswa_id,
        tanggal: data.tanggal || getTanggalHariIni(),
        items,
        total,
        input_oleh,
        input_nama,
        input_role,
      };

      db.insert('history_spp', history);
      return { success: true, history };
    },
    [db]
  );

  // ─── Stats ────────────────────────────────────────────────

  /**
   * Hitung total pemasukan dari history_spp untuk satu sekolah di satu bulan.
   * @param {string} sekolahId
   * @param {string} bulan - "YYYY-MM"
   * @returns {number}
   */
  const getPemasukanBulan = useCallback(
    (sekolahId, bulan) => {
      const siswaIds = db
        .findWhere('siswa', { sekolah_id: sekolahId })
        .map((s) => s.id);

      const allHistory = db.getAll('history_spp');
      let total = 0;

      for (const h of allHistory) {
        if (!siswaIds.includes(h.siswa_id)) continue;
        for (const item of h.items || []) {
          if (item.bulan === bulan) {
            total += item.nominal || 0;
          }
        }
      }

      return total;
    },
    [db]
  );

  /**
   * Hitung total pemasukan global (semua sekolah) dalam satu bulan.
   * @param {string} bulan - "YYYY-MM"
   * @returns {number}
   */
  const getPemasukanBulanGlobal = useCallback(
    (bulan) => {
      const allHistory = db.getAll('history_spp');
      let total = 0;
      for (const h of allHistory) {
        for (const item of h.items || []) {
          if (item.bulan === bulan) {
            total += item.nominal || 0;
          }
        }
      }
      return total;
    },
    [db]
  );

  return {
    // Read
    getHistoryBySiswa,
    getAllHistory,
    getHistoryById,
    getHistoryByAdmin,

    // Write (satu-satunya)
    simpanHistory,

    // Stats
    getPemasukanBulan,
    getPemasukanBulanGlobal,

    // ⚠️ TIDAK ADA update/delete — history bersifat immutable
  };
};

export default useHistorySPP;
