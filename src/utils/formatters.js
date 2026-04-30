/**
 * formatters.js — Utility fungsi format tampilan
 *
 * - formatRupiah    : angka → "Rp 150.000"
 * - formatTanggal   : ISO date string → "21 April 2026"
 * - formatBulan     : "2026-04" → "April 2026"
 * - formatBulanPendek : "2026-04" → "Apr 2026"
 * - formatTanggalPendek : ISO date → "21 Apr 2026"
 * - parseBulan      : "April 2026" → "2026-04" (reverse)
 * - urutan bulan dalam tahun ajaran
 */

// ─── Rupiah ──────────────────────────────────────────────────

/**
 * Format angka menjadi string Rupiah.
 * @param {number} amount
 * @param {boolean} withSymbol - tampilkan "Rp" (default: true)
 * @returns {string} "Rp 150.000" atau "150.000"
 *
 * @example
 * formatRupiah(150000)        // "Rp 150.000"
 * formatRupiah(150000, false) // "150.000"
 * formatRupiah(0)             // "Rp 0"
 */
export const formatRupiah = (amount, withSymbol = true) => {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return withSymbol ? 'Rp 0' : '0';
  }

  const formatted = new Intl.NumberFormat('id-ID', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(amount));

  return withSymbol ? `Rp ${formatted}` : formatted;
};

// ─── Tanggal ─────────────────────────────────────────────────

/**
 * Format ISO date string ke format lokal Indonesia panjang.
 * @param {string} dateStr - ISO date string "2026-04-21" atau "2026-04-21T..."
 * @returns {string} "21 April 2026"
 *
 * @example
 * formatTanggal("2026-04-21") // "21 April 2026"
 */
export const formatTanggal = (dateStr) => {
  if (!dateStr) return '-';
  try {
    // Gunakan timezone-agnostic parsing untuk menghindari off-by-one
    const [year, month, day] = dateStr.split('T')[0].split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateStr;
  }
};

/**
 * Format ISO date string ke format lokal Indonesia pendek.
 * @param {string} dateStr
 * @returns {string} "21 Apr 2026"
 *
 * @example
 * formatTanggalPendek("2026-04-21") // "21 Apr 2026"
 */
export const formatTanggalPendek = (dateStr) => {
  if (!dateStr) return '-';
  try {
    const [year, month, day] = dateStr.split('T')[0].split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateStr;
  }
};

// ─── Bulan ───────────────────────────────────────────────────

const NAMA_BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const NAMA_BULAN_PENDEK = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

/**
 * Format key bulan ke nama bulan panjang.
 * @param {string} bulanKey - format "YYYY-MM", mis: "2026-04"
 * @returns {string} "April 2026"
 *
 * @example
 * formatBulan("2026-04") // "April 2026"
 */
export const formatBulan = (bulanKey) => {
  if (!bulanKey) return '-';
  try {
    const [year, month] = bulanKey.split('-').map(Number);
    return `${NAMA_BULAN[month - 1]} ${year}`;
  } catch {
    return bulanKey;
  }
};

/**
 * Format key bulan ke nama bulan pendek.
 * @param {string} bulanKey - format "YYYY-MM"
 * @returns {string} "Apr 2026"
 *
 * @example
 * formatBulanPendek("2026-04") // "Apr 2026"
 */
export const formatBulanPendek = (bulanKey) => {
  if (!bulanKey) return '-';
  try {
    const [year, month] = bulanKey.split('-').map(Number);
    return `${NAMA_BULAN_PENDEK[month - 1]} ${year}`;
  } catch {
    return bulanKey;
  }
};

/**
 * Ambil nama bulan saja (tanpa tahun).
 * @param {string} bulanKey - "2026-04"
 * @returns {string} "April"
 */
export const getNamaBulan = (bulanKey) => {
  if (!bulanKey) return '-';
  try {
    const [, month] = bulanKey.split('-').map(Number);
    return NAMA_BULAN[month - 1];
  } catch {
    return bulanKey;
  }
};

// ─── Bulan Helpers ───────────────────────────────────────────

/**
 * Generate list bulan dalam range tahun ajaran.
 * Tahun ajaran LPIH: Juli – Juni (12 bulan).
 *
 * @param {string} tahunAjaran - "2026/2027"
 * @returns {string[]} array bulan key: ["2026-07", "2026-08", ..., "2027-06"]
 *
 * @example
 * getBulanTahunAjaran("2026/2027")
 * // ["2026-07", "2026-08", ..., "2027-06"]
 */
export const getBulanTahunAjaran = (tahunAjaran) => {
  if (!tahunAjaran) return [];
  try {
    const [startYear] = tahunAjaran.split('/').map(Number);
    const months = [];

    // Juli – Desember (tahun pertama)
    for (let m = 7; m <= 12; m++) {
      months.push(`${startYear}-${String(m).padStart(2, '0')}`);
    }
    // Januari – Juni (tahun kedua)
    for (let m = 1; m <= 6; m++) {
      months.push(`${startYear + 1}-${String(m).padStart(2, '0')}`);
    }

    return months;
  } catch {
    return [];
  }
};

/**
 * Generate bulan dari bulan tertentu sampai Juni tahun ajaran.
 * Dipakai saat generate tagihan baru.
 *
 * @param {string} startBulan - "2026-09"
 * @param {string} tahunAjaran - "2026/2027"
 * @returns {string[]} array bulan key
 */
export const getBulanDariSampaiJuni = (startBulan, tahunAjaran) => {
  const semua = getBulanTahunAjaran(tahunAjaran);
  return semua.filter((b) => b >= startBulan);
};

/**
 * Dapatkan bulan saat ini sebagai key.
 * @returns {string} "2026-04"
 */
export const getBulanSekarang = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

/**
 * Dapatkan tanggal hari ini sebagai ISO string YYYY-MM-DD.
 * @returns {string} "2026-04-21"
 */
export const getTanggalHariIni = () => {
  const now = new Date();
  return now.toISOString().split('T')[0];
};

// ─── Number Helpers ─────────────────────────────────────────

/**
 * Parse input string Rupiah menjadi angka.
 * Handles: "150.000", "150000", "Rp 150.000"
 * @param {string} str
 * @returns {number}
 */
export const parseRupiah = (str) => {
  if (!str) return 0;
  const cleaned = String(str).replace(/[^0-9]/g, '');
  return parseInt(cleaned, 10) || 0;
};

// ─── Helper Foto Aset ─────────────────────────────────────────
/**
 * getFotoUrl — Resolve path foto dari nama file + folder aset.
 *
 * Semua komponen yang render foto sekolah/artikel/profil harus pakai
 * fungsi ini agar path konsisten dan mudah diubah.
 *
 * @param {string} filename  - nama file, mis: "foto-sekolah.jpg"
 * @param {string} folder    - subfolder di /assets:
 *   "artikel" | "logo" | "sekolah" | "template-kartu" |
 *   "kegiatan-yayasan" | "profil"
 * @returns {string}  URL relatif mis: "/assets/sekolah/foto-sekolah.jpg"
 *                    atau "" jika filename kosong
 */
export const getFotoUrl = (filename, folder) => {
  if (!filename) return "";
  // Jika sudah berupa URL penuh (http/https/blob/data), kembalikan apa adanya
  if (/^(https?:|blob:|data:)/.test(filename)) return filename;
  // Buang leading slash ganda jika ada
  const clean = filename.replace(/^\/+/, "");
  return `/assets/${folder}/${clean}`;
};

// ─── Export semua ────────────────────────────────────────────

export default {
  formatRupiah,
  formatTanggal,
  formatTanggalPendek,
  formatBulan,
  formatBulanPendek,
  getNamaBulan,
  getBulanTahunAjaran,
  getBulanDariSampaiJuni,
  getBulanSekarang,
  getTanggalHariIni,
  parseRupiah,
  getFotoUrl,
};
