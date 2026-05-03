/**
 * cardGenerator.js — Generate kartu siswa PNG via Canvas API
 *
 * Rules dari Blueprint:
 * - Background: src/assets/template-kartu.jpg sebagai fallback jika tidak ada gambar dari DB
 * - Badge jenjang: pojok kanan atas, putih dengan teks hitam
 * - Semua teks menggunakan warna putih
 * - QR embed di kartu: URL /portal-siswa?token=<btoa(qr_token)>
 * - Download: satu per satu PNG atau bulk ZIP (JSZip)
 * - Kartu size: 640×400px (landscape, rasio kartu standar @2x)
 * - QR di-render via qrcode library (CDN atau npm)
 * - Tidak ada foto siswa di seluruh UI
 *
 * Dependencies:
 *   - qrcode (npm: qrcode) atau browser via window.QRCode
 *   - jszip (npm: jszip) untuk bulk download
 */

import { encodeQRToken, generateQRUrl } from "./tokenHelper";

// ─── Konstanta warna per jenjang ──────────────────────────────
// Warna dipakai untuk fallback jika background image tidak tersedia

export const JENJANG_THEME = {
  TK: {
    bg: "#ecfdf5",
    accent: "#059669",
    accentLight: "#d1fae5",
    text: "#065f46",
    badge: "#10b981",
  },
  SD: {
    bg: "#f0f9ff",
    accent: "#0284c7",
    accentLight: "#e0f2fe",
    text: "#0c4a6e",
    badge: "#0ea5e9",
  },
  SMP: {
    bg: "#fffbeb",
    accent: "#d97706",
    accentLight: "#fef3c7",
    text: "#78350f",
    badge: "#f59e0b",
  },
  SMA: {
    bg: "#f5f3ff",
    accent: "#7c3aed",
    accentLight: "#ede9fe",
    text: "#4c1d95",
    badge: "#8b5cf6",
  },
};

// Kartu dimensi — render @2x untuk ketajaman
const CARD_W = 640;
const CARD_H = 400;
const SCALE = 2;

// Path fallback background kartu
const FALLBACK_BG = "/src/assets/template-kartu.jpg";

// ─── Template per jenjang dari DB (kartu_template) ───────────
// Vite butuh import statis — semua fileName didaftarkan di sini
const TEMPLATE_URLS = {
  "kartu-tk.svg": new URL("../assets/template/kartu-tk.svg", import.meta.url)
    .href,
  "kartu-sd.svg": new URL("../assets/template/kartu-sd.svg", import.meta.url)
    .href,
  "kartu-smp.svg": new URL("../assets/template/kartu-smp.svg", import.meta.url)
    .href,
  "kartu-sma.svg": new URL("../assets/template/kartu-sma.svg", import.meta.url)
    .href,
};

/**
 * Ambil URL background template aktif untuk jenjang tertentu dari DB (localStorage).
 * Return null jika tidak ditemukan — caller akan fallback ke FALLBACK_BG.
 *
 * @param {string} jenjang - 'TK'|'SD'|'SMP'|'SMA'
 * @returns {string|null} URL string atau null
 */
function getTemplateUrl(jenjang) {
  try {
    const templates = JSON.parse(
      localStorage.getItem("kartu_template") || "[]",
    );
    const tpl = templates.find((t) => t.jenjang === jenjang && t.aktif);
    if (!tpl?.fileName) return null;
    return "/src/assets/" + tpl.fileName ?? null;
  } catch {
    return null;
  }
}

// ─── Helper: Load Image ───────────────────────────────────────

/**
 * Load sebuah URL gambar menjadi HTMLImageElement.
 * Resolve dengan null jika gagal (supaya tidak crash).
 *
 * @param {string} src
 * @returns {Promise<HTMLImageElement|null>}
 */
function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// ─── QR Code Generator ────────────────────────────────────────

/**
 * Generate QR code sebagai data URL (PNG).
 * Warna modul QR: putih (#ffffff), background: transparan.
 *
 * Caranya:
 *  1. Render QR hitam di atas putih via library
 *  2. Salin ke canvas baru, pixel-by-pixel:
 *     - pixel gelap (modul QR)  → putih opak   (255,255,255,255)
 *     - pixel terang (bg)       → transparan    (0,0,0,0)
 *
 * @param {string} url
 * @param {number} size - ukuran dalam px
 * @returns {Promise<string>} data URL PNG transparan
 */
async function generateQRDataUrl(url, size = 160) {
  // ── Step 1: render QR hitam-putih biasa ──
  let rawDataUrl = null;
  try {
    const QRCode = (await import("qrcode")).default;
    rawDataUrl = await QRCode.toDataURL(url, {
      width: size,
      margin: 1,
      color: { dark: "#000000", light: "#ffffff" },
    });
  } catch {
    // Fallback: buat QR placeholder hitam-putih manual
    const fb = document.createElement("canvas");
    fb.width = size;
    fb.height = size;
    const fctx = fb.getContext("2d");
    fctx.fillStyle = "#ffffff";
    fctx.fillRect(0, 0, size, size);
    fctx.fillStyle = "#000000";
    fctx.font = `bold ${size * 0.14}px monospace`;
    fctx.textAlign = "center";
    fctx.textBaseline = "middle";
    fctx.fillText("QR CODE", size / 2, size / 2);
    rawDataUrl = fb.toDataURL("image/png");
  }

  // ── Step 2: konversi pixel gelap → putih, pixel terang → transparan ──
  const srcImg = await new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = rawDataUrl;
  });

  if (!srcImg) return rawDataUrl;

  const cvs = document.createElement("canvas");
  cvs.width = size;
  cvs.height = size;
  const cx = cvs.getContext("2d");

  // Gambar QR hitam-putih ke canvas sementara
  cx.drawImage(srcImg, 0, 0, size, size);

  // Ambil pixel data
  const imageData = cx.getImageData(0, 0, size, size);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    // Luminance — pixel terang = background QR
    const brightness = (r + g + b) / 3;
    if (brightness > 128) {
      // Background → transparan
      data[i] = 0;
      data[i + 1] = 0;
      data[i + 2] = 0;
      data[i + 3] = 0;
    } else {
      // Modul QR → putih opak
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
      data[i + 3] = 255;
    }
  }

  cx.putImageData(imageData, 0, 0);
  return cvs.toDataURL("image/png");
}

// ─── Render Satu Kartu ke Canvas ─────────────────────────────

/**
 * Render kartu siswa ke Canvas dan return data URL PNG.
 *
 * Layout (mengacu desain referensi):
 * ┌──────────────────────────────────────────────────────┐
 * │ YAYASAN LPIH MALINAU          [badge jenjang]        │ ← header strip semi-transparan
 * │ Nama Sekolah                                         │
 * ├──────────────────────────────────────────────────────┤
 * │                                                      │
 * │  Nama                        ┌─────────────────┐    │
 * │  [Nama Siswa Bold]           │                 │    │
 * │                              │    QR CODE      │    │
 * │  Kelas                       │                 │    │
 * │  [Kelas Bold]                └─────────────────┘    │
 * │                                                      │
 * │  NISN              Kode Masuk                        │
 * │  [NISN Bold]       [Kode Bold]                       │
 * └──────────────────────────────────────────────────────┘
 *
 * @param {{ siswa: object, sekolah: object, bgImageSrc?: string }} params
 *   bgImageSrc: URL/path gambar background dari DB (opsional, fallback ke FALLBACK_BG)
 * @returns {Promise<string>} PNG data URL
 */
export async function renderKartuToDataUrl({ siswa, sekolah, bgImageSrc }) {
  const jenjang = sekolah?.jenjang || "SD";

  // Prioritas background:
  // 1. bgImageSrc eksplisit dari caller (misal dari form preview)
  // 2. Template aktif dari DB kartu_template (per jenjang)
  // 3. FALLBACK_BG (template-kartu.jpg)
  const bgSrc = bgImageSrc || getTemplateUrl(jenjang) || FALLBACK_BG;
  const bgImg = await loadImage(bgSrc);

  // Generate QR
  const qrUrl = generateQRUrl(siswa.qr_token);
  const qrDataUrl = await generateQRDataUrl(qrUrl, 160 * SCALE);
  const qrImg = await loadImage(qrDataUrl);

  // Buat canvas @2x
  const canvas = document.createElement("canvas");
  canvas.width = CARD_W * SCALE;
  canvas.height = CARD_H * SCALE;
  const ctx = canvas.getContext("2d");
  ctx.scale(SCALE, SCALE);

  // ── Background ──────────────────────────────────────────────
  if (bgImg) {
    // Gambar background — cover penuh kartu
    ctx.drawImage(bgImg, 0, 0, CARD_W, CARD_H);
  } else {
    // Fallback solid gradient jika gambar tidak bisa dimuat
    const theme = JENJANG_THEME[jenjang] || JENJANG_THEME.SD;
    const grad = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
    grad.addColorStop(0, theme.accent);
    grad.addColorStop(1, theme.bg);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(0, 0, CARD_W, CARD_H, 16);
    ctx.fill();
  }

  // ── Rounded clip untuk seluruh kartu ──
  // (hanya untuk tampilan, tidak memotong gambar yg sudah di-draw)
  // Kita pakai clip path dari awal sebelum draw apapun
  // → Reset dan mulai ulang dengan clip
  ctx.restore && ctx.restore();

  // Re-draw dengan clip
  const canvas2 = document.createElement("canvas");
  canvas2.width = CARD_W * SCALE;
  canvas2.height = CARD_H * SCALE;
  const c = canvas2.getContext("2d");
  c.scale(SCALE, SCALE);

  // Rounded rect clip
  c.beginPath();
  c.roundRect(0, 0, CARD_W, CARD_H, 18);
  c.clip();

  // Background
  if (bgImg) {
    c.drawImage(bgImg, 0, 0, CARD_W, CARD_H);
  } else {
    const theme = JENJANG_THEME[jenjang] || JENJANG_THEME.SD;
    const grad = c.createLinearGradient(0, 0, CARD_W, CARD_H);
    grad.addColorStop(0, theme.accent);
    grad.addColorStop(1, theme.bg);
    c.fillStyle = grad;
    c.fillRect(0, 0, CARD_W, CARD_H);
  }

  // ── Header strip (semi-transparan gelap) ──
  c.fillStyle = "rgba(0, 0, 0, 0.28)";
  c.fillRect(0, 0, CARD_W, 70);

  // ── Nama yayasan ──
  c.fillStyle = "#ffffff";
  c.font = `bold 20px "Segoe UI", system-ui, sans-serif`;
  c.textAlign = "left";
  c.textBaseline = "alphabetic";
  c.fillText("YAYASAN LPIH MALINAU", 28, 30);

  // ── Nama sekolah (subtitle) ──
  c.fillStyle = "rgba(255,255,255,0.85)";
  c.font = `15px "Segoe UI", system-ui, sans-serif`;
  c.fillText(sekolah?.nama || "Sekolah LPIH", 28, 52);

  // ── Badge jenjang (pojok kanan atas) ──
  const badgeText = jenjang;
  const badgePad = 18;
  const badgeH = 38;
  c.font = `bold 20px "Segoe UI", system-ui, sans-serif`;
  const badgeTextW = c.measureText(badgeText).width;
  const badgeW = badgeTextW + badgePad * 2;
  const badgeX = CARD_W - badgeW - 20;
  const badgeY = 16;

  // Badge fill putih
  c.fillStyle = "#ffffff";
  c.beginPath();
  c.roundRect(badgeX, badgeY, badgeW, badgeH, 8);
  c.fill();

  // Badge text hitam
  c.fillStyle = "#1a1a2e";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(badgeText, badgeX + badgeW / 2, badgeY + badgeH / 2 + 1);

  // ── Area konten ──
  const contentLeft = 28;
  const contentTop = 88;

  // Nama
  c.fillStyle = "rgba(255,255,255,0.80)";
  c.font = `14px "Segoe UI", system-ui, sans-serif`;
  c.textAlign = "left";
  c.textBaseline = "alphabetic";
  c.fillText("Nama", contentLeft, contentTop + 44);

  c.fillStyle = "#ffffff";
  c.font = `bold 26px "Segoe UI", system-ui, sans-serif`;
  const maxNamaW = 340;
  let namaDisplay = siswa.nama || "-";
  while (
    c.measureText(namaDisplay).width > maxNamaW &&
    namaDisplay.length > 4
  ) {
    namaDisplay = namaDisplay.slice(0, -4) + "...";
  }
  c.fillText(namaDisplay, contentLeft, contentTop + 80);

  // Kelas
  c.fillStyle = "rgba(255,255,255,0.80)";
  c.font = `14px "Segoe UI", system-ui, sans-serif`;
  c.fillText("Kelas", contentLeft, contentTop + 128);

  c.fillStyle = "#ffffff";
  c.font = `bold 26px "Segoe UI", system-ui, sans-serif`;
  c.fillText(siswa.kelas || "-", contentLeft, contentTop + 164);

  // ── NISN + Kode Masuk (baris bawah, berdampingan) ──
  const bottomY = CARD_H - 60;

  // NISN
  c.fillStyle = "rgba(255,255,255,0.80)";
  c.font = `14px "Segoe UI", system-ui, sans-serif`;
  c.textAlign = "left";
  c.fillText("NISN", contentLeft, bottomY);

  c.fillStyle = "#ffffff";
  c.font = `bold 26px "Segoe UI", system-ui, sans-serif`;
  c.fillText(siswa.nisn || "-", contentLeft, bottomY + 34);

  // Kode Masuk
  const kodeX = 260;
  c.fillStyle = "rgba(255,255,255,0.80)";
  c.font = `14px "Segoe UI", system-ui, sans-serif`;
  c.fillText("Kode Masuk", kodeX, bottomY);

  c.fillStyle = "#ffffff";
  c.font = `bold 26px "Segoe UI", system-ui, sans-serif`;
  c.fillText(siswa.code || "----", kodeX, bottomY + 34);

  // ── QR Code (kanan tengah) ──
  const qrSize = 160;
  const qrX = CARD_W - qrSize - 28;
  const qrY = Math.round((CARD_H - qrSize) / 2) + 8;

  if (qrImg) {
    c.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
  }

  return canvas2.toDataURL("image/png");
}

// ─── Download Satu Kartu ──────────────────────────────────────

/**
 * Generate dan download kartu siswa sebagai PNG.
 *
 * @param {{ siswa: object, sekolah: object, bgImageSrc?: string }} params
 * @returns {Promise<void>}
 */
export async function downloadKartu({ siswa, sekolah, bgImageSrc }) {
  const dataUrl = await renderKartuToDataUrl({ siswa, sekolah, bgImageSrc });
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = `kartu-${siswa.nisn}-${siswa.nama.replace(/\s+/g, "_")}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// ─── Bulk Download ZIP ────────────────────────────────────────

/**
 * Generate banyak kartu dan download sebagai ZIP.
 *
 * @param {Array<{ siswa: object, sekolah: object, bgImageSrc?: string }>} items
 * @param {Function} onProgress - callback({ current, total, nama })
 * @returns {Promise<void>}
 */
export async function downloadKartuBulkZip(items, onProgress = null) {
  let JSZip;
  try {
    JSZip = (await import("jszip")).default;
  } catch {
    alert("JSZip tidak tersedia. Silakan install: npm install jszip");
    return;
  }

  const zip = new JSZip();
  const folder = zip.folder("kartu-siswa");

  for (let i = 0; i < items.length; i++) {
    const { siswa, sekolah, bgImageSrc } = items[i];
    if (onProgress)
      onProgress({ current: i + 1, total: items.length, nama: siswa.nama });

    try {
      const dataUrl = await renderKartuToDataUrl({
        siswa,
        sekolah,
        bgImageSrc,
      });
      const base64 = dataUrl.split(",")[1];
      const filename = `kartu-${siswa.nisn}-${siswa.nama.replace(/\s+/g, "_")}.png`;
      folder.file(filename, base64, { base64: true });
    } catch (e) {
      console.error(`[cardGenerator] Gagal render kartu ${siswa.nama}:`, e);
    }
  }

  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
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
  const nis6 = siswaId
    .replace(/\D/g, "")
    .padStart(6, "0")
    .slice(-6)
    .toUpperCase();
  const rand6 = historySppId
    .replace(/\D/g, "")
    .padStart(6, "0")
    .slice(-6)
    .toUpperCase();
  const d = tanggal ? tanggal.split("-") : ["2026", "01", "01"];
  const ddmmyyyy = `${d[2]}${d[1]}${d[0]}`;
  const hash6 = Math.abs(
    (siswaId + historySppId + tanggal)
      .split("")
      .reduce((a, c) => ((a << 5) - a + c.charCodeAt(0)) | 0, 0),
  )
    .toString(16)
    .padStart(6, "0")
    .slice(0, 6)
    .toUpperCase();

  return `${nis6}-${rand6}-${ddmmyyyy}-${hash6}`;
}

/**
 * Render nota pembayaran SPP ke Canvas dan return data URL PNG.
 *
 * @param {{ siswa, sekolah, history }} params
 * @returns {Promise<string>} PNG data URL
 */
export async function renderNotaToDataUrl({ siswa, sekolah, history }) {
  const W = 380;
  const PADDING = 24;
  const LINE_H = 22;
  const itemCount = history.items?.length || 0;
  const H = 340 + itemCount * LINE_H;

  const canvas = document.createElement("canvas");
  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  const ctx = canvas.getContext("2d");
  ctx.scale(SCALE, SCALE);

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.strokeRect(1, 1, W - 2, H - 2);
  ctx.setLineDash([]);

  const divider = (y) => {
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 0.5;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(PADDING, y);
    ctx.lineTo(W - PADDING, y);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  const textLR = (left, right, y, fontLeft = null, fontRight = null) => {
    ctx.textAlign = "left";
    ctx.font = fontLeft || `${11}px "Courier New", monospace`;
    ctx.fillStyle = "#1e293b";
    ctx.fillText(left, PADDING, y);
    ctx.textAlign = "right";
    ctx.font = fontRight || `${11}px "Courier New", monospace`;
    ctx.fillText(right, W - PADDING, y);
  };

  let y = PADDING;

  ctx.fillStyle = "#1e293b";
  ctx.font = `bold ${14}px "Courier New", monospace`;
  ctx.textAlign = "center";
  ctx.fillText("YAYASAN LPIH MALINAU", W / 2, y + 16);

  ctx.fillStyle = "#64748b";
  ctx.font = `${10}px "Courier New", monospace`;
  ctx.fillText("Bukti Pembayaran SPP", W / 2, y + 32);
  ctx.fillText(sekolah?.nama || "", W / 2, y + 46);

  y += 60;
  divider(y);

  y += 16;
  const notaId = generateNotaId(siswa.id, history.id, history.tanggal);
  ctx.fillStyle = "#64748b";
  ctx.font = `${9}px "Courier New", monospace`;
  ctx.textAlign = "center";
  ctx.fillText(`ID: ${notaId}`, W / 2, y);

  y += 16;
  divider(y);

  y += 18;
  ctx.fillStyle = "#94a3b8";
  ctx.font = `bold ${9}px "Courier New", monospace`;
  ctx.textAlign = "left";
  ctx.fillText("DATA TRANSAKSI", PADDING, y);

  y += 18;
  textLR("Nama Siswa", siswa.nama || "-", y);

  y += LINE_H;
  const tgl = history.tanggal || "";
  const tglDisplay = tgl
    ? new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date(tgl + "T00:00:00"))
    : "-";
  textLR("Tgl Pembayaran", tglDisplay, y);

  y += LINE_H;
  textLR("Jenis Bayar", "Cash", y);

  y += LINE_H;
  textLR("Dicatat Oleh", history.input_nama || "-", y);

  y += 10;
  divider(y);

  y += 18;
  ctx.fillStyle = "#94a3b8";
  ctx.font = `bold ${9}px "Courier New", monospace`;
  ctx.textAlign = "left";
  ctx.fillText("DETAIL PEMBAYARAN", PADDING, y);

  y += 18;
  for (const item of history.items || []) {
    const [yr, mo] = (item.bulan || "").split("-");
    const bulanLabel =
      yr && mo
        ? `SPP ${new Intl.DateTimeFormat("id-ID", { month: "long" }).format(new Date(+yr, +mo - 1))} ${yr}`
        : item.bulan;
    const nominalStr = `Rp ${Number(item.nominal).toLocaleString("id-ID")}`;
    textLR(bulanLabel, nominalStr, y);
    y += LINE_H;
  }

  divider(y);

  y += 18;
  const totalStr = `Rp ${Number(history.total).toLocaleString("id-ID")}`;
  textLR(
    "TOTAL",
    totalStr,
    y,
    `bold ${12}px "Courier New", monospace`,
    `bold ${12}px "Courier New", monospace`,
  );

  y += 20;
  divider(y);

  y += 18;
  ctx.fillStyle = "#94a3b8";
  ctx.font = `${10}px "Courier New", monospace`;
  ctx.textAlign = "center";
  ctx.fillText("Struk ini adalah bukti pembayaran yang sah.", W / 2, y);
  y += 16;
  ctx.fillText("Simpan dengan baik sebagai arsip Anda.", W / 2, y);

  return canvas.toDataURL("image/png");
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
  const link = document.createElement("a");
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
