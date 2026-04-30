/**
 * exportHelper.js — Export Excel (SheetJS) + Backup/Restore JSON
 *
 * Exports:
 *   exportExcelSPP         — rekap SPP per siswa/sekolah
 *   exportExcelRiwayat     — riwayat pembayaran
 *   exportExcelPPDB        — data pendaftar PPDB
 *   exportExcelSiswa       — daftar siswa
 *   backupLocalStorage     — download seluruh DB sebagai JSON
 *   restoreLocalStorage    — restore DB dari file JSON
 *
 * Dependency: SheetJS (xlsx)
 *   npm install xlsx
 *   atau CDN: https://cdn.sheetjs.com/xlsx-latest/package/dist/xlsx.full.min.js
 */

// ─── SheetJS loader ──────────────────────────────────────────

/**
 * Lazy-load SheetJS. Coba import npm dulu, fallback ke window.XLSX (CDN).
 * @returns {Promise<object>} XLSX module
 */
async function getXLSX() {
  try {
    return await import('xlsx');
  } catch {
    if (window.XLSX) return window.XLSX;
    throw new Error(
      'SheetJS tidak tersedia. Install: npm install xlsx atau tambahkan CDN.'
    );
  }
}

// ─── Core: build & download workbook ─────────────────────────

/**
 * Build workbook dengan satu atau lebih sheet dan trigger download.
 *
 * @param {{
 *   filename: string,
 *   sheets: Array<{ name: string, data: object[] }>
 * }} params
 * @returns {Promise<void>}
 */
async function downloadWorkbook({ filename, sheets }) {
  const XLSX = await getXLSX();
  const wb = XLSX.utils.book_new();

  for (const { name, data } of sheets) {
    if (!data || data.length === 0) {
      // Sheet kosong tetap dibuat agar tidak bingung
      const ws = XLSX.utils.aoa_to_sheet([['(Tidak ada data)']]);
      XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31));
      continue;
    }
    const ws = XLSX.utils.json_to_sheet(data);

    // Auto column width
    const colWidths = Object.keys(data[0]).map((key) => ({
      wch: Math.max(
        key.length,
        ...data.slice(0, 50).map((row) => String(row[key] ?? '').length)
      ) + 2,
    }));
    ws['!cols'] = colWidths;

    XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31)); // Excel max 31 chars
  }

  XLSX.writeFile(wb, filename.endsWith('.xlsx') ? filename : filename + '.xlsx');
}

// ─── Formatter helpers (tidak import dari formatters.js untuk
//     menghindari circular dependency di skenario standalone) ──

const NAMA_BULAN = [
  'Januari','Februari','Maret','April','Mei','Juni',
  'Juli','Agustus','September','Oktober','November','Desember',
];

function fmtBulan(key) {
  if (!key) return '-';
  const [yr, mo] = key.split('-');
  return `${NAMA_BULAN[+mo - 1]} ${yr}`;
}

function fmtRupiah(n) {
  return Number(n || 0).toLocaleString('id-ID');
}

function fmtTgl(str) {
  if (!str) return '-';
  const [yr, mo, d] = str.split('-');
  return `${d}/${mo}/${yr}`;
}

// ─── Export SPP ───────────────────────────────────────────────

/**
 * Export rekap SPP per siswa per bulan ke Excel.
 * Data diambil dari useSPP.getDataExcel().
 *
 * @param {object[]} rows - dari useSPP.getDataExcel()
 * @param {string} tahunAjaran - "2026/2027"
 * @param {string|null} namaSekolah - null = semua
 * @returns {Promise<void>}
 */
export async function exportExcelSPP(rows, tahunAjaran, namaSekolah = null) {
  const label = namaSekolah ? namaSekolah.replace(/\s+/g, '_') : 'Semua_Sekolah';
  const filename = `Rekap_SPP_${label}_${tahunAjaran.replace('/', '-')}.xlsx`;

  // Tambah summary sheet
  const summary = buildSPPSummary(rows);

  await downloadWorkbook({
    filename,
    sheets: [
      { name: 'Rekap SPP', data: rows },
      { name: 'Ringkasan', data: summary },
    ],
  });
}

/**
 * Buat ringkasan dari rows rekap SPP.
 * @param {object[]} rows
 * @returns {object[]}
 */
function buildSPPSummary(rows) {
  // Group by sekolah + status
  const map = {};
  for (const r of rows) {
    const key = r['Sekolah'] || 'Unknown';
    if (!map[key]) map[key] = { lunas: 0, kurang: 0, belumBayar: 0, total: 0 };
    if (r['Status'] === 'Lunas') map[key].lunas++;
    else if (r['Status'] === 'Kurang') map[key].kurang++;
    else map[key].belumBayar++;
    map[key].total++;
  }

  return Object.entries(map).map(([sekolah, val]) => ({
    'Sekolah': sekolah,
    'Total Tagihan': val.total,
    'Lunas': val.lunas,
    'Kurang Bayar': val.kurang,
    'Belum Bayar': val.belumBayar,
    'Persentase Lunas': val.total > 0 ? `${Math.round((val.lunas / val.total) * 100)}%` : '0%',
  }));
}

// ─── Export Riwayat Pembayaran ────────────────────────────────

/**
 * Export riwayat pembayaran SPP ke Excel.
 * Data diambil dari useSPP.getDataExcelRiwayat().
 *
 * @param {object[]} rows - dari useSPP.getDataExcelRiwayat()
 * @param {string|null} namaSekolah
 * @returns {Promise<void>}
 */
export async function exportExcelRiwayat(rows, namaSekolah = null) {
  const label = namaSekolah ? namaSekolah.replace(/\s+/g, '_') : 'Semua_Sekolah';
  const tgl = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const filename = `Riwayat_Pembayaran_${label}_${tgl}.xlsx`;

  await downloadWorkbook({
    filename,
    sheets: [{ name: 'Riwayat Pembayaran', data: rows }],
  });
}

// ─── Export PPDB ──────────────────────────────────────────────

/**
 * Export data pendaftar PPDB ke Excel.
 *
 * @param {object[]} ppdbList - array data ppdb dari DB
 * @param {object[]} sekolahList - untuk lookup nama sekolah
 * @param {string|null} filterStatus - 'pending'|'diterima'|'ditolak'|null
 * @returns {Promise<void>}
 */
export async function exportExcelPPDB(ppdbList, sekolahList, filterStatus = null) {
  const sekolahMap = Object.fromEntries(sekolahList.map((s) => [s.id, s]));

  let data = ppdbList;
  if (filterStatus) data = data.filter((p) => p.status === filterStatus);

  // Sort: pending dulu, lalu diterima, ditolak
  const statusOrder = { pending: 0, diterima: 1, ditolak: 2 };
  data = [...data].sort((a, b) => (statusOrder[a.status] ?? 9) - (statusOrder[b.status] ?? 9));

  const rows = data.map((p) => {
    const sekolah = sekolahMap[p.sekolah_id];
    return {
      'Tgl Daftar': fmtTgl(p.created_at),
      'Nama Lengkap': p.nama_lengkap,
      'Jenis Kelamin': p.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan',
      'Tgl Lahir': fmtTgl(p.tgl_lahir),
      'Kota Lahir': p.kota_lahir || '-',
      'Alamat': p.alamat || '-',
      'Nama Ayah': p.nama_ayah || '-',
      'Nama Ibu': p.nama_ibu || '-',
      'No. WhatsApp': p.no_wa || '-',
      'Pekerjaan Orang Tua': p.pekerjaan_ortu || '-',
      'Jenjang': p.jenjang || '-',
      'Sekolah Tujuan': sekolah?.nama || '-',
      'Status': p.status?.charAt(0).toUpperCase() + p.status?.slice(1) || '-',
    };
  });

  const statusLabel = filterStatus || 'Semua';
  const tgl = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const filename = `Data_PPDB_${statusLabel}_${tgl}.xlsx`;

  await downloadWorkbook({
    filename,
    sheets: [{ name: 'Data PPDB', data: rows }],
  });
}

// ─── Export Daftar Siswa ──────────────────────────────────────

/**
 * Export daftar siswa ke Excel.
 *
 * @param {object[]} siswaList
 * @param {object[]} sekolahList
 * @param {string|null} filterSekolahId
 * @returns {Promise<void>}
 */
export async function exportExcelSiswa(siswaList, sekolahList, filterSekolahId = null) {
  const sekolahMap = Object.fromEntries(sekolahList.map((s) => [s.id, s]));

  let data = siswaList;
  if (filterSekolahId) data = data.filter((s) => s.sekolah_id === filterSekolahId);

  const rows = data.map((s) => {
    const sekolah = sekolahMap[s.sekolah_id];
    return {
      'NISN': s.nisn,
      'Nama Siswa': s.nama,
      'Kelas': s.kelas,
      'Sekolah': sekolah?.nama || '-',
      'Jenjang': sekolah?.jenjang || '-',
      'Status': s.status?.charAt(0).toUpperCase() + s.status?.slice(1) || '-',
      'Kode Login': s.code || '-',
      'QR Aktif': s.qr_active ? 'Ya' : 'Tidak',
      'Tgl Daftar': fmtTgl(s.created_at),
    };
  });

  const label = filterSekolahId
    ? (sekolahMap[filterSekolahId]?.nama || filterSekolahId).replace(/\s+/g, '_')
    : 'Semua_Sekolah';
  const tgl = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const filename = `Daftar_Siswa_${label}_${tgl}.xlsx`;

  await downloadWorkbook({
    filename,
    sheets: [{ name: 'Daftar Siswa', data: rows }],
  });
}

// ─── Backup & Restore LocalStorage ───────────────────────────

/**
 * Backup seluruh LocalStorage ke file JSON.
 * SA Only — download langsung ke browser.
 *
 * @param {object} [dbHook] - useDB instance (opsional, jika tidak ada pakai localStorage langsung)
 * @returns {void}
 */
export function backupLocalStorage(dbHook = null) {
  let data = {};

  if (dbHook && typeof dbHook.backupAll === 'function') {
    // Via useDB.backupAll()
    data = JSON.parse(dbHook.backupAll());
  } else {
    // Langsung dari localStorage
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      try {
        data[key] = JSON.parse(localStorage.getItem(key));
      } catch {
        data[key] = localStorage.getItem(key);
      }
    }
  }

  const meta = {
    _backup_version: '1.0',
    _backup_date: new Date().toISOString(),
    _app: 'LPIH Malinau',
  };

  const output = JSON.stringify({ ...meta, ...data }, null, 2);
  const blob = new Blob([output], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const tgl = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const link = document.createElement('a');
  link.href = url;
  link.download = `backup-lpih-${tgl}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Restore LocalStorage dari file JSON backup.
 * SA Only — minta konfirmasi 2x sebelum memanggil ini.
 *
 * @param {File} file - File object dari input[type=file]
 * @param {object} [dbHook] - useDB instance (opsional)
 * @returns {Promise<{ success: boolean, error?: string }>}
 */
export async function restoreLocalStorage(file, dbHook = null) {
  return new Promise((resolve) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const raw = e.target.result;
        const data = JSON.parse(raw);

        // Hapus meta keys
        const SKIP_KEYS = ['_backup_version', '_backup_date', '_app'];
        const clean = Object.fromEntries(
          Object.entries(data).filter(([k]) => !SKIP_KEYS.includes(k))
        );

        if (dbHook && typeof dbHook.restoreAll === 'function') {
          dbHook.restoreAll(JSON.stringify(clean));
        } else {
          localStorage.clear();
          for (const [key, value] of Object.entries(clean)) {
            localStorage.setItem(key, JSON.stringify(value));
          }
        }

        resolve({ success: true });
      } catch (err) {
        resolve({ success: false, error: `Format file tidak valid: ${err.message}` });
      }
    };

    reader.onerror = () => resolve({ success: false, error: 'Gagal membaca file.' });
    reader.readAsText(file);
  });
}

// ─── Template Import Siswa ────────────────────────────────────

/**
 * Download file Excel template untuk import data siswa.
 * Header: Nama Siswa | NISN | Sekolah | Kelas
 * Baris A1 = header, A2 = contoh data
 */
export async function generateTemplateSiswa() {
  const XLSX = await getXLSX();
  const wb = XLSX.utils.book_new();

  const data = [
    ['Nama Siswa', 'NISN', 'Sekolah', 'Kelas'],
    ['Ahmad Fauzan Rabbani', '3210012345678', 'SD Integral Malinau', '5A'],
  ];

  const ws = XLSX.utils.aoa_to_sheet(data);

  // Lebar kolom
  ws['!cols'] = [
    { wch: 30 }, // Nama Siswa
    { wch: 18 }, // NISN
    { wch: 30 }, // Sekolah
    { wch: 10 }, // Kelas
  ];

  // Style header (baris 1) — tebal & background hijau
  const headerStyle = {
    font: { bold: true, color: { rgb: 'FFFFFF' } },
    fill: { fgColor: { rgb: '1a3a2a' } },
    alignment: { horizontal: 'center' },
  };
  ['A1', 'B1', 'C1', 'D1'].forEach((cell) => {
    if (ws[cell]) ws[cell].s = headerStyle;
  });

  XLSX.utils.book_append_sheet(wb, ws, 'Data Siswa');
  XLSX.writeFile(wb, 'template-import-siswa.xlsx');
}

// ─── Import Siswa dari File CSV/Excel ────────────────────────

/**
 * Parse file CSV atau Excel menjadi array row data siswa.
 * Membaca mulai dari baris A2 (A1 = header).
 * Header yang diharapkan: Nama Siswa, NISN, Sekolah, Kelas
 *
 * @param {File} file - File object dari input[type=file]
 * @param {object[]} sekolahList - untuk lookup sekolah_id dari nama
 * @returns {Promise<{ rows: object[], errors: string[] }>}
 *   rows: array siswa siap insert { nama, nisn, kelas, sekolah_id }
 *   errors: array pesan warning (baris yang gagal lookup sekolah)
 */
export async function parseSiswaFromFile(file, sekolahList) {
  const XLSX = await getXLSX();

  return new Promise((resolve) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const wb = XLSX.read(data, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];

        // aoa = array of arrays, mulai baris index 1 (skip header A1)
        const aoa = XLSX.utils.sheet_to_json(ws, { header: 1 });

        const rows = [];
        const errors = [];

        // Build sekolah lookup map (case-insensitive)
        const sekolahMap = {};
        for (const s of sekolahList) {
          sekolahMap[s.nama.toLowerCase().trim()] = s.id;
        }

        // Mulai dari index 1 (baris ke-2 = A2)
        for (let i = 1; i < aoa.length; i++) {
          const r = aoa[i];
          if (!r || r.every((c) => !c)) continue; // skip baris kosong

          const nama = String(r[0] || '').trim();
          const nisn = String(r[1] || '').trim();
          const namaSekolah = String(r[2] || '').trim();
          const kelas = String(r[3] || '').trim();

          if (!nama || !nisn) {
            errors.push(`Baris ${i + 1}: Nama dan NISN wajib diisi — dilewati.`);
            continue;
          }

          const sekolah_id = sekolahMap[namaSekolah.toLowerCase()];
          if (!sekolah_id) {
            errors.push(
              `Baris ${i + 1}: Sekolah "${namaSekolah}" tidak ditemukan — siswa "${nama}" dilewati.`
            );
            continue;
          }

          rows.push({ nama, nisn, kelas, sekolah_id });
        }

        resolve({ rows, errors });
      } catch (err) {
        resolve({ rows: [], errors: [`Gagal membaca file: ${err.message}`] });
      }
    };

    reader.onerror = () =>
      resolve({ rows: [], errors: ['Gagal membaca file. Pastikan format CSV atau Excel.'] });

    reader.readAsArrayBuffer(file);
  });
}

export default {
  exportExcelSPP,
  exportExcelRiwayat,
  exportExcelPPDB,
  exportExcelSiswa,
  generateTemplateSiswa,
  parseSiswaFromFile,
  backupLocalStorage,
  restoreLocalStorage,
};
