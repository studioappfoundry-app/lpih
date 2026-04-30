/**
 * tokenHelper.js — Token encode/decode untuk QR kartu siswa & nota pembayaran
 *
 * Semua token menggunakan btoa/atob (base64).
 * Ini adalah enkripsi V1 (tidak aman secara kriptografis),
 * cukup untuk obfuskasi URL pada aplikasi LocalStorage-only.
 *
 * Token Types:
 *   QR Token  : encode qr_token siswa → embed di URL kartu QR
 *   Nota Token: encode "siswa_id|history_spp_id|timestamp" → URL nota cetak
 */

// ─── QR Token ────────────────────────────────────────────────

/**
 * Encode qr_token siswa menjadi string base64 aman untuk URL.
 * URL yang dihasilkan: /portal-siswa?token=<encoded>
 *
 * @param {string} qrToken - nilai qr_token dari data siswa
 * @returns {string} encoded token (URL-safe base64)
 *
 * @example
 * encodeQRToken("token_xyz") // "dG9rZW5feHl6"
 */
export const encodeQRToken = (qrToken) => {
  try {
    return btoa(qrToken);
  } catch {
    console.error('[tokenHelper] encodeQRToken gagal:', qrToken);
    return '';
  }
};

/**
 * Decode token dari URL query param menjadi qr_token asli.
 *
 * @param {string} encodedToken - token dari URL ?token=...
 * @returns {string|null} qr_token asli, atau null jika decode gagal
 *
 * @example
 * decodeQRToken("dG9rZW5feHl6") // "token_xyz"
 */
export const decodeQRToken = (encodedToken) => {
  try {
    if (!encodedToken) return null;
    return atob(encodedToken);
  } catch {
    console.error('[tokenHelper] decodeQRToken gagal:', encodedToken);
    return null;
  }
};

/**
 * Generate qr_token baru yang unik untuk siswa.
 * Format: "qr_<timestamp>_<random>"
 * Dipanggil saat admin cetak kartu siswa pertama kali.
 *
 * @returns {string}
 *
 * @example
 * generateQRToken() // "qr_1745839200000_x7k2m"
 */
export const generateQRToken = () => {
  return `qr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
};

/**
 * Generate QR URL lengkap untuk kartu siswa.
 *
 * @param {string} qrToken - nilai qr_token dari data siswa
 * @param {string} baseUrl - base URL app (mis: "https://lpih-malinau.web.id")
 * @returns {string} URL lengkap
 *
 * @example
 * generateQRUrl("token_xyz", "https://lpih.id")
 * // "https://lpih.id/portal-siswa?token=dG9rZW5feHl6"
 */
export const generateQRUrl = (qrToken, baseUrl = window.location.origin) => {
  const encoded = encodeQRToken(qrToken);
  return `${baseUrl}/portal-siswa?token=${encoded}`;
};

// ─── Nota Token ──────────────────────────────────────────────

/**
 * Encode data nota pembayaran menjadi token URL.
 * Format payload: "siswa_id|history_spp_id|timestamp"
 *
 * @param {string} siswaId - id siswa
 * @param {string} historySppId - id history_spp
 * @returns {string} encoded token
 *
 * @example
 * encodeNotaToken("s1", "h5") // "czF8aDV8MTc0NTgz..."
 */
export const encodeNotaToken = (siswaId, historySppId) => {
  try {
    const payload = `${siswaId}|${historySppId}|${Date.now()}`;
    return btoa(payload);
  } catch {
    console.error('[tokenHelper] encodeNotaToken gagal');
    return '';
  }
};

/**
 * Decode token nota menjadi { siswa_id, history_spp_id, timestamp }.
 *
 * @param {string} encodedToken - token dari URL params
 * @returns {{ siswa_id: string, history_spp_id: string, timestamp: number } | null}
 *
 * @example
 * decodeNotaToken("czF8aDV8MTc0NTgz...")
 * // { siswa_id: "s1", history_spp_id: "h5", timestamp: 1745839200000 }
 */
export const decodeNotaToken = (encodedToken) => {
  try {
    if (!encodedToken) return null;
    const decoded = atob(encodedToken);
    const parts = decoded.split('|');
    if (parts.length < 2) return null;

    return {
      siswa_id: parts[0],
      history_spp_id: parts[1],
      timestamp: parts[2] ? parseInt(parts[2], 10) : null,
    };
  } catch {
    console.error('[tokenHelper] decodeNotaToken gagal:', encodedToken);
    return null;
  }
};

/**
 * Generate URL nota lengkap.
 *
 * @param {string} siswaId
 * @param {string} historySppId
 * @returns {string} URL nota: "/portal-siswa/nota/<token>"
 *
 * @example
 * generateNotaUrl("s1", "h5") // "/portal-siswa/nota/czF8aDV8..."
 */
export const generateNotaUrl = (siswaId, historySppId) => {
  const token = encodeNotaToken(siswaId, historySppId);
  return `/portal-siswa/nota/${token}`;
};

// ─── General Helpers ─────────────────────────────────────────

/**
 * Encode string sembarang ke base64.
 * @param {string} str
 * @returns {string}
 */
export const encode = (str) => {
  try {
    return btoa(encodeURIComponent(str));
  } catch {
    return '';
  }
};

/**
 * Decode base64 ke string sembarang.
 * @param {string} encoded
 * @returns {string|null}
 */
export const decode = (encoded) => {
  try {
    return decodeURIComponent(atob(encoded));
  } catch {
    return null;
  }
};

// ─── Default Export ──────────────────────────────────────────

export default {
  encodeQRToken,
  decodeQRToken,
  generateQRToken,
  generateQRUrl,
  encodeNotaToken,
  decodeNotaToken,
  generateNotaUrl,
  encode,
  decode,
};
