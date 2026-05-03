/**
 * AdminSppPage.jsx — Batch 13B
 *
 * Migrasi dari AdminSpp.jsx ke pages/admin/AdminSppPage.jsx
 * - Wrap dengan AdminLayout
 * - useSPP (distribute payment, previewDistribusi, simpanPembayaran)
 * - useHistorySPP (riwayat + audit trail immutable)
 * - useTagihan (getTagihanWithStatus, getTagihanOutstanding)
 * - exportHelper (exportExcelSPP, exportExcelRiwayat)
 * - Auth & RBAC via useAdminAuth
 * - Tab: Tagihan / Input Pembayaran / Riwayat
 * - Nota: render Canvas PNG + share WA + print
 * - Audit trail wajib di setiap transaksi
 * - history_spp IMMUTABLE — tidak ada delete
 */

import { useState, useEffect, useRef, useCallback } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import useAdminAuth from "../../hooks/useAdminAuth";
import useBackupRestore from "../../hooks/useBackupRestore";
import useSPP from "../../hooks/useSPP";
import useHistorySPP from "../../hooks/useHistorySPP";
import useTagihan from "../../hooks/useTagihan";
import useDB from "../../hooks/useDB";
import { exportExcelSPP, exportExcelRiwayat } from "../../utils/exportHelper";
import {
  formatBulan as fmtBulanUtil,
  formatRupiah,
} from "../../utils/formatters";

// ─── Konstanta ────────────────────────────────────────────────────────────────
const TAHUN_AJARAN_LIST = []; // akan dibangun dinamis dari DB (lihat SppPageContent)

const BULAN_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];
const NAMA_BULAN_PANJANG = [
  "",
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function rupiahFull(n) {
  return "Rp " + Number(n || 0).toLocaleString("id-ID");
}
function rupiah(n) {
  if (n >= 1_000_000)
    return "Rp " + (n / 1_000_000).toFixed(1).replace(".0", "") + " Jt";
  if (n >= 1_000) return "Rp " + Math.round(n / 1_000) + " Rb";
  return "Rp " + Number(n || 0).toLocaleString("id");
}
function formatBulanLabel(b) {
  if (!b) return "-";
  const [yr, mo] = b.split("-");
  return BULAN_LABELS[parseInt(mo, 10) - 1] + " " + yr;
}
function formatBulanPanjang(b) {
  if (!b) return "-";
  const [yr, mo] = b.split("-");
  return `SPP ${NAMA_BULAN_PANJANG[parseInt(mo, 10)]} ${yr}`;
}
function formatTanggalFull(str) {
  const d = new Date(str);
  const days = [
    "Minggu",
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jum'at",
    "Sabtu",
  ];
  const months = NAMA_BULAN_PANJANG.slice(1);
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}
function generateNotaId(nisn, tanggal) {
  const nis6 = (nisn || "000000").slice(-6).toUpperCase();
  const rand6 = Math.random().toString(36).slice(2, 8).toUpperCase();
  const d = new Date(tanggal);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hash6 = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${nis6}-${rand6}-${dd}${mm}${yyyy}-${hash6}`;
}

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Ic = {
  list: () => (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  ),
  money: () => (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  ),
  history: () => (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="1 4 1 10 7 10" />
      <path d="M3.51 15a9 9 0 1 0 .49-5.31L1 10" />
    </svg>
  ),
  search: () => (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  check: () => (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  x: () => (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  ),
  chevron: () => (
    <svg
      width="10"
      height="10"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  ),
  excel: () => (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  ),
  info: () => (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  ),
  warn: () => (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  back: () => (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="15 18 9 12 15 6" />
    </svg>
  ),
  print: () => (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="6 9 6 2 18 2 18 9" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="8" />
    </svg>
  ),
  wa: () => (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  ),
  download: () => (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  ),
  nota: () => (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  ),
  spin: () => (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      style={{ animation: "spin .7s linear infinite" }}
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  ),
  trash: () => (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4h6v2" />
    </svg>
  ),
};

// ─── CSS ──────────────────────────────────────────────────────────────────────
const css = `
  @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  @keyframes toast-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes modal-in { from { opacity: 0; transform: translateY(16px) scale(.98); } to { opacity: 1; transform: none; } }
  .ad-page { padding: 24px; max-width: 1400px; }
  .spp-filters { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 20px; }
  .spp-select, .spp-search { font-family: 'DM Sans', sans-serif; font-size: .82rem; color: #374151; border: 1px solid #e5e7eb; border-radius: 8px; background: #fff; padding: 7px 12px; outline: none; transition: border-color .15s; }
  .spp-select:focus, .spp-search:focus { border-color: #1a3a2a; }
  .spp-search { width: 220px; flex:1; padding-left: 34px; }
  .spp-search-wrap { position: relative; display: flex; align-items: center; flex:1 }
  .spp-search-icon { position: absolute; left: 10px; color: #9ca3af; display: flex; }
  .spp-btn-export { display: flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 8px; border: 1px solid #e5e7eb; background: #fff; cursor: pointer; font-family: 'DM Sans', sans-serif; font-size: .82rem; color: #374151; font-weight: 500; transition: background .15s; }
  .spp-btn-export:hover { background: #f9fafb; }
  .ml-auto { margin-left: auto; }
  .spp-tabs { display: flex; gap: 2px; margin-bottom: 20px; border-bottom: 2px solid #f3f4f6; }
  .spp-tab { display: flex; align-items: center; gap: 7px; padding: 10px 16px 12px; border: none; background: none; cursor: pointer; font-family: 'DM Sans', sans-serif; font-size: .85rem; font-weight: 500; color: #9ca3af; border-bottom: 2px solid transparent; margin-bottom: -2px; transition: color .15s, border-color .15s; }
  .spp-tab:hover { color: #374151; }
  .spp-tab.act { color: #1a3a2a; border-bottom-color: #1a3a2a; }
  .spp-card { background: #fff; border-radius: 12px; border: 1px solid #f3f4f6; overflow: hidden; box-shadow: 0 1px 4px rgba(0,0,0,.04); }
  .spp-table-wrap { overflow-x: auto; }
  table.spp-table { width: 100%; border-collapse: collapse; font-size: .83rem; }
  .spp-table th { padding: 11px 14px; background: #fafafa; font-weight: 500; color: #6b7280; text-align: left; border-bottom: 1px solid #f3f4f6; white-space: nowrap; font-size: .78rem; }
  .spp-table td { padding: 12px 14px; border-bottom: 1px solid #f9fafb; color: #374151; vertical-align: middle; }
  .spp-table tr:last-child td { border-bottom: none; }
  .spp-table tr:hover td { background: #fafafa; }
  .spp-table tr.clickable { cursor: pointer; }
  .spp-empty { text-align: center; padding: 56px 0; color: #9ca3af; }
  .spp-empty-icon { font-size: 2rem; margin-bottom: 8px; }
  .spp-badge { display: inline-flex; align-items: center; gap: 4px; font-size: .72rem; font-weight: 500; padding: 3px 9px; border-radius: 99px; border: 1px solid transparent; white-space: nowrap; }
  .badge-lunas { background: #d1fae5; color: #065f46; border-color: #a7f3d0; }
  .badge-kurang { background: #fef3c7; color: #92400e; border-color: #fde68a; }
  .badge-belum { background: #fee2e2; color: #991b1b; border-color: #fecaca; }
  .spp-pagination { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-top: 1px solid #f3f4f6; font-size: .8rem; color: #6b7280; }
  .spp-pag-btns { display: flex; gap: 4px; }
  .spp-pag-btn { width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; border: 1px solid #e5e7eb; border-radius: 6px; background: #fff; cursor: pointer; font-size: .8rem; color: #374151; transition: background .12s; }
  .spp-pag-btn:hover:not(:disabled) { background: #f9fafb; }
  .spp-pag-btn.act { background: #1a3a2a; color: #fff; border-color: #1a3a2a; }
  .spp-pag-btn:disabled { opacity: .4; cursor: default; }
  .spp-input-wrap { max-width: 700px; }
  .spp-input-card { background: #fff; border-radius: 12px; border: 1px solid #f3f4f6; box-shadow: 0 1px 4px rgba(0,0,0,.04) }
  .spp-input-section { padding: 20px 24px; border-bottom: 1px solid #f3f4f6; }
  .spp-input-section:last-child { border-bottom: none; }
  .spp-sec-title { font-family: 'Lora', serif; font-size: .92rem; color: #111827; margin-bottom: 14px; font-weight: 600; }
  .spp-input { font-family: 'DM Sans', sans-serif; font-size: .84rem; color: #111827; border: 1px solid #e5e7eb; border-radius: 8px; padding: 8px 12px; outline: none; transition: border-color .15s; width: 100%; }
  .spp-input:focus { border-color: #1a3a2a; }
  .spp-siswa-card { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px; padding: 14px 16px; display: flex; align-items: center; gap: 14px; }
  .spp-siswa-av { width: 38px; height: 38px; border-radius: 9px; background: #1a3a2a; display: flex; align-items: center; justify-content: center; font-size: .75rem; font-weight: 600; color: #d1fae5; flex-shrink: 0; }
  .spp-siswa-nama { font-weight: 500; color: #111827; font-size: .88rem; }
  .spp-siswa-meta { font-size: .77rem; color: #6b7280; margin-top: 2px; }
  .spp-chip-wrap { display: flex; flex-wrap: wrap; gap: 8px; }
  .spp-chip { padding: 6px 14px; border-radius: 99px; border: 1.5px solid #e5e7eb; background: #fff; font-family: 'DM Sans', sans-serif; font-size: .8rem; color: #374151; cursor: pointer; transition: all .15s; }
  .spp-chip:hover { border-color: #1a3a2a; color: #1a3a2a; }
  .spp-chip.sel { background: #1a3a2a; border-color: #1a3a2a; color: #fff; font-weight: 500; }
  .spp-breakdown { border: 1px solid #e5e7eb; border-radius: 10px; overflow: hidden; }
  .spp-breakdown-row { display: flex; align-items: center; gap: 12px; padding: 10px 14px; border-bottom: 1px solid #f3f4f6; }
  .spp-breakdown-row:last-child { border-bottom: none; }
  .spp-breakdown-label { font-size: .82rem; color: #374151; min-width: 90px; }
  .spp-breakdown-input { font-family: 'DM Sans', sans-serif; font-size: .84rem; color: #111827; border: 1px solid #e5e7eb; border-radius: 7px; padding: 6px 10px; outline: none; width: 140px; transition: border-color .15s; }
  .spp-breakdown-input:focus { border-color: #1a3a2a; }
  .spp-breakdown-hint { font-size: .74rem; color: #9ca3af; }
  .spp-total-bar { display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; background: #f0fdf4; border-top: 1px solid #bbf7d0; font-size: .88rem; font-weight: 600; color: #1a3a2a; }
  .spp-btn-save { display: flex; align-items: center; gap: 7px; padding: 9px 20px; border-radius: 8px; border: none; background: #1a3a2a; color: #fff; cursor: pointer; font-family: 'DM Sans', sans-serif; font-size: .85rem; font-weight: 500; transition: background .15s; }
  .spp-btn-save:hover:not(:disabled) { background: #0f2618; }
  .spp-btn-save:disabled { opacity: .5; cursor: not-allowed; }
  .spp-audit { display: flex; align-items: center; gap: 6px; font-size: .76rem; color: #9ca3af; background: #f9fafb; padding: 8px 12px; border-radius: 8px; }
  .spp-toast { position: fixed; bottom: 24px; right: 24px; z-index: 100; background: #111827; color: #fff; padding: 12px 18px; border-radius: 10px; font-size: .84rem; display: flex; align-items: center; gap: 8px; box-shadow: 0 4px 20px rgba(0,0,0,.2); animation: toast-in .2s ease; }
  .spp-toast.green { background: #1a3a2a; }
  .spp-riwayat-filters { display: flex; flex-wrap: wrap; gap: 8px; padding: 14px 16px; border-bottom: 1px solid #f3f4f6; }
  .spp-items-chip { display: inline-flex; align-items: center; gap: 3px; font-size: .72rem; background: #f3f4f6; border-radius: 5px; padding: 2px 7px; color: #374151; }
  .spp-action-menu { position: absolute; right: 0; top: calc(100% + 4px); z-index: 20; background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; box-shadow: 0 4px 20px rgba(0,0,0,.12); padding: 5px; min-width: 160px; }
  .spp-action-item { display: flex; align-items: center; gap: 8px; width: 100%; padding: 8px 12px; border: none; background: none; cursor: pointer; border-radius: 7px; font-family: 'DM Sans', sans-serif; font-size: .82rem; color: #374151; transition: background .12s; text-align: left; }
  .spp-action-item:hover { background: #f9fafb; }
  .spp-action-item.danger { color: #dc2626; }
  .spp-action-item.danger:hover { background: #fef2f2; }
  .spp-action-btn { display: flex; align-items: center; gap: 5px; padding: 5px 10px; border: 1px solid #e5e7eb; border-radius: 7px; background: #fff; cursor: pointer; font-size: .78rem; color: #374151; transition: background .12s; font-family: 'DM Sans', sans-serif; position: relative; }
  .spp-action-btn:hover { background: #f9fafb; }
  .split-main { height: 27px; padding: 0 9px; border-radius: 6px 0 0 6px; font-family: 'DM Sans', sans-serif; font-size: .72rem; font-weight: 500; border: 1.5px solid #e5e7eb; border-right: none; cursor: pointer; display: flex; align-items: center; gap: 4px; background: #fff; color: #374151; transition: all .12s; white-space: nowrap; }
  .split-main:hover { background: #f9fafb; border-color: #d1d5db; }
  .split-caret { height: 27px; width: 22px; border-radius: 0 6px 6px 0; border: 1.5px solid #e5e7eb; background: #fff; color: #6b7280; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all .12s; }
  .split-caret:hover { background: #f9fafb; color: #374151; }
  .split-caret.open { background: #f3f4f6; }
  .spp-stats { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 20px; }
  .spp-stat-card { flex: 1; min-width: 140px; background: #fff; border: 1px solid #f3f4f6; border-radius: 10px; padding: 14px 16px; box-shadow: 0 1px 3px rgba(0,0,0,.04); }
  .spp-stat-label { font-size: .75rem; color: #6b7280; margin-bottom: 4px; }
  .spp-stat-val { font-family: 'Lora', serif; font-size: 1.3rem; font-weight: 600; color: #111827; }
  .spp-stat-val.red { color: #dc2626; }
  .spp-stat-val.green { color: #059669; }
  .spp-stat-val.amber { color: #d97706; }
  .spp-modal-ov { position: fixed; inset: 0; background: rgba(0,0,0,.45); z-index: 50; display: flex; align-items: flex-start; justify-content: center; padding: 40px 16px 40px; overflow-y: auto; }
  .spp-modal { background: #fff; border-radius: 16px; width: 100%; max-width: 560px; box-shadow: 0 20px 60px rgba(0,0,0,.2); animation: modal-in .22s ease; }
  .spp-modal-head { display: flex; align-items: center; justify-content: space-between; padding: 20px 24px 16px; border-bottom: 1px solid #f3f4f6; }
  .spp-modal-title { font-family: 'Lora', serif; font-size: 1rem; font-weight: 600; color: #111827; }
  .spp-modal-close { width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; border: none; background: none; cursor: pointer; color: #9ca3af; border-radius: 7px; transition: background .12s; }
  .spp-modal-close:hover { background: #f3f4f6; color: #374151; }
  .spp-modal-body { padding: 20px 24px; }
  .spp-modal-siswa { display: flex; align-items: center; gap: 12px; padding: 12px 14px; background: #f9fafb; border-radius: 10px; margin-bottom: 16px; }
  .spp-modal-av { width: 36px; height: 36px; border-radius: 8px; background: #1a3a2a; display: flex; align-items: center; justify-content: center; font-size: .7rem; font-weight: 600; color: #d1fae5; flex-shrink: 0; }
  .spp-modal-rows { border: 1px solid #f3f4f6; border-radius: 10px; overflow: hidden; }
  .spp-modal-row { display: flex; align-items: center; padding: 10px 14px; border-bottom: 1px solid #f9fafb; font-size: .83rem; }
  .spp-modal-row:last-child { border-bottom: none; }
  .spp-modal-bulan { flex: 1; color: #374151; }
  .spp-modal-nom { min-width: 110px; text-align: right; color: #374151; }
  .spp-modal-stat { margin-left: 10px; }
  .spp-confirm-modal { background: #fff; border-radius: 14px; width: 100%; max-width: 420px; box-shadow: 0 20px 60px rgba(0,0,0,.2); animation: modal-in .22s ease; padding: 28px; }
  .spp-confirm-icon { width: 52px; height: 52px; border-radius: 12px; background: #fee2e2; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; color: #dc2626; }
  .spp-confirm-title { font-family: 'Lora', serif; font-size: 1rem; font-weight: 600; text-align: center; color: #111827; margin-bottom: 8px; }
  .spp-confirm-desc { font-size: .82rem; color: #6b7280; text-align: center; line-height: 1.5; margin-bottom: 20px; }
  .spp-confirm-btns { display: flex; gap: 10px; }
  .spp-confirm-cancel { flex: 1; padding: 9px; border: 1px solid #e5e7eb; background: #fff; border-radius: 8px; font-family: 'DM Sans', sans-serif; font-size: .84rem; color: #374151; cursor: pointer; transition: background .12s; }
  .spp-confirm-cancel:hover { background: #f9fafb; }
  .spp-confirm-del { flex: 1; padding: 9px; border: none; background: #dc2626; color: #fff; border-radius: 8px; font-family: 'DM Sans', sans-serif; font-size: .84rem; font-weight: 500; cursor: pointer; transition: background .12s; }
  .spp-confirm-del:hover { background: #b91c1c; }
  .spp-nota-page { min-height: 100vh; background: #f1f0ed; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
  .spp-nota-topbar { background: #fff; border-bottom: 1px solid #e5e7eb; padding: 12px 20px; display: flex; align-items: center; gap: 12px; }
  .spp-nota-back { display: flex; align-items: center; gap: 6px; padding: 6px 12px; border: 1px solid #e5e7eb; border-radius: 8px; background: #fff; cursor: pointer; font-family: 'DM Sans', sans-serif; font-size: .82rem; color: #374151; transition: background .12s; }
  .spp-nota-back:hover { background: #f9fafb; }
  .spp-nota-title { font-family: 'Lora', serif; font-size: .95rem; color: #111827; }
  .spp-nota-actions { display: flex; gap: 8px; margin-left: auto; }
  .spp-nota-btn { display: flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 8px; border: 1px solid #e5e7eb; background: #fff; cursor: pointer; font-family: 'DM Sans', sans-serif; font-size: .82rem; color: #374151; font-weight: 500; transition: background .12s; }
  .spp-nota-btn:hover { background: #f9fafb; }
  .spp-nota-content { flex: 1; padding: 32px 16px 60px; display: flex; justify-content: center; }
`;

// ─── StatusBadge ──────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    Lunas: ["badge-lunas", "✓ Lunas"],
    Kurang: ["badge-kurang", "⚠ Kurang"],
    "Belum Bayar": ["badge-belum", "✗ Belum"],
    // fallback untuk nilai lowercase dari AdminSpp lama
    lunas: ["badge-lunas", "✓ Lunas"],
    kurang: ["badge-kurang", "⚠ Kurang"],
    belum: ["badge-belum", "✗ Belum"],
  };
  const [cls, label] = map[status] || ["badge-belum", status];
  return <span className={`spp-badge ${cls}`}>{label}</span>;
}

// ─── renderNotaToCanvas (Canvas API) ─────────────────────────────────────────
function renderNotaToCanvas({ notaId, siswa, sekolah, history, tanggalFull }) {
  const scale = 2;
  const W = 480;
  const itemCount = history.items.length;
  const estimH = 280 + 5 * 26 + 20 + itemCount * 26 + 80 + 80;
  const canvas = document.createElement("canvas");
  canvas.width = W * scale;
  canvas.height = estimH * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  ctx.fillStyle = "#f8f7f5";
  ctx.fillRect(0, 0, W, estimH);
  const cx = 16,
    cy = 16,
    cw = W - 32;
  ctx.shadowColor = "rgba(6,78,59,0.12)";
  ctx.shadowBlur = 32;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(cx, cy, cw, estimH - 32, 20);
  ctx.fill();
  ctx.shadowBlur = 0;
  const headerH = 200;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(cx, cy, cw, headerH, [20, 20, 0, 0]);
  ctx.clip();
  ctx.fillStyle = "#064e3b";
  ctx.fillRect(cx, cy, cw, headerH);
  ctx.restore();
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.font = "bold 10px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("LPIH MALINAU", W / 2, cy + 22);
  ctx.beginPath();
  ctx.arc(W / 2, cy + 90, 36, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.15)";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(W / 2, cy + 90, 26, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#064e3b";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(W / 2 - 11, cy + 90);
  ctx.lineTo(W / 2 - 3, cy + 99);
  ctx.lineTo(W / 2 + 13, cy + 78);
  ctx.stroke();
  ctx.fillStyle = "#a7f3d0";
  ctx.font = "bold 9px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("TRANSAKSI SUKSES", W / 2, cy + 132);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 28px serif";
  ctx.textAlign = "center";
  ctx.fillText(rupiahFull(history.total), W / 2, cy + 165);
  let y = cy + headerH;
  const scallR = 10,
    scallN = 9,
    scallS = cw / (scallN + 1);
  ctx.fillStyle = "#f8f7f5";
  ctx.beginPath();
  ctx.arc(cx, y, scallR, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + cw, y, scallR, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 1; i <= scallN; i++) {
    ctx.fillStyle = "#f8f7f5";
    ctx.beginPath();
    ctx.arc(cx + i * scallS, y, scallR - 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = "#e5e7e6";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx + scallR, y);
  ctx.lineTo(cx + cw - scallR, y);
  ctx.stroke();
  ctx.setLineDash([]);
  y += 22;
  ctx.fillStyle = "#a8a29e";
  ctx.font = "9px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("ID Transaksi", W / 2, y);
  y += 14;
  ctx.fillStyle = "#57534e";
  ctx.font = "bold 9px monospace";
  ctx.textAlign = "center";
  ctx.fillText(notaId, W / 2, y);
  y += 22;
  const secX = cx + 16,
    secW = cw - 32;
  function drawBox(title, rows) {
    const boxH = 26 + rows.length * 26 + 12;
    ctx.fillStyle = "#fafaf9";
    ctx.beginPath();
    ctx.roundRect(secX, y, secW, boxH, 10);
    ctx.fill();
    ctx.strokeStyle = "#f0efed";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = "#065f46";
    ctx.font = "bold 8px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(title, secX + 12, y + 16);
    y += 28;
    for (const [lbl, val] of rows) {
      ctx.fillStyle = "#a8a29e";
      ctx.font = "9px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(lbl, secX + 12, y);
      ctx.fillStyle = "#1c1917";
      ctx.font = "bold 9px sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(val, secX + secW - 12, y);
      y += 26;
    }
    y += 10;
  }
  drawBox("DATA TRANSAKSI", [
    ["Nama Siswa", siswa.nama],
    ["NISN", siswa.nisn],
    ["Sekolah", sekolah?.nama || "-"],
    ["Tgl Pembayaran", tanggalFull],
    ["Jenis Pembayaran", "Cash"],
  ]);
  const detH = 26 + history.items.length * 26 + 14 + 28 + 12;
  ctx.fillStyle = "#fafaf9";
  ctx.beginPath();
  ctx.roundRect(secX, y, secW, detH, 10);
  ctx.fill();
  ctx.strokeStyle = "#f0efed";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "#065f46";
  ctx.font = "bold 8px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("DETAIL PEMBAYARAN", secX + 12, y + 16);
  y += 28;
  for (const it of history.items) {
    ctx.fillStyle = "#78716c";
    ctx.font = "9px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("• " + formatBulanPanjang(it.bulan), secX + 12, y);
    ctx.fillStyle = "#1c1917";
    ctx.font = "bold 9px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(rupiahFull(it.nominal), secX + secW - 12, y);
    y += 26;
  }
  y += 6;
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = "#d6d3d1";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(secX + 12, y);
  ctx.lineTo(secX + secW - 12, y);
  ctx.stroke();
  ctx.setLineDash([]);
  y += 14;
  ctx.fillStyle = "#064e3b";
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("Total Pembayaran", secX + 12, y);
  ctx.font = "bold 12px serif";
  ctx.textAlign = "right";
  ctx.fillText(rupiahFull(history.total), secX + secW - 12, y);
  y += 20;
  y += 18;
  ctx.fillStyle = "#a8a29e";
  ctx.font = "8px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Struk ini adalah bukti pembayaran yang sah.", W / 2, y);
  y += 13;
  ctx.fillText("Simpan sebagai bukti transaksi Anda.", W / 2, y);
  y += 24;
  const finalH = y + 20;
  const fc = document.createElement("canvas");
  fc.width = W * scale;
  fc.height = finalH * scale;
  fc.getContext("2d").drawImage(canvas, 0, 0);
  return fc.toDataURL("image/png");
}

// ─── Modal Detail Tagihan ─────────────────────────────────────────────────────
function ModalDetailTagihan({ siswa, tagihanRows, sekolahNama, onClose }) {
  return (
    <div
      className="spp-modal-ov"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="spp-modal">
        <div className="spp-modal-head">
          <div className="spp-modal-title">Detail Tagihan</div>
          <button className="spp-modal-close" onClick={onClose}>
            <Ic.x />
          </button>
        </div>
        <div className="spp-modal-body">
          <div className="spp-modal-siswa">
            <div className="spp-modal-av">
              {siswa.nama
                .split(" ")
                .map((w) => w[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()}
            </div>
            <div>
              <div
                style={{
                  fontWeight: 500,
                  fontSize: ".88rem",
                  color: "#111827",
                }}
              >
                {siswa.nama}
              </div>
              <div style={{ fontSize: ".75rem", color: "#6b7280" }}>
                {siswa.nisn} · {sekolahNama} · Kelas {siswa.kelas}
              </div>
            </div>
          </div>
          <div className="spp-modal-rows">
            {tagihanRows.map((t) => (
              <div key={t.bulan} className="spp-modal-row">
                <div className="spp-modal-bulan">
                  {formatBulanLabel(t.bulan)}
                </div>
                <div className="spp-modal-nom">
                  <div style={{ fontSize: ".83rem" }}>
                    {rupiahFull(t.nominal)}
                  </div>
                  {t.paid > 0 && (
                    <div style={{ fontSize: ".72rem", color: "#9ca3af" }}>
                      Terbayar: {rupiahFull(t.paid)}
                    </div>
                  )}
                </div>
                <div className="spp-modal-stat">
                  <StatusBadge status={t.statusLabel || t.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── TAB: TAGIHAN ─────────────────────────────────────────────────────────────
function TabTagihan({
  filterSekolah,
  filterTA,
  filterSearch,
  filterStatus,
  admin,
  sekolahList,
  tagihanHook,
  db,
}) {
  const PER_PAGE = 15;
  const [page, setPage] = useState(1);
  const [detailRow, setDetailRow] = useState(null);

  const isSA = admin.role === "superadmin";
  const sekolahMap = Object.fromEntries(sekolahList.map((s) => [s.id, s]));

  const allSiswa = isSA
    ? db.getAll("siswa")
    : db.findWhere("siswa", { sekolah_id: admin.sekolah_id });

  const rows = allSiswa
    .filter((s) => {
      if (filterSekolah && s.sekolah_id !== filterSekolah) return false;
      const { tagihan } = tagihanHook.getTagihanWithStatus(s.id, filterTA);
      return tagihan.length > 0;
    })
    .map((s) => {
      const { tagihan, arsip } = tagihanHook.getTagihanWithStatus(
        s.id,
        filterTA,
      );
      const semua = [...arsip, ...tagihan];
      const totalNominal = semua.reduce((sum, t) => sum + t.nominal, 0);
      const totalSisa = semua.reduce((sum, t) => sum + t.sisa, 0);
      const anyBelum = semua.some((t) => t.statusLabel === "Belum Bayar");
      const anyKurang = semua.some((t) => t.statusLabel === "Kurang");
      const statusRingkas = anyBelum
        ? "Belum Bayar"
        : anyKurang
          ? "Kurang"
          : "Lunas";
      return {
        siswa: s,
        tagihanRows: semua,
        totalNominal,
        totalSisa,
        statusRingkas,
      };
    })
    .filter((r) => {
      if (filterStatus && filterStatus !== r.statusRingkas) return false;
      if (filterSearch) {
        const q = filterSearch.toLowerCase();
        if (
          !r.siswa.nama.toLowerCase().includes(q) &&
          !r.siswa.nisn.includes(q)
        )
          return false;
      }
      return true;
    });

  useEffect(() => {
    setPage(1);
  }, [filterSekolah, filterTA, filterStatus, filterSearch]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const paged = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const totalTagihan = rows.reduce((s, r) => s + r.totalNominal, 0);
  const totalTunggakan = rows.reduce((s, r) => s + r.totalSisa, 0);
  const jumlahBelum = rows.filter((r) => r.statusRingkas !== "Lunas").length;

  return (
    <>
      <div className="spp-stats">
        <div className="spp-stat-card">
          <div className="spp-stat-label">Total Siswa</div>
          <div className="spp-stat-val">{rows.length}</div>
        </div>
        <div className="spp-stat-card">
          <div className="spp-stat-label">Total Nominal</div>
          <div className="spp-stat-val">{rupiah(totalTagihan)}</div>
        </div>
        <div className="spp-stat-card">
          <div className="spp-stat-label">Tunggakan</div>
          <div className="spp-stat-val red">{rupiah(totalTunggakan)}</div>
        </div>
        <div className="spp-stat-card">
          <div className="spp-stat-label">Ada Tunggakan</div>
          <div className="spp-stat-val amber">{jumlahBelum} siswa</div>
        </div>
      </div>

      <div className="spp-card">
        <div className="spp-table-wrap">
          <table className="spp-table">
            <thead>
              <tr>
                <th>Nama Siswa</th>
                <th>Sekolah</th>
                <th>Kelas</th>
                <th>Total Nominal</th>
                <th>Sisa Tagihan</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan="6">
                    <div className="spp-empty">
                      <div className="spp-empty-icon">📋</div>
                      <div>Tidak ada data tagihan</div>
                    </div>
                  </td>
                </tr>
              ) : (
                paged.map((r) => (
                  <tr
                    key={r.siswa.id}
                    className="clickable"
                    onClick={() => setDetailRow(r)}
                  >
                    <td>
                      <div style={{ fontWeight: 500, color: "#111827" }}>
                        {r.siswa.nama}
                      </div>
                      <div style={{ fontSize: ".74rem", color: "#9ca3af" }}>
                        {r.siswa.nisn}
                      </div>
                    </td>
                    <td style={{ color: "#6b7280" }}>
                      {sekolahMap[r.siswa.sekolah_id]?.nama || "-"}
                    </td>
                    <td style={{ color: "#6b7280" }}>{r.siswa.kelas}</td>
                    <td>{rupiahFull(r.totalNominal)}</td>
                    <td>
                      {r.totalSisa > 0 ? (
                        <span style={{ color: "#dc2626", fontWeight: 500 }}>
                          {rupiahFull(r.totalSisa)}
                        </span>
                      ) : (
                        <span style={{ color: "#9ca3af" }}>—</span>
                      )}
                    </td>
                    <td>
                      <StatusBadge status={r.statusRingkas} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {rows.length > PER_PAGE && (
          <div className="spp-pagination">
            <span>
              {(page - 1) * PER_PAGE + 1}–
              {Math.min(page * PER_PAGE, rows.length)} dari {rows.length} siswa
            </span>
            <div className="spp-pag-btns">
              <button
                className="spp-pag-btn"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                ‹
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => Math.abs(p - page) <= 2)
                .map((p) => (
                  <button
                    key={p}
                    className={`spp-pag-btn ${p === page ? "act" : ""}`}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </button>
                ))}
              <button
                className="spp-pag-btn"
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                ›
              </button>
            </div>
          </div>
        )}
      </div>

      {detailRow && (
        <ModalDetailTagihan
          siswa={detailRow.siswa}
          tagihanRows={detailRow.tagihanRows}
          sekolahNama={sekolahMap[detailRow.siswa.sekolah_id]?.nama || "-"}
          onClose={() => setDetailRow(null)}
        />
      )}
    </>
  );
}

// ─── TAB: INPUT PEMBAYARAN ────────────────────────────────────────────────────
function TabInputBayar({
  admin,
  sekolahList,
  sppHook,
  tagihanHook,
  db,
  filterTA,
  showToast,
}) {
  const [searchQ, setSearchQ] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [selectedSiswa, setSelectedSiswa] = useState(null);
  const [selectedChips, setSelectedChips] = useState([]);
  const [breakdownVals, setBreakdownVals] = useState({});

  const isSA = admin.role === "superadmin";
  const sekolahMap = Object.fromEntries(sekolahList.map((s) => [s.id, s]));
  const siswaList = isSA
    ? db.getAll("siswa")
    : db.findWhere("siswa", { sekolah_id: admin.sekolah_id });

  function handleSearch(q) {
    setSearchQ(q);
    setSelectedSiswa(null);
    setSelectedChips([]);
    setBreakdownVals({});
    if (!q.trim()) {
      setSearchResults([]);
      return;
    }
    const lq = q.toLowerCase();
    setSearchResults(
      siswaList
        .filter((s) => s.nama.toLowerCase().includes(lq) || s.nisn.includes(q))
        .slice(0, 6),
    );
  }

  function handleSelectSiswa(s) {
    setSelectedSiswa(s);
    setSearchQ(s.nama);
    setSearchResults([]);
    setSelectedChips([]);
    setBreakdownVals({});
  }

  const outstanding = selectedSiswa
    ? tagihanHook.getTagihanOutstanding(selectedSiswa.id, filterTA)
    : [];

  function toggleChip(bulan) {
    setSelectedChips((prev) => {
      const isOn = prev.includes(bulan);
      const next = isOn
        ? prev.filter((b) => b !== bulan)
        : [...prev, bulan].sort();
      if (!isOn) {
        const tag = outstanding.find((t) => t.bulan === bulan);
        setBreakdownVals((bv) => ({
          ...bv,
          [bulan]: tag ? String(tag.sisa) : "0",
        }));
      }
      return next;
    });
  }

  function handleBreakdownChange(bulan, val) {
    setBreakdownVals((bv) => ({ ...bv, [bulan]: val }));
  }

  const totalDibayar = selectedChips.reduce((sum, b) => {
    const v = parseInt((breakdownVals[b] || "0").replace(/\D/g, ""), 10) || 0;
    return sum + v;
  }, 0);

  const canSave = selectedSiswa && selectedChips.length > 0 && totalDibayar > 0;

  function handleSimpan() {
    if (!canSave) return;
    const items = selectedChips
      .map((b) => ({
        bulan: b,
        nominal:
          parseInt((breakdownVals[b] || "0").replace(/\D/g, ""), 10) || 0,
      }))
      .filter((it) => it.nominal > 0);
    if (!items.length) return;

    const jumlahBayar = items.reduce((s, it) => s + it.nominal, 0);
    const result = sppHook.simpanPembayaran({
      siswaId: selectedSiswa.id,
      jumlahBayar,
      tahunAjaran: filterTA,
      auditTrail: {
        input_oleh: admin.id,
        input_nama: admin.nama,
        input_role: admin.role,
      },
    });

    if (result.success) {
      showToast("Pembayaran berhasil dicatat", "green");
      setSelectedSiswa(null);
      setSearchQ("");
      setSelectedChips([]);
      setBreakdownVals({});
      setSearchResults([]);
    } else {
      showToast(result.error || "Gagal menyimpan pembayaran", "default");
    }
  }

  return (
    <div className="spp-input-wrap">
      <div className="spp-input-card">
        {/* Step 1: Cari Siswa */}
        <div className="spp-input-section">
          <div className="spp-sec-title">1. Cari Siswa</div>
          <div style={{ position: "relative" }}>
            <div className="spp-search-wrap" style={{ width: "100%" }}>
              <span className="spp-search-icon">
                <Ic.search />
              </span>
              <input
                className="spp-input"
                style={{ paddingLeft: 34 }}
                placeholder="Ketik nama atau NISN siswa..."
                value={searchQ}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
            {searchResults.length > 0 && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 4px)",
                  left: 0,
                  right: 0,
                  zIndex: 10,
                  background: "#fff",
                  border: "1px solid #e5e7eb",
                  borderRadius: 10,
                  boxShadow: "0 4px 20px rgba(0,0,0,.1)",
                  overflow: "hidden",
                }}
              >
                {searchResults.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => handleSelectSiswa(s)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      width: "100%",
                      padding: "9px 14px",
                      border: "none",
                      background: "none",
                      cursor: "pointer",
                      borderBottom: "1px solid #f9fafb",
                      fontFamily: "'DM Sans', sans-serif",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = "#f9fafb")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = "none")
                    }
                  >
                    <div
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 7,
                        background: "#1a3a2a",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: ".68rem",
                        fontWeight: 600,
                        color: "#d1fae5",
                        flexShrink: 0,
                      }}
                    >
                      {s.nama
                        .split(" ")
                        .map((w) => w[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase()}
                    </div>
                    <div style={{ textAlign: "left" }}>
                      <div
                        style={{
                          fontSize: ".84rem",
                          fontWeight: 500,
                          color: "#111827",
                        }}
                      >
                        {s.nama}
                      </div>
                      <div style={{ fontSize: ".74rem", color: "#9ca3af" }}>
                        {s.nisn} · {sekolahMap[s.sekolah_id]?.nama || "-"} ·
                        Kelas {s.kelas}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
          {selectedSiswa && (
            <div className="spp-siswa-card" style={{ marginTop: 12 }}>
              <div className="spp-siswa-av">
                {selectedSiswa.nama
                  .split(" ")
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase()}
              </div>
              <div>
                <div className="spp-siswa-nama">{selectedSiswa.nama}</div>
                <div className="spp-siswa-meta">
                  {selectedSiswa.nisn} ·{" "}
                  {sekolahMap[selectedSiswa.sekolah_id]?.nama || "-"} · Kelas{" "}
                  {selectedSiswa.kelas}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Step 2: Pilih Bulan */}
        {selectedSiswa && (
          <div className="spp-input-section">
            <div className="spp-sec-title">2. Pilih Bulan yang Dibayar</div>
            {outstanding.length === 0 ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "12px 14px",
                  background: "#f0fdf4",
                  borderRadius: 10,
                  color: "#065f46",
                  fontSize: ".83rem",
                }}
              >
                <Ic.check /> Semua tagihan sudah lunas
              </div>
            ) : (
              <div className="spp-chip-wrap">
                {outstanding.map((t) => (
                  <button
                    key={t.bulan}
                    className={`spp-chip ${selectedChips.includes(t.bulan) ? "sel" : ""}`}
                    onClick={() => toggleChip(t.bulan)}
                  >
                    {formatBulanLabel(t.bulan)}
                    {t.statusLabel === "Kurang" && (
                      <span
                        style={{
                          marginLeft: 4,
                          opacity: 0.7,
                          fontSize: ".7rem",
                        }}
                      >
                        (sisa)
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Nominal per bulan */}
        {selectedSiswa && selectedChips.length > 0 && (
          <div className="spp-input-section">
            <div className="spp-sec-title">3. Nominal per Bulan</div>
            <div className="spp-breakdown">
              {selectedChips.map((b) => {
                const tag = outstanding.find((t) => t.bulan === b);
                return (
                  <div key={b} className="spp-breakdown-row">
                    <div className="spp-breakdown-label">
                      {formatBulanLabel(b)}
                    </div>
                    <input
                      className="spp-breakdown-input"
                      value={breakdownVals[b] || ""}
                      onChange={(e) => handleBreakdownChange(b, e.target.value)}
                      inputMode="numeric"
                      placeholder="0"
                    />
                    {tag && (
                      <div className="spp-breakdown-hint">
                        max {rupiahFull(tag.sisa)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="spp-total-bar">
              <span>Total Dibayar</span>
              <span>{rupiahFull(totalDibayar)}</span>
            </div>
          </div>
        )}

        {/* Audit + Simpan */}
        {selectedSiswa && outstanding.length > 0 && (
          <div className="spp-input-section">
            <div className="spp-audit" style={{ marginBottom: 14 }}>
              <Ic.info />
              Akan dicatat atas nama: <strong>{admin.nama}</strong> (
              {admin.role === "superadmin" ? "Superadmin" : "Admin Sekolah"}) ·{" "}
              {new Date().toLocaleDateString("id-ID")}
            </div>
            <button
              className="spp-btn-save"
              disabled={!canSave}
              onClick={handleSimpan}
            >
              <Ic.check /> Simpan Pembayaran
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Nota Page ────────────────────────────────────────────────────────────────
function NotaPage({ historyId, historyHook, db, sekolahList, onBack }) {
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const h = historyHook.getHistoryById(historyId);
  const sekolahMap = Object.fromEntries(sekolahList.map((s) => [s.id, s]));

  if (!h)
    return (
      <div className="spp-nota-page">
        <div
          className="spp-nota-content"
          style={{ display: "flex", justifyContent: "center" }}
        >
          <div style={{ padding: 40, textAlign: "center", color: "#9ca3af" }}>
            Nota tidak ditemukan.
          </div>
        </div>
      </div>
    );

  const siswa = db.getById("siswa", h.siswa_id);
  const sekolah = siswa ? sekolahMap[siswa.sekolah_id] : null;
  const notaId = generateNotaId(siswa?.nisn, h.tanggal);
  const tanggalFull = formatTanggalFull(h.tanggal);

  function handleDownload() {
    if (!siswa) return;
    setDownloading(true);
    try {
      const dataUrl = renderNotaToCanvas({
        notaId,
        siswa,
        sekolah,
        history: h,
        tanggalFull,
      });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `Nota-SPP-${siswa.nisn}-${notaId}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setDownloading(false);
    }
  }

  function handleShareWA() {
    const teks = `*Bukti Pembayaran SPP*\n\nNama: ${siswa?.nama}\nTanggal: ${tanggalFull}\nTotal: ${rupiahFull(h.total)}\n\nID: ${notaId}`;
    window.open(
      `https://api.whatsapp.com/send?text=${encodeURIComponent(teks)}`,
      "_blank",
    );
  }

  return (
    <div className="spp-nota-page">
      <div
        className="spp-nota-content"
        style={{ display: "flex", justifyContent: "center" }}
      >
        <div
          style={{
            maxWidth: 420,
            width: "100%",
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 24,
              overflow: "hidden",
              boxShadow: "0 20px 60px rgba(6,78,59,.18)",
            }}
          >
            {/* Header hijau */}
            <div
              style={{
                background: "#064e3b",
                padding: "28px 24px 40px",
                textAlign: "center",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: -32,
                  right: -32,
                  width: 128,
                  height: 128,
                  borderRadius: "50%",
                  background: "rgba(255,255,255,.05)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: -16,
                  left: -24,
                  width: 96,
                  height: 96,
                  borderRadius: "50%",
                  background: "rgba(255,255,255,.05)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: 16,
                  left: 20,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  opacity: 0.5,
                }}
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="2.2"
                >
                  <path d="M12 3L2 9l10 6 10-6-10-6z" />
                  <path d="M2 17l10 6 10-6" />
                </svg>
                <span
                  style={{
                    color: "#fff",
                    fontSize: ".7rem",
                    fontWeight: 600,
                    letterSpacing: ".05em",
                  }}
                >
                  LPIH Malinau
                </span>
              </div>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  background: "rgba(255,255,255,.15)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 16px",
                  boxShadow: "0 0 0 4px rgba(255,255,255,.1)",
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    background: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#064e3b"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
              </div>
              <p
                style={{
                  color: "#a7f3d0",
                  fontSize: ".7rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: ".12em",
                  marginBottom: 6,
                }}
              >
                Transaksi Sukses
              </p>
              <p
                style={{
                  color: "#fff",
                  fontFamily: "'Lora', serif",
                  fontSize: "2rem",
                  fontWeight: 700,
                }}
              >
                {rupiahFull(h.total)}
              </p>
              <p style={{ color: "#6ee7b7", fontSize: ".75rem", marginTop: 6 }}>
                {tanggalFull}
              </p>
            </div>

            {/* Scallop atas */}
            <div
              style={{ background: "#064e3b", height: 0, position: "relative" }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 0,
                  transform: "translateY(-50%)",
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "0 12px",
                  pointerEvents: "none",
                }}
              >
                {Array.from({ length: 9 }).map((_, i) => (
                  <div
                    key={i}
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: "50%",
                      background: "#f1f0ed",
                    }}
                  />
                ))}
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 28,
                  right: 28,
                  top: 0,
                  borderTop: "2px dashed rgba(214,211,209,.6)",
                }}
              />
            </div>

            {/* Body */}
            <div style={{ background: "#f8f7f5", padding: "28px 20px 8px" }}>
              <div style={{ textAlign: "center", marginBottom: 16 }}>
                <p
                  style={{
                    fontSize: ".7rem",
                    color: "#a8a29e",
                    marginBottom: 3,
                  }}
                >
                  ID Transaksi
                </p>
                <p
                  style={{
                    fontFamily: "monospace",
                    fontSize: ".72rem",
                    fontWeight: 700,
                    color: "#57534e",
                    letterSpacing: ".05em",
                    wordBreak: "break-all",
                  }}
                >
                  {notaId}
                </p>
              </div>

              {/* Data Transaksi */}
              <div
                style={{
                  background: "#fff",
                  borderRadius: 16,
                  padding: "16px 20px",
                  marginBottom: 12,
                  boxShadow: "0 1px 3px rgba(0,0,0,.05)",
                }}
              >
                <p
                  style={{
                    fontSize: ".68rem",
                    fontWeight: 700,
                    color: "#065f46",
                    textTransform: "uppercase",
                    letterSpacing: ".1em",
                    marginBottom: 12,
                  }}
                >
                  Data Transaksi
                </p>
                {[
                  ["Nama Siswa", siswa?.nama],
                  ["NISN", siswa?.nisn],
                  ["Sekolah", sekolah?.nama || "-"],
                  ["Tgl Pembayaran", tanggalFull],
                  ["Jenis Pembayaran", "Cash"],
                ].map(([lbl, val]) => (
                  <div
                    key={lbl}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 12,
                      marginBottom: 10,
                    }}
                  >
                    <span
                      style={{
                        fontSize: ".75rem",
                        color: "#a8a29e",
                        flexShrink: 0,
                      }}
                    >
                      {lbl}
                    </span>
                    <span
                      style={{
                        fontSize: ".75rem",
                        fontWeight: 600,
                        color: "#1c1917",
                        textAlign: "right",
                      }}
                    >
                      {val}
                    </span>
                  </div>
                ))}
              </div>

              {/* Detail Pembayaran */}
              <div
                style={{
                  background: "#fff",
                  borderRadius: 16,
                  padding: "16px 20px",
                  marginBottom: 12,
                  boxShadow: "0 1px 3px rgba(0,0,0,.05)",
                }}
              >
                <p
                  style={{
                    fontSize: ".68rem",
                    fontWeight: 700,
                    color: "#065f46",
                    textTransform: "uppercase",
                    letterSpacing: ".1em",
                    marginBottom: 12,
                  }}
                >
                  Detail Pembayaran
                </p>
                {h.items.map((it, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 10,
                    }}
                  >
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 8 }}
                    >
                      <div
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          background: "#10b981",
                          flexShrink: 0,
                        }}
                      />
                      <span style={{ fontSize: ".75rem", color: "#57534e" }}>
                        {formatBulanPanjang(it.bulan)}
                      </span>
                    </div>
                    <span
                      style={{
                        fontSize: ".75rem",
                        fontWeight: 700,
                        color: "#1c1917",
                        fontFamily: "monospace",
                      }}
                    >
                      {rupiahFull(it.nominal)}
                    </span>
                  </div>
                ))}
                <div
                  style={{
                    borderTop: "2px dashed #e7e5e4",
                    paddingTop: 12,
                    marginTop: 4,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontSize: ".84rem",
                      fontWeight: 700,
                      color: "#1c1917",
                    }}
                  >
                    Total Pembayaran
                  </span>
                  <span
                    style={{
                      fontFamily: "'Lora', serif",
                      fontSize: ".95rem",
                      fontWeight: 700,
                      color: "#065f46",
                    }}
                  >
                    {rupiahFull(h.total)}
                  </span>
                </div>
              </div>

              <div
                style={{
                  textAlign: "center",
                  padding: "8px 0 16px",
                  color: "#a8a29e",
                  fontSize: ".72rem",
                  lineHeight: 1.6,
                }}
              >
                Struk ini adalah bukti pembayaran yang sah.
                <br />
                Simpan sebagai bukti transaksi Anda.
              </div>
            </div>

            {/* Scallop bawah */}
            <div
              style={{ background: "#f8f7f5", height: 0, position: "relative" }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 0,
                  transform: "translateY(-50%)",
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "0 12px",
                  pointerEvents: "none",
                }}
              >
                {Array.from({ length: 9 }).map((_, i) => (
                  <div
                    key={i}
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: "50%",
                      background: "#fff",
                    }}
                  />
                ))}
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 28,
                  right: 28,
                  top: 0,
                  borderTop: "2px dashed rgba(214,211,209,.6)",
                }}
              />
            </div>

            {/* Action */}
            <div style={{ background: "#fff", padding: "28px 20px 20px" }}>
              <button
                onClick={handleDownload}
                disabled={downloading}
                style={{
                  width: "100%",
                  padding: "13px",
                  borderRadius: 14,
                  border: "none",
                  cursor: downloading ? "not-allowed" : "pointer",
                  fontFamily: "'DM Sans',sans-serif",
                  fontSize: ".85rem",
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  marginBottom: 10,
                  transition: "all .2s",
                  background: downloaded ? "#f0fdf4" : "#064e3b",
                  color: downloaded ? "#065f46" : "#fff",
                  opacity: downloading ? 0.6 : 1,
                }}
              >
                {downloading ? (
                  <>
                    <Ic.spin /> Menyiapkan gambar…
                  </>
                ) : downloaded ? (
                  <>
                    <Ic.check /> Berhasil diunduh!
                  </>
                ) : (
                  <>
                    <Ic.download /> Unduh Nota (PNG)
                  </>
                )}
              </button>
              <button
                onClick={onBack}
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: 14,
                  border: "1px solid #e7e5e4",
                  background: "#fff",
                  cursor: "pointer",
                  fontFamily: "'DM Sans',sans-serif",
                  fontSize: ".84rem",
                  color: "#78716c",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  transition: "all .15s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "#6ee7b7";
                  e.currentTarget.style.color = "#065f46";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "#e7e5e4";
                  e.currentTarget.style.color = "#78716c";
                }}
              >
                <Ic.back /> Kembali ke Riwayat
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── TAB: RIWAYAT ─────────────────────────────────────────────────────────────
function TabRiwayat({
  admin,
  historyHook,
  db,
  sekolahList,
  showToast,
  onLihatNota,
  onHapusPembayaran,
}) {
  const [filterAdmin, setFilterAdmin] = useState("");
  const [filterSearch, setFilterSearch] = useState("");
  const PER_PAGE = 15;
  const [page, setPage] = useState(1);
  const [openMenu, setOpenMenu] = useState(null);
  const menuRef = useRef(null);

  const isSA = admin.role === "superadmin";
  const sekolahMap = Object.fromEntries(sekolahList.map((s) => [s.id, s]));

  useEffect(() => {
    if (!openMenu) return;
    const fn = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target))
        setOpenMenu(null);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, [openMenu]);

  // getAllHistory sudah embed siswa+sekolah info
  const allHistory = historyHook.getAllHistory(isSA ? null : admin.sekolah_id);

  const adminList = [...new Set(allHistory.map((h) => h.input_nama))].sort();

  const rows = allHistory.filter((h) => {
    if (filterAdmin && h.input_nama !== filterAdmin) return false;
    if (filterSearch) {
      const q = filterSearch.toLowerCase();
      if (
        !h.siswa_nama.toLowerCase().includes(q) &&
        !(h.siswa_nisn || "").includes(q)
      )
        return false;
    }
    return true;
  });

  useEffect(() => {
    setPage(1);
  }, [filterAdmin, filterSearch]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const paged = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const totalMasuk = rows.reduce((s, r) => s + r.total, 0);

  return (
    <>
      <div className="spp-stats">
        <div className="spp-stat-card">
          <div className="spp-stat-label">Total Transaksi</div>
          <div className="spp-stat-val">{rows.length}</div>
        </div>
        <div className="spp-stat-card">
          <div className="spp-stat-label">Total Masuk</div>
          <div className="spp-stat-val green">{rupiah(totalMasuk)}</div>
        </div>
      </div>

      <div className="spp-card">
        <div className="spp-riwayat-filters">
          <div className="spp-search-wrap">
            <span className="spp-search-icon">
              <Ic.search />
            </span>
            <input
              className="spp-search"
              placeholder="Cari nama/NISN siswa..."
              value={filterSearch}
              onChange={(e) => {
                setFilterSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <select
            className="spp-select"
            value={filterAdmin}
            onChange={(e) => {
              setFilterAdmin(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Semua Admin</option>
            {adminList.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        <div className="spp-table-wrap">
          <table className="spp-table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Nama Siswa</th>
                <th>Sekolah</th>
                <th>Detail Bulan</th>
                <th>Total</th>
                <th>Dicatat Oleh</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan="7">
                    <div className="spp-empty">
                      <div className="spp-empty-icon">🗂️</div>
                      <div>Belum ada riwayat pembayaran</div>
                    </div>
                  </td>
                </tr>
              ) : (
                paged.map((h) => (
                  <tr key={h.id}>
                    <td style={{ whiteSpace: "nowrap", color: "#6b7280" }}>
                      {new Date(h.tanggal).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td>
                      <div style={{ fontWeight: 500, color: "#111827" }}>
                        {h.siswa_nama}
                      </div>
                      <div style={{ fontSize: ".74rem", color: "#9ca3af" }}>
                        {h.siswa_nisn}
                      </div>
                    </td>
                    <td style={{ color: "#6b7280" }}>{h.sekolah_nama}</td>
                    <td>
                      <div
                        style={{ display: "flex", flexWrap: "wrap", gap: 4 }}
                      >
                        {(h.items || []).map((it, i) => (
                          <span key={i} className="spp-items-chip">
                            {formatBulanLabel(it.bulan)}:{" "}
                            {rupiahFull(it.nominal)}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td style={{ fontWeight: 600, color: "#1a3a2a" }}>
                      {rupiahFull(h.total)}
                    </td>
                    <td>
                      <div style={{ fontSize: ".83rem", color: "#374151" }}>
                        {h.input_nama}
                      </div>
                      <div style={{ fontSize: ".72rem", color: "#9ca3af" }}>
                        {h.input_role === "superadmin"
                          ? "Superadmin"
                          : "Admin Sekolah"}
                      </div>
                    </td>
                    <td style={{ position: "relative" }}>
                      <div
                        ref={openMenu === h.id ? menuRef : null}
                        style={{ position: "relative", display: "inline-flex" }}
                      >
                        <button
                          className="split-main"
                          style={{ borderRadius: "6px 0 0 6px" }}
                          onClick={() => {
                            setOpenMenu(null);
                            onLihatNota(h.id);
                          }}
                        >
                          <Ic.nota /> Lihat Nota
                        </button>
                        <button
                          className={`split-caret ${openMenu === h.id ? "open" : ""}`}
                          onClick={() =>
                            setOpenMenu(openMenu === h.id ? null : h.id)
                          }
                          title="Aksi lainnya"
                        >
                          <Ic.chevron />
                        </button>
                        {openMenu === h.id && (
                          <div
                            className="spp-action-menu"
                            style={{ minWidth: 180 }}
                          >
                            <button
                              className="spp-action-item"
                              onClick={() => {
                                setOpenMenu(null);
                                onLihatNota(h.id);
                              }}
                            >
                              <Ic.nota /> Lihat Nota
                            </button>
                            <div
                              style={{
                                height: 1,
                                background: "#f3f4f6",
                                margin: "2px 0",
                              }}
                            />
                            <button
                              className="spp-action-item"
                              style={{ color: "#dc2626" }}
                              onClick={() => {
                                setOpenMenu(null);
                                if (
                                  window.confirm(
                                    `Hapus pembayaran ini? Tindakan tidak bisa dibatalkan.`,
                                  )
                                ) {
                                  if (onHapusPembayaran)
                                    onHapusPembayaran(h.id);
                                }
                              }}
                            >
                              <Ic.trash /> Hapus Pembayaran
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {rows.length > PER_PAGE && (
          <div className="spp-pagination">
            <span>
              {(page - 1) * PER_PAGE + 1}–
              {Math.min(page * PER_PAGE, rows.length)} dari {rows.length}{" "}
              transaksi
            </span>
            <div className="spp-pag-btns">
              <button
                className="spp-pag-btn"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                ‹
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => Math.abs(p - page) <= 2)
                .map((p) => (
                  <button
                    key={p}
                    className={`spp-pag-btn ${p === page ? "act" : ""}`}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </button>
                ))}
              <button
                className="spp-pag-btn"
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                ›
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

// ─── SPP Page Content ─────────────────────────────────────────────────────────
function SppPageContent({ admin, sekolahList }) {
  const [activeTab, setActiveTab] = useState("tagihan");
  const [notaPageId, setNotaPageId] = useState(null);
  const [filterSekolah, setFilterSekolah] = useState(
    admin.role === "superadmin" ? "" : admin.sekolah_id,
  );
  const [filterStatus, setFilterStatus] = useState("");
  const [filterSearch, setFilterSearch] = useState("");
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const db = useDB();
  const sppHook = useSPP();
  const historyHook = useHistorySPP();
  const tagihanHook = useTagihan();

  // ── Tahun ajaran dari settings DB (single source of truth) ──
  const settings = db.getSettings();
  const TAHUN_AJARAN_AKTIF = settings.tahun_ajaran || "2026/2027";

  // Bangun list tahun ajaran dinamis: aktif + 2 tahun sebelumnya
  const buildTahunAjaranList = () => {
    const [startYearStr] = TAHUN_AJARAN_AKTIF.split("/");
    const startYear = parseInt(startYearStr, 10);
    const list = [];
    for (let y = startYear; y >= startYear - 2; y--) {
      list.push(`${y}/${y + 1}`);
    }
    return list;
  };
  const tahunAjaranList = buildTahunAjaranList();

  const [filterTA, setFilterTA] = useState(TAHUN_AJARAN_AKTIF);

  const isSA = admin.role === "superadmin";
  const sekolahDisplayList = isSA
    ? sekolahList
    : sekolahList.filter((s) => s.id === admin.sekolah_id);
  const sekolahMap = Object.fromEntries(sekolahList.map((s) => [s.id, s]));
  const namaSekolahFilter = filterSekolah
    ? sekolahMap[filterSekolah]?.nama || null
    : null;

  function showToast(msg, type = "default") {
    clearTimeout(toastTimer.current);
    setToast({ msg, type });
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  }

  async function handleExport() {
    try {
      if (activeTab === "tagihan" || activeTab === "input") {
        const rows = sppHook.getDataExcel(filterSekolah || null, filterTA);
        await exportExcelSPP(rows, filterTA, namaSekolahFilter);
      } else {
        const rows = sppHook.getDataExcelRiwayat(filterSekolah || null);
        await exportExcelRiwayat(rows, namaSekolahFilter);
      }
    } catch (e) {
      showToast("Gagal export: " + e.message);
    }
  }

  // Tampilkan halaman nota full-page
  if (notaPageId) {
    return (
      <NotaPage
        historyId={notaPageId}
        historyHook={historyHook}
        db={db}
        sekolahList={sekolahList}
        onBack={() => setNotaPageId(null)}
      />
    );
  }

  return (
    <div className="ad-page">
      <style>{css}</style>

      {/* Filter Bar */}
      <div className="spp-filters">
        {isSA && (
          <select
            className="spp-select"
            value={filterSekolah}
            onChange={(e) => setFilterSekolah(e.target.value)}
            style={{ flex: 1 }}
          >
            <option value="">Semua Sekolah</option>
            {sekolahDisplayList.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nama}
              </option>
            ))}
          </select>
        )}
        <select
          className="spp-select"
          value={filterTA}
          onChange={(e) => setFilterTA(e.target.value)}
        >
          {tahunAjaranList.map((ta) => (
            <option key={ta} value={ta}>
              {ta}
            </option>
          ))}
        </select>
        {activeTab === "tagihan" && (
          <select
            className="spp-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ flex: 1 }}
          >
            <option value="">Semua Status</option>
            <option value="Lunas">Lunas</option>
            <option value="Kurang">Kurang Bayar</option>
            <option value="Belum Bayar">Belum Bayar</option>
          </select>
        )}
        {activeTab === "tagihan" && (
          <div className="spp-search-wrap">
            <span className="spp-search-icon">
              <Ic.search />
            </span>
            <input
              className="spp-search"
              placeholder="Cari nama/NISN..."
              value={filterSearch}
              onChange={(e) => setFilterSearch(e.target.value)}
            />
          </div>
        )}
        <button className="spp-btn-export ml-auto" onClick={handleExport}>
          <Ic.excel /> Export Excel
        </button>
      </div>

      {/* Tabs */}
      <div className="spp-tabs">
        <button
          className={`spp-tab ${activeTab === "tagihan" ? "act" : ""}`}
          onClick={() => setActiveTab("tagihan")}
        >
          <Ic.list /> Tagihan
        </button>
        <button
          className={`spp-tab ${activeTab === "input" ? "act" : ""}`}
          onClick={() => setActiveTab("input")}
        >
          <Ic.money /> Input Pembayaran
        </button>
        <button
          className={`spp-tab ${activeTab === "riwayat" ? "act" : ""}`}
          onClick={() => setActiveTab("riwayat")}
        >
          <Ic.history /> Riwayat Pembayaran
        </button>
      </div>

      {activeTab === "tagihan" && (
        <TabTagihan
          filterSekolah={filterSekolah}
          filterTA={filterTA}
          filterStatus={filterStatus}
          filterSearch={filterSearch}
          admin={admin}
          sekolahList={sekolahList}
          tagihanHook={tagihanHook}
          db={db}
        />
      )}

      {activeTab === "input" && (
        <TabInputBayar
          admin={admin}
          sekolahList={sekolahList}
          sppHook={sppHook}
          tagihanHook={tagihanHook}
          db={db}
          filterTA={filterTA}
          showToast={showToast}
        />
      )}

      {activeTab === "riwayat" && (
        <TabRiwayat
          admin={admin}
          historyHook={historyHook}
          db={db}
          sekolahList={sekolahList}
          showToast={showToast}
          onLihatNota={(id) => setNotaPageId(id)}
          onHapusPembayaran={(id) => {
            db.remove("history_spp", id);
            showToast("Pembayaran berhasil dihapus.", "green");
          }}
        />
      )}

      {toast && (
        <div className={`spp-toast ${toast.type === "green" ? "green" : ""}`}>
          {toast.type === "green" && <Ic.check />}
          {toast.msg}
        </div>
      )}
    </div>
  );
}

// ─── PAGE EXPORT ──────────────────────────────────────────────────────────────
export default function AdminSppPage() {
  const auth = useAdminAuth();
  const db = useDB();

  const session = auth.getAdminSession();
  const admin = session
    ? {
        id: session.admin_id,
        nama: session.nama,
        role: session.role,
        sekolah_id: session.sekolah_id,
      }
    : { id: "dev", nama: "Admin", role: "admin_sekolah", sekolah_id: null };

  const sekolahList = db.getAll("sekolah");

  const { handleBackup, handleRestore } = useBackupRestore();
  const isSA = admin?.role === "superadmin";

  return (
    <AdminLayout
      title="SPP & Pembayaran"
      admin={admin}
      onLogout={() => {
        auth.logout();
        window.location.href = "/admin/login";
      }}
      onBackup={isSA ? handleBackup : undefined}
      onRestore={isSA ? handleRestore : undefined}
    >
      <SppPageContent admin={admin} sekolahList={sekolahList} />
    </AdminLayout>
  );
}
