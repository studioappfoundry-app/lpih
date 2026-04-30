/**
 * useSiswa.js — CRUD siswa + cetak kartu + reset kode
 *
 * Rules dari Blueprint:
 * - Tidak ada foto siswa di seluruh UI
 * - qr_token di-generate saat cetak kartu (bukan saat tambah siswa)
 * - qr_active → false saat reset kode
 * - Hapus siswa hanya jika belum ada history_spp
 * - Cetak kartu & reset kode: SA only (guard di UI, bukan di hook)
 * - RBAC filter: admin sekolah hanya lihat siswa sekolahnya
 */

import { useCallback } from 'react';
import useDB from './useDB';
import { generateQRToken } from '../utils/tokenHelper';
import { getTanggalHariIni } from '../utils/formatters';

/**
 * Generate kode 4 karakter alfanumerik uppercase.
 * Dipakai saat tambah siswa & reset kode.
 * @returns {string} mis: "8F3A"
 */
export const generateKodeSiswa = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // hindari karakter ambigu
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
};

const useSiswa = () => {
  const db = useDB();

  // ─── Read ─────────────────────────────────────────────────

  /**
   * Ambil semua siswa. Opsional filter berdasarkan sekolah_id.
   * @param {string|null} sekolahId - null = semua (SA), string = filter
   * @returns {object[]}
   */
  const getAllSiswa = useCallback(
    (sekolahId = null) => {
      const all = db.getAll('siswa');
      if (!sekolahId) return all;
      return all.filter((s) => s.sekolah_id === sekolahId);
    },
    [db]
  );

  /**
   * Ambil siswa aktif saja.
   * @param {string|null} sekolahId
   * @returns {object[]}
   */
  const getSiswaAktif = useCallback(
    (sekolahId = null) => {
      return getAllSiswa(sekolahId).filter((s) => s.status === 'aktif');
    },
    [getAllSiswa]
  );

  /**
   * Ambil satu siswa berdasarkan id.
   * @param {string} id
   * @returns {object|null}
   */
  const getSiswaById = useCallback(
    (id) => db.getById('siswa', id),
    [db]
  );

  /**
   * Cari siswa berdasarkan nama atau NISN (case-insensitive).
   * @param {string} query
   * @param {string|null} sekolahId
   * @returns {object[]}
   */
  const searchSiswa = useCallback(
    (query, sekolahId = null) => {
      const q = query.toLowerCase().trim();
      if (!q) return getAllSiswa(sekolahId);
      return getAllSiswa(sekolahId).filter(
        (s) =>
          s.nama.toLowerCase().includes(q) ||
          s.nisn.includes(q)
      );
    },
    [getAllSiswa]
  );

  // ─── Create ───────────────────────────────────────────────

  /**
   * Tambah siswa baru.
   * - qr_token dan qr_active TIDAK di-generate di sini
   * - Kode di-generate otomatis jika tidak disediakan
   *
   * @param {{ nama, nisn, kelas, sekolah_id, status?, code? }} data
   * @returns {{ success: boolean, siswa?: object, error?: string }}
   */
  const tambahSiswa = useCallback(
    (data) => {
      const { nama, nisn, kelas, sekolah_id } = data;

      if (!nama || !nisn || !kelas || !sekolah_id) {
        return { success: false, error: 'Nama, NISN, kelas, dan sekolah wajib diisi.' };
      }

      // Cek duplikat NISN
      const existing = db.findOne('siswa', { nisn: nisn.trim() });
      if (existing) {
        return { success: false, error: `NISN ${nisn} sudah terdaftar.` };
      }

      const siswa = {
        id: db.generateId('s'),
        nisn: nisn.trim(),
        code: data.code || generateKodeSiswa(),
        nama: nama.trim(),
        kelas: kelas.trim(),
        sekolah_id,
        qr_token: null,      // di-generate saat cetak kartu
        qr_active: false,
        status: data.status || 'aktif',
        created_at: getTanggalHariIni(),
      };

      db.insert('siswa', siswa);
      return { success: true, siswa };
    },
    [db]
  );

  // ─── Update ───────────────────────────────────────────────

  /**
   * Update data siswa (partial update).
   * @param {string} id
   * @param {object} updates - field yang diupdate
   * @returns {{ success: boolean, siswa?: object, error?: string }}
   */
  const updateSiswa = useCallback(
    (id, updates) => {
      // Cek duplikat NISN jika NISN diubah
      if (updates.nisn) {
        const existing = db.findOne('siswa', { nisn: updates.nisn.trim() });
        if (existing && existing.id !== id) {
          return { success: false, error: `NISN ${updates.nisn} sudah dipakai siswa lain.` };
        }
        updates.nisn = updates.nisn.trim();
      }

      const siswa = db.update('siswa', id, updates);
      if (!siswa) return { success: false, error: 'Siswa tidak ditemukan.' };
      return { success: true, siswa };
    },
    [db]
  );

  /**
   * Ubah status siswa (aktif/lulus/keluar).
   * @param {string} id
   * @param {'aktif'|'lulus'|'keluar'} status
   * @returns {{ success: boolean, error?: string }}
   */
  const ubahStatus = useCallback(
    (id, status) => {
      const valid = ['aktif', 'lulus', 'keluar'];
      if (!valid.includes(status)) {
        return { success: false, error: 'Status tidak valid.' };
      }
      const siswa = db.update('siswa', id, { status });
      if (!siswa) return { success: false, error: 'Siswa tidak ditemukan.' };
      return { success: true, siswa };
    },
    [db]
  );

  // ─── Delete ───────────────────────────────────────────────

  /**
   * Hapus siswa. Hanya boleh jika belum ada history_spp.
   * @param {string} id
   * @returns {{ success: boolean, error?: string }}
   */
  const hapusSiswa = useCallback(
    (id) => {
      const history = db.findWhere('history_spp', { siswa_id: id });
      if (history.length > 0) {
        return {
          success: false,
          error: 'Siswa tidak dapat dihapus karena sudah memiliki riwayat pembayaran.',
        };
      }

      // Hapus juga tagihan terkait
      db.removeWhere('tagihan', { siswa_id: id });
      db.removeWhere('tagihan_arsip', { siswa_id: id });

      const deleted = db.remove('siswa', id);
      if (!deleted) return { success: false, error: 'Siswa tidak ditemukan.' };
      return { success: true };
    },
    [db]
  );

  // ─── Cetak Kartu (SA Only) ────────────────────────────────

  /**
   * Generate qr_token baru untuk siswa dan set qr_active = true.
   * Dipanggil saat admin cetak kartu.
   * qr_token lama menjadi tidak valid otomatis (di-replace).
   *
   * @param {string} id - siswa_id
   * @returns {{ success: boolean, siswa?: object, qrToken?: string, error?: string }}
   */
  const generateQRSiswa = useCallback(
    (id) => {
      const siswa = db.getById('siswa', id);
      if (!siswa) return { success: false, error: 'Siswa tidak ditemukan.' };

      const qrToken = generateQRToken();
      const updated = db.update('siswa', id, {
        qr_token: qrToken,
        qr_active: true,
      });

      return { success: true, siswa: updated, qrToken };
    },
    [db]
  );

  /**
   * Generate QR untuk banyak siswa sekaligus (bulk cetak kartu).
   * @param {string[]} ids - array siswa_id
   * @returns {{ success: boolean, results: object[] }}
   */
  const generateQRBulk = useCallback(
    (ids) => {
      const results = ids.map((id) => {
        const result = generateQRSiswa(id);
        return { id, ...result };
      });
      return { success: true, results };
    },
    [generateQRSiswa]
  );

  // ─── Reset Kode (SA Only) ────────────────────────────────

  /**
   * Reset kode siswa dan nonaktifkan QR lama.
   * Dipakai jika kartu hilang / QR tidak berfungsi.
   *
   * @param {string} id - siswa_id
   * @returns {{ success: boolean, siswa?: object, newCode?: string, error?: string }}
   */
  const resetKodeSiswa = useCallback(
    (id) => {
      const siswa = db.getById('siswa', id);
      if (!siswa) return { success: false, error: 'Siswa tidak ditemukan.' };

      const newCode = generateKodeSiswa();
      const updated = db.update('siswa', id, {
        code: newCode,
        qr_active: false,   // kartu lama tidak bisa dipakai
        // qr_token tetap disimpan tapi qr_active=false → login QR akan ditolak
      });

      return { success: true, siswa: updated, newCode };
    },
    [db]
  );

  // ─── Stats ────────────────────────────────────────────────

  /**
   * Hitung jumlah siswa aktif per sekolah.
   * @param {string} sekolahId
   * @returns {number}
   */
  const countSiswaAktif = useCallback(
    (sekolahId) => {
      return db.findWhere('siswa', { sekolah_id: sekolahId, status: 'aktif' }).length;
    },
    [db]
  );

  /**
   * Ambil data lengkap siswa dengan info sekolahnya.
   * @param {string} id
   * @returns {{ siswa: object, sekolah: object|null } | null}
   */
  const getSiswaWithSekolah = useCallback(
    (id) => {
      const siswa = db.getById('siswa', id);
      if (!siswa) return null;
      const sekolah = db.getById('sekolah', siswa.sekolah_id);
      return { siswa, sekolah };
    },
    [db]
  );

  return {
    // Read
    getAllSiswa,
    getSiswaAktif,
    getSiswaById,
    searchSiswa,
    getSiswaWithSekolah,
    countSiswaAktif,

    // Write
    tambahSiswa,
    updateSiswa,
    ubahStatus,
    hapusSiswa,

    // QR & Kode (SA only — guard di UI)
    generateQRSiswa,
    generateQRBulk,
    resetKodeSiswa,

    // Utils exposed
    generateKodeSiswa,
  };
};

export default useSiswa;
