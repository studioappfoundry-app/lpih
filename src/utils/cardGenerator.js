/**
 * cardGenerator.js — Generate kartu siswa PNG via Canvas API
 *
 * Rules dari Blueprint:
 * - Warna per jenjang: TK=emerald, SD=sky, SMP=amber, SMA=violet
 * - QR embed di kartu: URL /portal-siswa?token=<btoa(qr_token)>
 * - Download: satu per satu PNG atau bulk ZIP (JSZip)
 * - Kartu size: 320×200px (landscape, rasio kartu standar)
 * - QR di-render via qrcode library (CDN atau npm)
 * - Tidak ada foto siswa di seluruh UI
 *
 * Dependencies:
 *   - qrcode (npm: qrcode) atau browser via window.QRCode
 *   - jszip (npm: jszip) untuk bulk download
 */

import { encodeQRToken, generateQRUrl } from './tokenHelper';

// ─── Konstanta warna per jenjang ──────────────────────────────

export const JENJANG_THEME = {
  TK: {
    bg: '#ecfdf5',          // emerald-50
    accent: '#059669',      // emerald-600
    accentLight: '#d1fae5', // emerald-100
    text: '#065f46',        // emerald-800
    badge: '#10b981',       // emerald-500
  },
  SD: {
    bg: '#f0f9ff',          // sky-50
    accent: '#0284c7',      // sky-600
    accentLight: '#e0f2fe', // sky-100
    text: '#0c4a6e',        // sky-900
    badge: '#0ea5e9',       // sky-500
  },
  SMP: {
    bg: '#fffbeb',          // amber-50
    accent: '#d97706',      // amber-600
    accentLight: '#fef3c7', // amber-100
    text: '#78350f',        // amber-900
    badge: '#f59e0b',       // amber-500
  },
  SMA: {
    bg: '#f5f3ff',          // violet-50
    accent: '#7c3aed',      // violet-600
    accentLight: '#ede9fe', // violet-100
    text: '#4c1d95',        // violet-900
    badge: '#8b5cf6',       // violet-500
  },
};

// Kartu dimensi (px, @2x untuk sharpness)
const CARD_W = 640;
const CARD_H = 400;
const SCALE = 2; // retina

// ─── QR Code Generator ────────────────────────────────────────

/**
 * Generate QR code sebagai data URL (PNG) via canvas.
 * Menggunakan library qrcode jika tersedia, fallback ke placeholder.
 *
 * @param {string} url - URL yang di-encode ke QR
 * @param {number} size - ukuran QR dalam px
 * @returns {Promise<string>} data URL PNG
 */
async function generateQRDataUrl(url, size = 120) {
  // Coba pakai window.QRCode (dari CDN) atau import qrcode (npm)
  try {
    // npm: import QRCode from 'qrcode'
    const QRCode = (await import('qrcode')).default;
    return await QRCode.toDataURL(url, {
      width: size,
      margin: 1,
      color: { dark: '#1e1b4b', light: '#ffffff' },
    });
  } catch {
    // Fallback: placeholder jika library tidak tersedia
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#64748b';
    ctx.font = `${size * 0.12}px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('QR', size / 2, size / 2 - 5);
    ctx.fillText('CODE', size / 2, size / 2 + 12);
    return canvas.toDataURL('image/png');
  }
}

// ─── Render Satu Kartu ke Canvas ─────────────────────────────

/**
 * Render kartu siswa ke Canvas dan return data URL PNG.
 *
 * @param {{
 *   siswa: object,
 *   sekolah: object,
 *   qrUrl: string,
 * }} params
 * @returns {Promise<string>} PNG data URL
 */
export async function renderKartuToDataUrl({ siswa, sekolah }) {
  const jenjang = sekolah?.jenjang || 'SD';
  const theme = JENJANG_THEME[jenjang] || JENJANG_THEME.SD;

  // Generate QR URL
  const qrUrl = generateQRUrl(siswa.qr_token);
  const qrDataUrl = await generateQRDataUrl(qrUrl, 110 * SCALE);

  // Buat canvas
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W * SCALE;
  canvas.height = CARD_H * SCALE;
  const ctx = canvas.getContext('2d');
  ctx.scale(SCALE, SCALE);

  // ── Background ──
  ctx.fillStyle = theme.bg;
  ctx.beginPath();
  ctx.roundRect(0, 0, CARD_W, CARD_H, 16);
  ctx.fill();

  // ── Accent strip kiri ──
  ctx.fillStyle = theme.accent;
  ctx.beginPath();
  ctx.roundRect(0, 0, 8, CARD_H, [16, 0, 0, 16]);
  ctx.fill();

  // ── Header bar ──
  ctx.fillStyle = theme.accentLight;
  ctx.fillRect(8, 0, CARD_W - 8, 52);

  // ── Nama yayasan ──
  ctx.fillStyle = theme.text;
  ctx.font = `bold ${14}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText('YAYASAN LPIH MALINAU', 24, 22);

  // ── Nama sekolah ──
  ctx.font = `${12}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillStyle = theme.accent;
  ctx.fillText(sekolah?.nama || 'Sekolah LPIH', 24, 40);

  // ── Badge jenjang (pojok kanan atas) ──
  const badgeW = 48;
  const badgeH = 22;
  const badgeX = CARD_W - badgeW - 16;
  const badgeY = 15;
  ctx.fillStyle = theme.badge;
  ctx.beginPath();
  ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 6);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${11}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(jenjang, badgeX + badgeW / 2, badgeY + 15);

  // ── Divider ──
  ctx.strokeStyle = theme.accentLight;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(24, 64);
  ctx.lineTo(CARD_W - 24, 64);
  ctx.stroke();

  // ── Info siswa (kiri) ──
  const infoX = 24;
  const infoStartY = 88;
  const lineGap = 28;

  // Label + value pairs
  const fields = [
    { label: 'Nama', value: siswa.nama },
    { label: 'NISN', value: siswa.nisn },
    { label: 'Kelas', value: siswa.kelas },
  ];

  fields.forEach(({ label, value }, i) => {
    const y = infoStartY + i * lineGap;

    // Label
    ctx.fillStyle = '#94a3b8';
    ctx.font = `${10}px "Segoe UI", system-ui, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(label.toUpperCase(), infoX, y);

    // Value — truncate jika terlalu panjang
    ctx.fillStyle = theme.text;
    ctx.font = `bold ${13}px "Segoe UI", system-ui, sans-serif`;
    const maxW = 280;
    let displayValue = value || '-';
    while (ctx.measureText(displayValue).width > maxW && displayValue.length > 4) {
      displayValue = displayValue.slice(0, -4) + '...';
    }
    ctx.fillText(displayValue, infoX, y + 16);
  });

  // ── Kode manual ──
  const kodeY = infoStartY + fields.length * lineGap + 10;
  ctx.fillStyle = '#94a3b8';
  ctx.font = `${10}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText('KODE MASUK', infoX, kodeY);

  // Kode box
  const kodeBoxW = 80;
  const kodeBoxH = 32;
  ctx.fillStyle = theme.accentLight;
  ctx.beginPath();
  ctx.roundRect(infoX, kodeY + 6, kodeBoxW, kodeBoxH, 8);
  ctx.fill();
  ctx.fillStyle = theme.accent;
  ctx.font = `bold ${18}px "Courier New", monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(siswa.code || '----', infoX + kodeBoxW / 2, kodeY + 28);

  // ── QR Code (kanan) ──
  const qrSize = 110;
  const qrX = CARD_W - qrSize - 24;
  const qrY = 60;

  // QR background
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(qrX - 8, qrY - 8, qrSize + 16, qrSize + 16, 10);
  ctx.fill();
  ctx.strokeStyle = theme.accentLight;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // QR image
  const qrImg = new Image();
  await new Promise((resolve) => {
    qrImg.onload = resolve;
    qrImg.onerror = resolve;
    qrImg.src = qrDataUrl;
  });
  ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

  // QR caption
  ctx.fillStyle = '#94a3b8';
  ctx.font = `${9}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('Scan untuk portal siswa', qrX + qrSize / 2, qrY + qrSize + 18);

  // ── Footer ──
  ctx.fillStyle = theme.accentLight;
  ctx.fillRect(8, CARD_H - 28, CARD_W - 8, 28);
  ctx.fillStyle = '#94a3b8';
  ctx.font = `${9}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText('Kartu ini adalah milik yayasan. Jika ditemukan, harap dikembalikan.', 20, CARD_H - 10);

  return canvas.toDataURL('image/png');
}

// ─── Download Satu Kartu ──────────────────────────────────────

/**
 * Generate dan download kartu siswa sebagai PNG.
 *
 * @param {{ siswa: object, sekolah: object }} params
 * @returns {Promise<void>}
 */
export async function downloadKartu({ siswa, sekolah }) {
  const dataUrl = await renderKartuToDataUrl({ siswa, sekolah });
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `kartu-${siswa.nisn}-${siswa.nama.replace(/\s+/g, '_')}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// ─── Bulk Download ZIP ────────────────────────────────────────

/**
 * Generate banyak kartu dan download sebagai ZIP.
 * Membutuhkan JSZip (npm install jszip atau CDN).
 *
 * @param {Array<{ siswa: object, sekolah: object }>} items
 * @param {Function} onProgress - callback({ current, total, nama })
 * @returns {Promise<void>}
 */
export async function downloadKartuBulkZip(items, onProgress = null) {
  let JSZip;
  try {
    JSZip = (await import('jszip')).default;
  } catch {
    alert('JSZip tidak tersedia. Silakan install: npm install jszip');
    return;
  }

  const zip = new JSZip();
  const folder = zip.folder('kartu-siswa');

  for (let i = 0; i < items.length; i++) {
    const { siswa, sekolah } = items[i];
    if (onProgress) onProgress({ current: i + 1, total: items.length, nama: siswa.nama });

    try {
      const dataUrl = await renderKartuToDataUrl({ siswa, sekolah });
      // Ambil base64 dari data URL
      const base64 = dataUrl.split(',')[1];
      const filename = `kartu-${siswa.nisn}-${siswa.nama.replace(/\s+/g, '_')}.png`;
      folder.file(filename, base64, { base64: true });
    } catch (e) {
      console.error(`[cardGenerator] Gagal render kartu ${siswa.nama}:`, e);
    }
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `kartu-siswa-lpih-${Date.now()}.zip`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ─── Nota PNG via Canvas ──────────────────────────────────────

/**
 * Generate ID Nota unik dari data siswa + history.
 * Format: NIS(6) + RAND(6) + DDMMYYYY + HASH(6) — semua uppercase
 *
 * @param {string} siswaId
 * @param {string} historySppId
 * @param {string} tanggal - "YYYY-MM-DD"
 * @returns {string} mis: "91A709-000135-04122026-739FF8"
 */
export function generateNotaId(siswaId, historySppId, tanggal) {
  const nis6 = siswaId.replace(/\D/g, '').padStart(6, '0').slice(-6).toUpperCase();
  const rand6 = historySppId.replace(/\D/g, '').padStart(6, '0').slice(-6).toUpperCase();
  const d = tanggal ? tanggal.split('-') : ['2026', '01', '01'];
  const ddmmyyyy = `${d[2]}${d[1]}${d[0]}`; // DDMMYYYY
  const hash6 = Math.abs(
    (siswaId + historySppId + tanggal).split('').reduce((a, c) => ((a << 5) - a + c.charCodeAt(0)) | 0, 0)
  ).toString(16).padStart(6, '0').slice(0, 6).toUpperCase();

  return `${nis6}-${rand6}-${ddmmyyyy}-${hash6}`;
}

/**
 * Render nota pembayaran SPP ke Canvas dan return data URL PNG.
 *
 * @param {{
 *   siswa: object,
 *   sekolah: object,
 *   history: object,   // satu record history_spp
 * }} params
 * @returns {Promise<string>} PNG data URL
 */
export async function renderNotaToDataUrl({ siswa, sekolah, history }) {
  const W = 380;
  const PADDING = 24;
  const LINE_H = 22;
  const itemCount = history.items?.length || 0;
  // Hitung tinggi dinamis berdasarkan jumlah item
  const H = 340 + itemCount * LINE_H;

  const canvas = document.createElement('canvas');
  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  const ctx = canvas.getContext('2d');
  ctx.scale(SCALE, SCALE);

  // ── Background putih ──
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // ── Border dashed (efek struk) ──
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.strokeRect(1, 1, W - 2, H - 2);
  ctx.setLineDash([]);

  // Helper: garis divider
  const divider = (y) => {
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 0.5;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(PADDING, y);
    ctx.lineTo(W - PADDING, y);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  // Helper: teks rata kiri + kanan
  const textLR = (left, right, y, fontLeft = null, fontRight = null) => {
    ctx.textAlign = 'left';
    ctx.font = fontLeft || `${11}px "Courier New", monospace`;
    ctx.fillStyle = '#1e293b';
    ctx.fillText(left, PADDING, y);
    ctx.textAlign = 'right';
    ctx.font = fontRight || `${11}px "Courier New", monospace`;
    ctx.fillText(right, W - PADDING, y);
  };

  let y = PADDING;

  // ── Header ──
  ctx.fillStyle = '#1e293b';
  ctx.font = `bold ${14}px "Courier New", monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('YAYASAN LPIH MALINAU', W / 2, y + 16);

  ctx.fillStyle = '#64748b';
  ctx.font = `${10}px "Courier New", monospace`;
  ctx.fillText('Bukti Pembayaran SPP', W / 2, y + 32);
  ctx.fillText(sekolah?.nama || '', W / 2, y + 46);

  y += 60;
  divider(y);

  // ── ID Nota ──
  y += 16;
  const notaId = generateNotaId(siswa.id, history.id, history.tanggal);
  ctx.fillStyle = '#64748b';
  ctx.font = `${9}px "Courier New", monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(`ID: ${notaId}`, W / 2, y);

  y += 16;
  divider(y);

  // ── Data Transaksi ──
  y += 18;
  ctx.fillStyle = '#94a3b8';
  ctx.font = `bold ${9}px "Courier New", monospace`;
  ctx.textAlign = 'left';
  ctx.fillText('DATA TRANSAKSI', PADDING, y);

  y += 18;
  textLR('Nama Siswa', siswa.nama || '-', y);

  y += LINE_H;
  // Format tanggal: "Senin, 5 Juli 2026"
  const tgl = history.tanggal || '';
  const tglDisplay = tgl
    ? new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
        .format(new Date(tgl + 'T00:00:00'))
    : '-';
  textLR('Tgl Pembayaran', tglDisplay, y);

  y += LINE_H;
  textLR('Jenis Bayar', 'Cash', y);

  y += LINE_H;
  textLR('Dicatat Oleh', history.input_nama || '-', y);

  y += 10;
  divider(y);

  // ── Detail Pembayaran ──
  y += 18;
  ctx.fillStyle = '#94a3b8';
  ctx.font = `bold ${9}px "Courier New", monospace`;
  ctx.textAlign = 'left';
  ctx.fillText('DETAIL PEMBAYARAN', PADDING, y);

  y += 18;
  for (const item of history.items || []) {
    const [yr, mo] = (item.bulan || '').split('-');
    const bulanLabel = yr && mo
      ? `SPP ${new Intl.DateTimeFormat('id-ID', { month: 'long' }).format(new Date(+yr, +mo - 1))} ${yr}`
      : item.bulan;
    const nominalStr = `Rp ${Number(item.nominal).toLocaleString('id-ID')}`;
    textLR(bulanLabel, nominalStr, y);
    y += LINE_H;
  }

  divider(y);

  // ── Total ──
  y += 18;
  const totalStr = `Rp ${Number(history.total).toLocaleString('id-ID')}`;
  textLR('TOTAL', totalStr, y,
    `bold ${12}px "Courier New", monospace`,
    `bold ${12}px "Courier New", monospace`
  );

  y += 20;
  divider(y);

  // ── Footer ──
  y += 18;
  ctx.fillStyle = '#94a3b8';
  ctx.font = `${10}px "Courier New", monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('Struk ini adalah bukti pembayaran yang sah.', W / 2, y);
  y += 16;
  ctx.fillText('Simpan dengan baik sebagai arsip Anda.', W / 2, y);

  return canvas.toDataURL('image/png');
}

/**
 * Download nota pembayaran sebagai PNG.
 *
 * @param {{ siswa, sekolah, history }} params
 * @returns {Promise<void>}
 */
export async function downloadNota({ siswa, sekolah, history }) {
  const dataUrl = await renderNotaToDataUrl({ siswa, sekolah, history });
  const notaId = generateNotaId(siswa.id, history.id, history.tanggal);
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `nota-spp-${notaId}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export default {
  JENJANG_THEME,
  renderKartuToDataUrl,
  downloadKartu,
  downloadKartuBulkZip,
  generateNotaId,
  renderNotaToDataUrl,
  downloadNota,
};
