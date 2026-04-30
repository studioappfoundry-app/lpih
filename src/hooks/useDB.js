/**
 * useDB.js — CRUD wrapper LocalStorage
 * Satu-satunya cara akses LocalStorage di seluruh aplikasi.
 * Jangan akses localStorage langsung dari komponen manapun.
 *
 * Key conventions:
 *   sekolah, admin_user, siswa, tagihan, tagihan_arsip,
 *   history_spp, ppdb, testimoni, artikel, settings, syarat_pendaftaran
 */

const useDB = () => {
  // ─── Helpers ──────────────────────────────────────────────

  /**
   * Baca koleksi dari localStorage. Selalu return array.
   * @param {string} key - nama koleksi
   * @returns {Array}
   */
  const getAll = (key) => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  /**
   * Simpan koleksi ke localStorage.
   * @param {string} key - nama koleksi
   * @param {Array} data - array data
   */
  const setAll = (key, data) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.error(`[useDB] setAll error key="${key}":`, e);
    }
  };

  /**
   * Baca satu record berdasarkan id.
   * @param {string} key - nama koleksi
   * @param {string} id - id record
   * @returns {object|null}
   */
  const getById = (key, id) => {
    const list = getAll(key);
    return list.find((item) => item.id === id) ?? null;
  };

  /**
   * Cari record berdasarkan field-value.
   * @param {string} key - nama koleksi
   * @param {object} query - { field: value, ... }
   * @returns {Array}
   */
  const findWhere = (key, query) => {
    const list = getAll(key);
    return list.filter((item) =>
      Object.entries(query).every(([field, value]) => item[field] === value)
    );
  };

  /**
   * Cari satu record pertama berdasarkan field-value.
   * @param {string} key - nama koleksi
   * @param {object} query - { field: value, ... }
   * @returns {object|null}
   */
  const findOne = (key, query) => {
    return findWhere(key, query)[0] ?? null;
  };

  /**
   * Tambah record baru.
   * @param {string} key - nama koleksi
   * @param {object} item - data baru (wajib sudah punya field `id`)
   * @returns {object} item yang ditambahkan
   */
  const insert = (key, item) => {
    const list = getAll(key);
    list.push(item);
    setAll(key, list);
    return item;
  };

  /**
   * Update record berdasarkan id. Merge partial fields.
   * @param {string} key - nama koleksi
   * @param {string} id - id record
   * @param {object} updates - field-field yang diupdate
   * @returns {object|null} record setelah update, atau null jika tidak ditemukan
   */
  const update = (key, id, updates) => {
    const list = getAll(key);
    let updated = null;
    const newList = list.map((item) => {
      if (item.id === id) {
        updated = { ...item, ...updates };
        return updated;
      }
      return item;
    });
    if (updated) setAll(key, newList);
    return updated;
  };

  /**
   * Hapus record berdasarkan id.
   * @param {string} key - nama koleksi
   * @param {string} id - id record
   * @returns {boolean} true jika berhasil dihapus
   */
  const remove = (key, id) => {
    const list = getAll(key);
    const newList = list.filter((item) => item.id !== id);
    if (newList.length === list.length) return false;
    setAll(key, newList);
    return true;
  };

  /**
   * Hapus beberapa record sekaligus berdasarkan query.
   * @param {string} key - nama koleksi
   * @param {object} query - { field: value, ... }
   * @returns {number} jumlah record yang dihapus
   */
  const removeWhere = (key, query) => {
    const list = getAll(key);
    const newList = list.filter(
      (item) => !Object.entries(query).every(([field, value]) => item[field] === value)
    );
    const deletedCount = list.length - newList.length;
    setAll(key, newList);
    return deletedCount;
  };

  /**
   * Baca settings (object tunggal, bukan array).
   * @returns {object}
   */
  const getSettings = () => {
    try {
      const raw = localStorage.getItem('settings');
      if (!raw) return {};
      return JSON.parse(raw);
    } catch {
      return {};
    }
  };

  /**
   * Update settings (merge partial).
   * @param {object} updates
   * @returns {object} settings setelah update
   */
  const updateSettings = (updates) => {
    const current = getSettings();
    const newSettings = { ...current, ...updates };
    localStorage.setItem('settings', JSON.stringify(newSettings));
    return newSettings;
  };

  /**
   * Generate id unik sederhana.
   * Format: prefix + timestamp + random
   * @param {string} prefix - mis. "s", "adm", "t", "h"
   * @returns {string}
   */
  const generateId = (prefix = 'id') => {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  };

  /**
   * Backup seluruh LocalStorage ke JSON.
   * @returns {string} JSON string
   */
  const backupAll = () => {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      try {
        data[key] = JSON.parse(localStorage.getItem(key));
      } catch {
        data[key] = localStorage.getItem(key);
      }
    }
    return JSON.stringify(data, null, 2);
  };

  /**
   * Restore seluruh LocalStorage dari JSON backup.
   * @param {string} jsonStr - JSON string dari backupAll
   * @returns {boolean} true jika berhasil
   */
  const restoreAll = (jsonStr) => {
    try {
      const data = JSON.parse(jsonStr);
      localStorage.clear();
      Object.entries(data).forEach(([key, value]) => {
        localStorage.setItem(key, JSON.stringify(value));
      });
      return true;
    } catch (e) {
      console.error('[useDB] restoreAll error:', e);
      return false;
    }
  };

  return {
    getAll,
    setAll,
    getById,
    findWhere,
    findOne,
    insert,
    update,
    remove,
    removeWhere,
    getSettings,
    updateSettings,
    generateId,
    backupAll,
    restoreAll,
  };
};

export default useDB;
