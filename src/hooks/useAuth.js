/**
 * useAuth.js — Session management untuk portal siswa
 *
 * - Session disimpan di sessionStorage (bukan localStorage)
 * - Durasi: 10 menit sejak login / sejak refresh halaman
 * - Auto-logout: interval check tiap 30 detik
 * - Reset saat refresh: extend +10 menit saat window load
 * - Flow QR: decode btoa(qr_token) → lookup siswa
 * - Flow Manual: NISN + code → lookup siswa
 */

import { useCallback } from 'react';
import useDB from './useDB';

const SESSION_KEY = 'siswa_session';
const SESSION_DURATION = 10 * 60 * 1000; // 10 menit dalam ms

const useAuth = () => {
  const db = useDB();

  // ─── Session Helpers ─────────────────────────────────────

  /**
   * Baca session dari sessionStorage.
   * @returns {{ siswa_id: string, expired_at: number } | null}
   */
  const getSession = useCallback(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }, []);

  /**
   * Cek apakah session masih valid (belum expired).
   * @returns {boolean}
   */
  const isAuthenticated = useCallback(() => {
    const session = getSession();
    if (!session) return false;
    return Date.now() < session.expired_at;
  }, [getSession]);

  /**
   * Buat session baru untuk siswa.
   * @param {string} siswa_id
   */
  const createSession = useCallback((siswa_id) => {
    const session = {
      siswa_id,
      expired_at: Date.now() + SESSION_DURATION,
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }, []);

  /**
   * Perpanjang session +10 menit dari sekarang.
   * Dipanggil saat window 'load' event.
   */
  const extendSession = useCallback(() => {
    const session = getSession();
    if (!session) return;
    if (Date.now() >= session.expired_at) return; // sudah expired, jangan extend
    const updated = { ...session, expired_at: Date.now() + SESSION_DURATION };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(updated));
  }, [getSession]);

  /**
   * Hapus session (logout).
   */
  const logout = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY);
  }, []);

  /**
   * Ambil siswa_id dari session aktif.
   * @returns {string|null}
   */
  const getSessionSiswaId = useCallback(() => {
    const session = getSession();
    if (!session) return null;
    if (Date.now() >= session.expired_at) return null;
    return session.siswa_id;
  }, [getSession]);

  /**
   * Ambil data siswa dari session aktif.
   * @returns {object|null}
   */
  const getSiswaFromSession = useCallback(() => {
    const siswa_id = getSessionSiswaId();
    if (!siswa_id) return null;
    return db.getById('siswa', siswa_id);
  }, [getSessionSiswaId, db]);

  // ─── Login Flows ─────────────────────────────────────────

  /**
   * Login via QR token (dari URL query param).
   * URL format: /portal-siswa?token=<btoa(qr_token)>
   *
   * @param {string} encodedToken - nilai token dari query param (sudah di-btoa)
   * @returns {{ success: boolean, error?: string }}
   */
  const loginWithQR = useCallback(
    (encodedToken) => {
      try {
        // Decode btoa
        const qrToken = atob(encodedToken);

        // Cari siswa berdasarkan qr_token
        const siswa = db.findOne('siswa', { qr_token: qrToken });

        if (!siswa) {
          return { success: false, error: 'Kartu tidak dikenali. Hubungi admin.' };
        }

        // Blokir siswa non-aktif
        if (siswa.status !== 'aktif') {
          return { success: false, error: 'Akun tidak aktif. Hubungi admin.' };
        }

        // Cek qr_active
        if (!siswa.qr_active) {
          return { success: false, error: 'Kartu tidak aktif. Hubungi admin.' };
        }

        createSession(siswa.id);
        return { success: true, siswa };
      } catch {
        return { success: false, error: 'Token tidak valid.' };
      }
    },
    [db, createSession]
  );

  /**
   * Login via NISN + Kode manual.
   *
   * @param {string} nisn
   * @param {string} code - kode 4 karakter (mis: "8F3A")
   * @returns {{ success: boolean, error?: string }}
   */
  const loginManual = useCallback(
    (nisn, code) => {
      if (!nisn || !code) {
        return { success: false, error: 'NISN dan kode wajib diisi.' };
      }

      // Lookup siswa berdasarkan nisn + code
      const siswa = db.findOne('siswa', {
        nisn: nisn.trim(),
        code: code.trim().toUpperCase(),
      });

      if (!siswa) {
        return { success: false, error: 'NISN atau kode tidak valid.' };
      }

      // Blokir siswa non-aktif
      if (siswa.status !== 'aktif') {
        return { success: false, error: 'Akun tidak aktif. Hubungi admin.' };
      }

      createSession(siswa.id);
      return { success: true, siswa };
    },
    [db, createSession]
  );

  // ─── Auto Session Management ──────────────────────────────

  /**
   * Setup auto-logout interval (cek tiap 30 detik).
   * Panggil sekali saat komponen portal mount.
   * Return cleanup function untuk di-call saat unmount.
   *
   * @param {Function} onExpire - callback saat session expired (biasanya navigate ke login)
   * @returns {Function} cleanup function
   */
  const startSessionWatcher = useCallback(
    (onExpire) => {
      const interval = setInterval(() => {
        if (!isAuthenticated()) {
          logout();
          if (onExpire) onExpire();
        }
      }, 30 * 1000); // 30 detik

      return () => clearInterval(interval);
    },
    [isAuthenticated, logout]
  );

  /**
   * Setup window load listener untuk extend session.
   * Panggil sekali saat komponen portal mount.
   * Return cleanup function untuk di-call saat unmount.
   *
   * @returns {Function} cleanup function
   */
  const setupSessionExtend = useCallback(() => {
    const handler = () => extendSession();
    window.addEventListener('load', handler);
    return () => window.removeEventListener('load', handler);
  }, [extendSession]);

  /**
   * Hitung sisa waktu session dalam detik.
   * @returns {number} detik, 0 jika tidak ada session
   */
  const getTimeRemaining = useCallback(() => {
    const session = getSession();
    if (!session) return 0;
    const remaining = session.expired_at - Date.now();
    return remaining > 0 ? Math.floor(remaining / 1000) : 0;
  }, [getSession]);

  return {
    // State checks
    isAuthenticated,
    getSession,
    getSessionSiswaId,
    getSiswaFromSession,
    getTimeRemaining,

    // Login actions
    loginWithQR,
    loginManual,

    // Session management
    createSession,
    extendSession,
    logout,

    // Auto watchers
    startSessionWatcher,
    setupSessionExtend,
  };
};

export default useAuth;
