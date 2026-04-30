/**
 * useAdminAuth.js — Session management untuk admin panel
 *
 * - Session disimpan di sessionStorage
 * - Durasi: 2 jam
 * - Auto-logout: interval check tiap 60 detik
 * - RBAC: superadmin vs admin_sekolah
 * - Password: hash sederhana (btoa) — V1, bukan production-grade
 */

import { useCallback } from 'react';
import useDB from './useDB';

const SESSION_KEY = 'admin_session';
const SESSION_DURATION = 2 * 60 * 60 * 1000; // 2 jam dalam ms

/**
 * Hash password sederhana (V1 — bukan kriptografi aman).
 * Cukup untuk LocalStorage-only app.
 * @param {string} password
 * @returns {string}
 */
export const hashPassword = (password) => {
  return btoa(encodeURIComponent(password + '_lpih_salt'));
};

const useAdminAuth = () => {
  const db = useDB();

  // ─── Session Helpers ─────────────────────────────────────

  /**
   * Baca session dari sessionStorage.
   * @returns {{ admin_id, role, sekolah_id, expired_at } | null}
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
   * Cek apakah session admin masih valid.
   * @returns {boolean}
   */
  const isAuthenticated = useCallback(() => {
    const session = getSession();
    if (!session) return false;
    return Date.now() < session.expired_at;
  }, [getSession]);

  /**
   * Buat session baru untuk admin.
   * @param {object} admin - data admin dari DB
   */
  const createSession = useCallback((admin) => {
    const session = {
      admin_id: admin.id,
      role: admin.role,
      sekolah_id: admin.sekolah_id ?? null,
      nama: admin.nama,
      expired_at: Date.now() + SESSION_DURATION,
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }, []);

  /**
   * Hapus session (logout admin).
   */
  const logout = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY);
  }, []);

  /**
   * Ambil data session admin aktif.
   * @returns {{ admin_id, role, sekolah_id, nama } | null}
   */
  const getAdminSession = useCallback(() => {
    const session = getSession();
    if (!session) return null;
    if (Date.now() >= session.expired_at) return null;
    return session;
  }, [getSession]);

  /**
   * Ambil data admin dari DB berdasarkan session.
   * @returns {object|null}
   */
  const getAdminFromSession = useCallback(() => {
    const session = getAdminSession();
    if (!session) return null;
    return db.getById('admin_user', session.admin_id);
  }, [getAdminSession, db]);

  // ─── Login ────────────────────────────────────────────────

  /**
   * Login admin dengan username + password.
   * @param {string} username
   * @param {string} password - plain text, akan di-hash di sini
   * @returns {{ success: boolean, error?: string, admin?: object }}
   */
  const login = useCallback(
    (username, password) => {
      if (!username || !password) {
        return { success: false, error: 'Username dan password wajib diisi.' };
      }

      const admin = db.findOne('admin_user', { username: username.trim() });

      if (!admin) {
        return { success: false, error: 'Username atau password salah.' };
      }

      const hashed = hashPassword(password);
      if (admin.password_hash !== hashed) {
        return { success: false, error: 'Username atau password salah.' };
      }

      createSession(admin);
      return { success: true, admin };
    },
    [db, createSession]
  );

  // ─── RBAC Helpers ─────────────────────────────────────────

  /**
   * Cek apakah admin adalah superadmin.
   * @returns {boolean}
   */
  const isSuperAdmin = useCallback(() => {
    const session = getAdminSession();
    return session?.role === 'superadmin';
  }, [getAdminSession]);

  /**
   * Cek apakah admin adalah admin sekolah.
   * @returns {boolean}
   */
  const isAdminSekolah = useCallback(() => {
    const session = getAdminSession();
    return session?.role === 'admin_sekolah';
  }, [getAdminSession]);

  /**
   * Cek apakah admin memiliki akses ke sekolah tertentu.
   * Superadmin selalu punya akses ke semua sekolah.
   * Admin sekolah hanya punya akses ke sekolahnya sendiri.
   *
   * @param {string} sekolah_id - id sekolah yang dicek
   * @returns {boolean}
   */
  const canAccessSekolah = useCallback(
    (sekolah_id) => {
      const session = getAdminSession();
      if (!session) return false;
      if (session.role === 'superadmin') return true;
      return session.sekolah_id === sekolah_id;
    },
    [getAdminSession]
  );

  /**
   * Guard untuk route SA-only.
   * Return true jika boleh akses, false jika harus redirect.
   * @returns {boolean}
   */
  const requireSuperAdmin = useCallback(() => {
    return isSuperAdmin();
  }, [isSuperAdmin]);

  /**
   * Ambil sekolah_id dari session (untuk filter data admin sekolah).
   * @returns {string|null}
   */
  const getSekolahId = useCallback(() => {
    const session = getAdminSession();
    return session?.sekolah_id ?? null;
  }, [getAdminSession]);

  /**
   * Ambil role dari session.
   * @returns {'superadmin'|'admin_sekolah'|null}
   */
  const getRole = useCallback(() => {
    const session = getAdminSession();
    return session?.role ?? null;
  }, [getAdminSession]);

  /**
   * Ambil nama admin dari session.
   * @returns {string|null}
   */
  const getAdminNama = useCallback(() => {
    const session = getAdminSession();
    return session?.nama ?? null;
  }, [getAdminSession]);

  /**
   * Ambil admin_id dari session.
   * @returns {string|null}
   */
  const getAdminId = useCallback(() => {
    const session = getAdminSession();
    return session?.admin_id ?? null;
  }, [getAdminSession]);

  /**
   * Ambil audit trail info dari session aktif.
   * Dipakai saat input pembayaran SPP.
   * @returns {{ input_oleh, input_nama, input_role } | null}
   */
  const getAuditTrail = useCallback(() => {
    const session = getAdminSession();
    if (!session) return null;
    return {
      input_oleh: session.admin_id,
      input_nama: session.nama,
      input_role: session.role,
    };
  }, [getAdminSession]);

  // ─── Auto Session Management ──────────────────────────────

  /**
   * Setup auto-logout interval (cek tiap 60 detik).
   * Panggil saat komponen admin mount.
   *
   * @param {Function} onExpire - callback saat session expired
   * @returns {Function} cleanup function
   */
  const startSessionWatcher = useCallback(
    (onExpire) => {
      const interval = setInterval(() => {
        if (!isAuthenticated()) {
          logout();
          if (onExpire) onExpire();
        }
      }, 60 * 1000); // 60 detik

      return () => clearInterval(interval);
    },
    [isAuthenticated, logout]
  );

  /**
   * Hitung sisa waktu session dalam menit.
   * @returns {number}
   */
  const getTimeRemaining = useCallback(() => {
    const session = getSession();
    if (!session) return 0;
    const remaining = session.expired_at - Date.now();
    return remaining > 0 ? Math.floor(remaining / 60000) : 0;
  }, [getSession]);

  return {
    // Auth state
    isAuthenticated,
    getSession,
    getAdminSession,
    getAdminFromSession,
    getTimeRemaining,

    // Login / Logout
    login,
    logout,
    createSession,

    // RBAC
    isSuperAdmin,
    isAdminSekolah,
    canAccessSekolah,
    requireSuperAdmin,

    // Session data shortcuts
    getAdminId,
    getAdminNama,
    getRole,
    getSekolahId,
    getAuditTrail,

    // Auto watcher
    startSessionWatcher,

    // Exposed for use in seedData
    hashPassword,
  };
};

export default useAdminAuth;
