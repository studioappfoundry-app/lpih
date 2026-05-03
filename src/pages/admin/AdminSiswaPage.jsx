/**
 * AdminSiswaPage.jsx — Batch 13A
 *
 * Migrasi dari AdminSiswa.jsx ke pages/admin/AdminSiswaPage.jsx
 * - Wrap dengan AdminLayout
 * - CRUD via useSiswa
 * - Nominal SPP via useTagihan (overrideNominal / setNominalBulk)
 * - Cetak kartu via cardGenerator (downloadKartu + downloadKartuBulkZip)
 * - Export Excel via exportHelper (exportExcelSiswa)
 * - Auth & RBAC via useAdminAuth
 * - Cetak kartu & reset kode: SA only (guard di UI)
 */

import { useState, useEffect, useRef, useCallback } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import useAdminAuth from "../../hooks/useAdminAuth";
import useBackupRestore from "../../hooks/useBackupRestore";
import useSiswa from "../../hooks/useSiswa";
import useTagihan from "../../hooks/useTagihan";
import useDB from "../../hooks/useDB";
import { downloadKartu, downloadKartuBulkZip } from "../../utils/cardGenerator";
import {
  exportExcelSiswa,
  generateTemplateSiswa,
  parseSiswaFromFile,
} from "../../utils/exportHelper";

// CATATAN: TAHUN_AJARAN_AKTIF diambil dari settings DB (db.getSettings().tahun_ajaran)
// tidak lagi hardcoded di sini — lihat SiswaPageContent di bawah

// ─── Helpers format ───────────────────────────────────────────────────────────
function fmtRupiah(n) {
  if (!n && n !== 0) return "-";
  return "Rp " + Number(n).toLocaleString("id-ID");
}

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Ic = {
  plus: () => (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  edit: () => (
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
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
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
      <path d="M10 11v6M14 11v6M9 6V4h6v2" />
    </svg>
  ),
  check: () => (
    <svg
      width="13"
      height="13"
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
  x: () => (
    <svg
      width="16"
      height="16"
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
  money: () => (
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
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  ),
  id_card: () => (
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
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <circle cx="8" cy="12" r="2" />
      <path d="M14 9h4M14 12h4M14 15h2" />
    </svg>
  ),
  refresh: () => (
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
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  ),
  archive: () => (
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
      <polyline points="21 8 21 21 3 21 3 8" />
      <rect x="1" y="3" width="22" height="5" />
      <line x1="10" y1="12" x2="14" y2="12" />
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
  qr: () => (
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
      <rect x="3" y="3" width="5" height="5" />
      <rect x="16" y="3" width="5" height="5" />
      <rect x="3" y="16" width="5" height="5" />
      <path d="M21 16h-3v3M18 21h3M16 16v.01M11 3v3M11 9v.01M3 11h3M9 11h.01M11 11h4M14 11v4M11 14h.01M11 19v2M3 15v2M3 19h2" />
    </svg>
  ),
  upload: () => (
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
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  ),
  users: () => (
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
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
};

// ─── CSS ──────────────────────────────────────────────────────────────────────
const css = `
  /* badge */
  .badge { display: inline-flex; align-items: center; padding: 2px 7px; border-radius: 20px; font-size: .62rem; font-weight: 500; }
  .b-tk  { background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; }
  .b-sd  { background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; }
  .b-smp { background: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
  .b-sma { background: #f5f3ff; color: #6d28d9; border: 1px solid #ede9fe; }
  .b-sa  { background: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
  .b-aktif  { background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; }
  .b-lulus  { background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; }
  .b-keluar { background: #f1f5f9; color: #64748b; border: 1px solid #e2e8f0; }
  .b-qr-on  { background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; }
  .b-qr-off { background: #f9fafb; color: #9ca3af; border: 1px solid #e5e7eb; }

  /* page */
  .ad-page { padding: 26px 26px 56px; flex: 1; }
  @media (max-width: 640px) { .ad-page { padding: 18px 14px 48px; } }
  .ad-ptitle { font-family: 'Lora', serif; font-size: 1.3rem; font-weight: 600; color: #111827; }
  .ad-psub   { font-size: .77rem; color: #9ca3af; margin-top: 3px; font-weight: 300; }

  /* stats */
  .tm-stats { display: flex; gap: 10px; margin-bottom: 22px; flex-wrap: wrap; }
  .tm-stat { display: flex; align-items: center; gap: 8px; background: #fff; border: 1px solid #f3f4f6; border-radius: 10px; padding: 10px 16px; flex: 1; min-width: 130px; }
  .tm-stat-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
  .tm-stat-val { font-family: 'Lora', serif; font-size: 1.15rem; font-weight: 600; color: #111827; }
  .tm-stat-lbl { font-size: .7rem; color: #9ca3af; margin-top: 1px; }

  /* toolbar */
  .si-toolbar { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
  .si-search-wrap { position: relative; flex: 1; min-width: 180px }
  .si-search-icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: #9ca3af; display: flex; pointer-events: none; }
  .si-search { width: 100%; height: 34px; border: 1.5px solid #e5e7eb; border-radius: 8px; padding: 0 10px 0 32px; font-family: 'DM Sans', sans-serif; font-size: .8rem; color: #111827; outline: none; background: #fff; transition: border-color .15s; }
  .si-search:focus { border-color: #1a3a2a; }
  .si-select { height: 34px; border: 1.5px solid #e5e7eb; border-radius: 8px; padding: 0 10px; font-family: 'DM Sans', sans-serif; font-size: .8rem; color: #374151; background: #fff; outline: none; cursor: pointer; transition: border-color .15s; }
  .si-select:focus { border-color: #1a3a2a; }
  .si-btn { height: 34px; padding: 0 14px; border-radius: 8px; font-family: 'DM Sans', sans-serif; font-size: .8rem; font-weight: 500; border: none; cursor: pointer; display: flex; align-items: center; gap: 6px; transition: all .15s; white-space: nowrap; }
  .si-btn.primary { background: #1a3a2a; color: #fff; }
  .si-btn.primary:hover { background: #0f2319; }
  .si-btn.outline { background: #fff; color: #374151; border: 1.5px solid #e5e7eb; }
  .si-btn.outline:hover { background: #f9fafb; border-color: #d1d5db; }

  /* card + table */
  .ad-card { background: #fff; border: 1px solid #f3f4f6; border-radius: 12px; overflow: hidden; }
  .si-table-wrap { overflow-x: auto; }
  .ad-table { width: 100%; border-collapse: collapse; }
  .ad-table thead th { font-size: .64rem; letter-spacing: .1em; text-transform: uppercase; color: #9ca3af; font-weight: 500; padding: 9px 16px; text-align: left; border-bottom: 1px solid #f3f4f6; white-space: nowrap; background: #fafafa; }
  .ad-table tbody tr { border-bottom: 1px solid #f9fafb; transition: background .1s; }
  .ad-table tbody tr:last-child { border-bottom: none; }
  .ad-table tbody tr:hover { background: #fafafa; }
  .ad-table tbody td { padding: 11px 16px; font-size: .81rem; color: #111827; }
  .td-m { color: #9ca3af !important; font-size: .74rem !important; }
  .td-mono { font-family: monospace; font-size: .82rem; letter-spacing: .04em; }

  /* empty */
  .si-empty { padding: 60px 20px; text-align: center; }
  .si-empty-icon { font-size: 2.5rem; margin-bottom: 12px; }
  .si-empty-txt { font-size: .85rem; color: #9ca3af; }

  /* table footer */
  .tbl-footer { padding: 10px 16px; border-top: 1px solid #f9fafb; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; }

  /* MODAL */
  .modal-ov { position: fixed; inset: 0; background: rgba(0,0,0,.45); z-index: 60; display: flex; align-items: center; justify-content: center; padding: 20px; animation: fadeOv .15s ease; }
  @keyframes fadeOv { from { opacity:0; } to { opacity:1; } }
  .modal-box { background: #fff; border-radius: 14px; width: 100%; max-width: 520px; max-height: 90vh; overflow-y: auto; box-shadow: 0 20px 60px rgba(0,0,0,.18); animation: slideUp .2s ease; }
  .modal-box.sm { max-width: 380px; }
  .modal-box.lg { max-width: 680px; }
  @keyframes slideUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
  .modal-head { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; border-bottom: 1px solid #f3f4f6; position: sticky; top: 0; background: #fff; z-index: 5; }
  .modal-title { font-family: 'Lora', serif; font-size: .95rem; font-weight: 600; color: #111827; }
  .modal-close { width: 30px; height: 30px; border-radius: 7px; background: none; border: 1.5px solid #e5e7eb; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #6b7280; transition: all .12s; }
  .modal-close:hover { background: #fef2f2; border-color: #fecaca; color: #dc2626; }
  .modal-body { padding: 20px; display: flex; flex-direction: column; gap: 14px; }
  .modal-foot { display: flex; gap: 10px; justify-content: flex-end; padding: 14px 20px; border-top: 1px solid #f3f4f6; flex-wrap: wrap; }

  /* form fields */
  .fm-group { display: flex; flex-direction: column; gap: 5px; }
  .fm-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  @media (max-width: 480px) { .fm-row { grid-template-columns: 1fr; } }
  .fm-label { font-size: .73rem; font-weight: 500; color: #374151; }
  .fm-label .req { color: #dc2626; margin-left: 2px; }
  .fm-input { height: 36px; border: 1.5px solid #e5e7eb; border-radius: 8px; padding: 0 11px; font-family: 'DM Sans', sans-serif; font-size: .82rem; color: #111827; outline: none; transition: border-color .15s; width: 100%; }
  .fm-input:focus { border-color: #1a3a2a; }
  .fm-input.err { border-color: #fca5a5; }
  .fm-select { height: 36px; border: 1.5px solid #e5e7eb; border-radius: 8px; padding: 0 11px; font-family: 'DM Sans', sans-serif; font-size: .82rem; color: #111827; outline: none; transition: border-color .15s; width: 100%; background: #fff; cursor: pointer; }
  .fm-select:focus { border-color: #1a3a2a; }
  .fm-select.err { border-color: #fca5a5; }
  .fm-err { font-size: .68rem; color: #dc2626; }
  .fm-hint { font-size: .68rem; color: #9ca3af; }
  .fm-divider { height: 1px; background: #f3f4f6; margin: 4px 0; }

  /* modal buttons */
  .mf-btn { height: 34px; padding: 0 16px; border-radius: 8px; font-family: 'DM Sans', sans-serif; font-size: .82rem; font-weight: 500; border: none; cursor: pointer; display: flex; align-items: center; gap: 7px; transition: all .15s; }
  .mf-btn.primary { background: #1a3a2a; color: #fff; }
  .mf-btn.primary:hover { background: #0f2319; }
  .mf-btn.cancel { background: #fff; color: #6b7280; border: 1.5px solid #e5e7eb; }
  .mf-btn.cancel:hover { background: #f9fafb; }
  .mf-btn.danger { background: #dc2626; color: #fff; }
  .mf-btn.danger:hover { background: #b91c1c; }
  .mf-btn.warn { background: #fef3c7; color: #92400e; border: 1.5px solid #fde68a; }
  .mf-btn.warn:hover { background: #fde68a; }
  .mf-btn:disabled { opacity: 0.5; cursor: not-allowed; }

  /* confirm */
  .conf-body { padding: 28px 24px 20px; text-align: center; }
  .conf-ico { width: 48px; height: 48px; border-radius: 12px; background: #fef2f2; display: flex; align-items: center; justify-content: center; margin: 0 auto 14px; color: #dc2626; }
  .conf-ico.warn { background: #fef3c7; color: #d97706; }
  .conf-title { font-family: 'Lora', serif; font-size: 1rem; font-weight: 600; color: #111827; margin-bottom: 8px; }
  .conf-sub { font-size: .81rem; color: #6b7280; line-height: 1.6; }

  /* kartu preview */
  .card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; padding: 4px; }
  .kartu { border-radius: 12px; overflow: hidden; box-shadow: 0 2px 12px rgba(0,0,0,.1); position: relative; }
  .kartu-header { padding: 12px 14px 10px; display: flex; align-items: center; gap: 8px; min-height: 64px; }
  .kartu-header-content { display: flex; align-items: center; gap: 8px; }
  .kartu-logo { width: 28px; height: 28px; border-radius: 6px; background: rgba(255,255,255,.25); display: flex; align-items: center; justify-content: center; }
  .kartu-sch { font-size: .68rem; font-weight: 600; color: rgba(255,255,255,.9); line-height: 1.2; }
  .kartu-body { background: #fff; padding: 12px 14px; }
  .kartu-nama { font-family: 'Lora', serif; font-size: .88rem; font-weight: 600; color: #111827; line-height: 1.2; margin-bottom: 4px; }
  .kartu-kelas { font-size: .68rem; color: #6b7280; margin-bottom: 10px; }
  .kartu-row { display: flex; justify-content: space-between; align-items: flex-end; }
  .kartu-nisn-lbl { font-size: .58rem; color: #9ca3af; text-transform: uppercase; letter-spacing: .08em; }
  .kartu-nisn { font-family: monospace; font-size: .78rem; font-weight: 600; color: #111827; }
  .kartu-code { font-family: monospace; font-size: 1.1rem; font-weight: 700; letter-spacing: .12em; text-align: right; }
  .kartu-cb { position: absolute; top: 8px; right: 8px; width: 18px; height: 18px; accent-color: #1a3a2a; cursor: pointer; z-index: 2; }

  /* split button */
  .split-btn-wrap { position: relative; display: inline-flex; }
  .split-main { height: 27px; padding: 0 9px; border-radius: 6px 0 0 6px; font-family: 'DM Sans', sans-serif; font-size: .72rem; font-weight: 500; border: 1.5px solid #e5e7eb; border-right: none; cursor: pointer; display: flex; align-items: center; gap: 4px; background: #fff; color: #374151; transition: all .12s; white-space: nowrap; }
  .split-main:hover { background: #f9fafb; border-color: #d1d5db; }
  .split-caret { height: 27px; width: 22px; border-radius: 0 6px 6px 0; border: 1.5px solid #e5e7eb; background: #fff; color: #6b7280; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all .12s; }
  .split-caret:hover { background: #f9fafb; color: #374151; }
  .split-dropdown { position: absolute; top: calc(100% + 4px); right: 0; background: #fff; border: 1px solid #e5e7eb; border-radius: 9px; box-shadow: 0 6px 24px rgba(0,0,0,.12); min-width: 170px; z-index: 50; overflow: hidden; animation: ddFade .12s ease; }
  @keyframes ddFade { from { opacity:0; transform:translateY(-4px); } to { opacity:1; transform:translateY(0); } }
  .split-dd-item { display: flex; align-items: center; gap: 8px; padding: 8px 13px; font-size: .79rem; color: #374151; cursor: pointer; border: none; background: none; width: 100%; text-align: left; font-family: 'DM Sans', sans-serif; transition: background .1s; white-space: nowrap; }
  .split-dd-item:hover { background: #f9fafb; }
  .split-dd-item.danger { color: #dc2626; }
  .split-dd-item.danger:hover { background: #fef2f2; }
  .split-dd-div { height: 1px; background: #f3f4f6; margin: 2px 0; }

  /* bulk SPP */
  .bulk-section { background: #f9f7f4; border-radius: 10px; padding: 16px; }
  .bulk-title { font-size: .78rem; font-weight: 500; color: #374151; margin-bottom: 12px; }
  .bulk-row { display: flex; align-items: center; justify-content: space-between; padding: 7px 0; border-bottom: 1px solid #f3f4f6; gap: 12px; }
  .bulk-row:last-child { border-bottom: none; }
  .bulk-nama { font-size: .8rem; color: #111827; flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .bulk-input { height: 30px; border: 1.5px solid #e5e7eb; border-radius: 6px; padding: 0 8px; font-family: 'DM Sans', sans-serif; font-size: .78rem; color: #111827; outline: none; width: 110px; text-align: right; }
  .bulk-input:focus { border-color: #1a3a2a; }

  /* progress */
  .progress-bar-wrap { background: #f1f5f9; border-radius: 6px; height: 8px; overflow: hidden; margin-top: 6px; }
  .progress-bar { height: 100%; background: #1a3a2a; border-radius: 6px; transition: width .3s ease; }

  /* toast */
  .si-toast { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); background: #1a3a2a; color: #fff; font-size: .82rem; padding: 10px 20px; border-radius: 9px; box-shadow: 0 4px 16px rgba(0,0,0,.2); z-index: 100; animation: toastIn .2s ease; white-space: nowrap; }
  @keyframes toastIn { from { opacity:0; transform: translateX(-50%) translateY(8px); } to { opacity:1; transform: translateX(-50%) translateY(0); } }

  @keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
  .fu  { animation: fadeUp .28s ease both; }
  .fu1 { animation-delay: .03s; } .fu2 { animation-delay: .07s; } .fu3 { animation-delay: .11s; }

  /* ── Header split-button group ── */
  .hdr-split-wrap { position: relative; display: inline-flex; }
  .hdr-split-main { height: 34px; padding: 0 13px; border-radius: 8px 0 0 8px; font-family: 'DM Sans', sans-serif; font-size: .8rem; font-weight: 500; border: 1.5px solid #e5e7eb; border-right: none; cursor: pointer; display: flex; align-items: center; gap: 6px; background: #fff; color: #374151; transition: all .14s; white-space: nowrap; }
  .hdr-split-main:hover { background: #f9fafb; border-color: #d1d5db; }
  .hdr-split-main.primary { background: #1a3a2a; color: #fff; border-color: #1a3a2a; }
  .hdr-split-main.primary:hover { background: #0f2319; border-color: #0f2319; }
  .hdr-split-caret { height: 34px; width: 28px; border-radius: 0 8px 8px 0; border: 1.5px solid #e5e7eb; background: #fff; color: #6b7280; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all .14s; flex-shrink: 0; }
  .hdr-split-caret:hover { background: #f9fafb; color: #374151; }
  .hdr-split-caret.primary { background: #14422f; color: #a7f3d0; border-color: #14422f; border-left-color: #1a5c3a; }
  .hdr-split-caret.primary:hover { background: #0f2319; }
  .hdr-split-dd { position: absolute; top: calc(100% + 5px); right: 0; background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; box-shadow: 0 6px 24px rgba(0,0,0,.12); min-width: 180px; z-index: 50; overflow: hidden; animation: ddFade .12s ease; }
  .hdr-dd-item { display: flex; align-items: center; gap: 8px; padding: 9px 14px; font-size: .8rem; color: #374151; cursor: pointer; border: none; background: none; width: 100%; text-align: left; font-family: 'DM Sans', sans-serif; transition: background .1s; white-space: nowrap; }
  .hdr-dd-item:hover { background: #f9fafb; }
  .hdr-dd-div { height: 1px; background: #f3f4f6; }

  /* ── Modal Import Siswa ── */
  .imp-modal-ov { position: fixed; inset: 0; background: rgba(0,0,0,.45); z-index: 60; display: flex; align-items: center; justify-content: center; padding: 16px; animation: fadeIn .15s ease; }
  @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
  .imp-modal-box { background: #fff; border-radius: 14px; width: 100%; max-width: 520px; box-shadow: 0 8px 40px rgba(0,0,0,.16); animation: slideUp .2s ease; overflow: hidden; }
  @keyframes slideUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
  .imp-head { padding: 18px 22px 14px; border-bottom: 1px solid #f3f4f6; display: flex; align-items: center; justify-content: space-between; }
  .imp-title { font-family: 'Lora', serif; font-size: 1rem; font-weight: 600; color: #111827; }
  .imp-close { width: 28px; height: 28px; border-radius: 6px; border: none; background: none; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #9ca3af; }
  .imp-close:hover { background: #f9fafb; color: #374151; }
  .imp-body { padding: 20px 22px; display: flex; flex-direction: column; gap: 16px; }
  .imp-drop { border: 2px dashed #d1d5db; border-radius: 10px; padding: 28px 20px; text-align: center; cursor: pointer; transition: border-color .15s, background .15s; }
  .imp-drop:hover, .imp-drop.drag { border-color: #1a3a2a; background: #f0fdf4; }
  .imp-drop-ico { display: flex; justify-content: center; color: #9ca3af; margin-bottom: 10px; }
  .imp-drop.drag .imp-drop-ico, .imp-drop:hover .imp-drop-ico { color: #1a3a2a; }
  .imp-drop-lbl { font-size: .85rem; font-weight: 500; color: #374151; }
  .imp-drop-sub { font-size: .72rem; color: #9ca3af; margin-top: 4px; }
  .imp-file-chosen { display: flex; align-items: center; gap: 10px; background: #f0fdf4; border: 1.5px solid #bbf7d0; border-radius: 8px; padding: 10px 13px; }
  .imp-file-name { font-size: .82rem; color: #166534; font-weight: 500; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .imp-file-remove { background: none; border: none; color: #9ca3af; cursor: pointer; display: flex; padding: 2px; border-radius: 4px; }
  .imp-file-remove:hover { background: #fee2e2; color: #dc2626; }
  .imp-template-row { display: flex; align-items: center; justify-content: center; gap: 7px; font-size: .78rem; color: #6b7280; }
  .imp-template-btn { display: inline-flex; align-items: center; gap: 5px; font-size: .78rem; color: #1a3a2a; font-weight: 500; background: none; border: none; cursor: pointer; padding: 0; text-decoration: underline; text-underline-offset: 2px; font-family: 'DM Sans', sans-serif; }
  .imp-template-btn:hover { color: #14422f; }
  .imp-preview { border: 1px solid #f3f4f6; border-radius: 8px; overflow: hidden; }
  .imp-preview-head { padding: 8px 12px; background: #f9fafb; border-bottom: 1px solid #f3f4f6; font-size: .72rem; font-weight: 500; color: #6b7280; }
  .imp-preview-table { width: 100%; border-collapse: collapse; font-size: .75rem; }
  .imp-preview-table th { padding: 6px 10px; text-align: left; background: #f9fafb; color: #9ca3af; font-weight: 500; border-bottom: 1px solid #f3f4f6; font-size: .68rem; text-transform: uppercase; letter-spacing: .06em; }
  .imp-preview-table td { padding: 6px 10px; color: #374151; border-bottom: 1px solid #f9fafb; }
  .imp-preview-table tr:last-child td { border-bottom: none; }
  .imp-warnings { background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 10px 13px; display: flex; flex-direction: column; gap: 4px; }
  .imp-warn-title { font-size: .74rem; font-weight: 500; color: #92400e; }
  .imp-warn-item { font-size: .71rem; color: #92400e; }
  .imp-foot { padding: 14px 22px; border-top: 1px solid #f3f4f6; display: flex; gap: 8px; justify-content: flex-end; }
`;

// ─── JENJANG COLOR MAP ────────────────────────────────────────────────────────
const JENJANG_COLOR = {
  TK: { bg: "#166534", text: "#fff" },
  SD: { bg: "#0369a1", text: "#fff" },
  SMP: { bg: "#92400e", text: "#fff" },
  SMA: { bg: "#6d28d9", text: "#fff" },
};

// ─── Badge Components ─────────────────────────────────────────────────────────
function JBadge({ jenjang }) {
  const m = { TK: "b-tk", SD: "b-sd", SMP: "b-smp", SMA: "b-sma" };
  return <span className={`badge ${m[jenjang] || "b-sd"}`}>{jenjang}</span>;
}

function StatusBadge({ status }) {
  return (
    <span className={`badge b-${status}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ msg }) {
  return msg ? <div className="si-toast">{msg}</div> : null;
}

// ─── Modal Konfirmasi ─────────────────────────────────────────────────────────
function ModalConfirm({
  icon,
  iconClass = "",
  title,
  sub,
  confirmLabel,
  confirmClass = "danger",
  onConfirm,
  onClose,
}) {
  return (
    <div
      className="modal-ov"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-box sm">
        <div className="conf-body">
          <div className={`conf-ico ${iconClass}`}>{icon}</div>
          <div className="conf-title">{title}</div>
          <p className="conf-sub">{sub}</p>
        </div>
        <div className="modal-foot">
          <button className="mf-btn cancel" onClick={onClose}>
            Batal
          </button>
          <button className={`mf-btn ${confirmClass}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Modal Tambah / Edit Siswa ────────────────────────────────────────────────
function ModalSiswa({
  mode,
  data,
  sekolahList,
  isSA,
  sekolahIdAdmin,
  onClose,
  onSave,
}) {
  const isEdit = mode === "edit";
  const [form, setForm] = useState({
    nama: data?.nama || "",
    nisn: data?.nisn || "",
    kelas: data?.kelas || "",
    sekolah_id: data?.sekolah_id || (isSA ? "" : sekolahIdAdmin),
    status: data?.status || "aktif",
    nominal_spp: data?.nominal_spp ?? "",
  });
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.nama.trim()) e.nama = "Nama wajib diisi";
    if (!form.nisn.trim()) e.nisn = "NISN wajib diisi";
    if (!/^\d{10}$/.test(form.nisn.trim()))
      e.nisn = "NISN harus 10 digit angka";
    if (!form.kelas.trim()) e.kelas = "Kelas wajib diisi";
    if (!form.sekolah_id) e.sekolah_id = "Pilih sekolah";
    if (form.nominal_spp === "" || isNaN(Number(form.nominal_spp)))
      e.nominal_spp = "Nominal SPP wajib diisi";
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }
    onSave({ ...form, nominal_spp: Number(form.nominal_spp) });
  };

  const sekolahOpts = isSA
    ? sekolahList
    : sekolahList.filter((s) => s.id === sekolahIdAdmin);

  return (
    <div
      className="modal-ov"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-box">
        <div className="modal-head">
          <span className="modal-title">
            {isEdit ? "Edit Data Siswa" : "Tambah Siswa Baru"}
          </span>
          <button className="modal-close" onClick={onClose}>
            <Ic.x />
          </button>
        </div>
        <div className="modal-body">
          <div className="fm-group">
            <label className="fm-label">
              Nama Lengkap<span className="req">*</span>
            </label>
            <input
              className={`fm-input ${errors.nama ? "err" : ""}`}
              value={form.nama}
              onChange={(e) => set("nama", e.target.value)}
              placeholder="Nama lengkap siswa"
            />
            {errors.nama && <span className="fm-err">{errors.nama}</span>}
          </div>

          <div className="fm-row">
            <div className="fm-group">
              <label className="fm-label">
                NISN<span className="req">*</span>
              </label>
              <input
                className={`fm-input ${errors.nisn ? "err" : ""}`}
                value={form.nisn}
                onChange={(e) => set("nisn", e.target.value)}
                placeholder="10 digit NISN"
                maxLength={10}
              />
              {errors.nisn && <span className="fm-err">{errors.nisn}</span>}
            </div>
            <div className="fm-group">
              <label className="fm-label">
                Kelas<span className="req">*</span>
              </label>
              <input
                className={`fm-input ${errors.kelas ? "err" : ""}`}
                value={form.kelas}
                onChange={(e) => set("kelas", e.target.value)}
                placeholder="cth: 5A, TK B, 10A"
              />
              {errors.kelas && <span className="fm-err">{errors.kelas}</span>}
            </div>
          </div>

          <div className="fm-group">
            <label className="fm-label">
              Sekolah<span className="req">*</span>
            </label>
            <select
              className={`fm-select ${errors.sekolah_id ? "err" : ""}`}
              value={form.sekolah_id}
              onChange={(e) => set("sekolah_id", e.target.value)}
              disabled={!isSA}
            >
              {isSA && <option value="">— Pilih Sekolah —</option>}
              {sekolahOpts.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama} ({s.jenjang})
                </option>
              ))}
            </select>
            {errors.sekolah_id && (
              <span className="fm-err">{errors.sekolah_id}</span>
            )}
          </div>

          <div className="fm-row">
            <div className="fm-group">
              <label className="fm-label">
                Status<span className="req">*</span>
              </label>
              <select
                className="fm-select"
                value={form.status}
                onChange={(e) => set("status", e.target.value)}
              >
                <option value="aktif">Aktif</option>
                <option value="lulus">Lulus</option>
                <option value="keluar">Keluar</option>
              </select>
            </div>
            <div className="fm-group">
              <label className="fm-label">
                Nominal SPP / Bulan<span className="req">*</span>
              </label>
              <input
                className={`fm-input ${errors.nominal_spp ? "err" : ""}`}
                type="number"
                min="0"
                value={form.nominal_spp}
                onChange={(e) => set("nominal_spp", e.target.value)}
                placeholder="cth: 250000"
              />
              {errors.nominal_spp && (
                <span className="fm-err">{errors.nominal_spp}</span>
              )}
              {!errors.nominal_spp && form.nominal_spp !== "" && (
                <span className="fm-hint">
                  {fmtRupiah(Number(form.nominal_spp))}
                </span>
              )}
            </div>
          </div>

          {!isEdit && (
            <div
              style={{
                background: "#f0fdf4",
                border: "1px solid #bbf7d0",
                borderRadius: 8,
                padding: "10px 12px",
              }}
            >
              <p
                style={{
                  fontSize: ".74rem",
                  color: "#166534",
                  lineHeight: 1.5,
                }}
              >
                Kode akses akan digenerate otomatis. QR token di-generate saat
                cetak kartu.
              </p>
            </div>
          )}
        </div>
        <div className="modal-foot">
          <button className="mf-btn cancel" onClick={onClose}>
            Batal
          </button>
          <button className="mf-btn primary" onClick={handleSave}>
            {isEdit ? (
              <>
                <Ic.check /> Simpan Perubahan
              </>
            ) : (
              <>
                <Ic.plus /> Tambah Siswa
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Modal Set Nominal SPP (per siswa) ───────────────────────────────────────
function ModalSetSPP({ siswa, sekolahList, tahunAjaran, onClose, onSave }) {
  const [nominal, setNominal] = useState(siswa.nominal_spp ?? "");
  const sekolah = sekolahList.find((s) => s.id === siswa.sekolah_id);

  return (
    <div
      className="modal-ov"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-box sm">
        <div className="modal-head">
          <span className="modal-title">Set Nominal SPP</span>
          <button className="modal-close" onClick={onClose}>
            <Ic.x />
          </button>
        </div>
        <div className="modal-body">
          <div style={{ fontSize: ".82rem", color: "#374151" }}>
            <strong>{siswa.nama}</strong>
            <span className="td-m" style={{ display: "block", marginTop: 2 }}>
              {sekolah?.nama || "-"} · Kelas {siswa.kelas}
            </span>
          </div>
          <div className="fm-divider" />
          <div className="fm-group">
            <label className="fm-label">
              Nominal SPP per Bulan<span className="req">*</span>
            </label>
            <input
              className="fm-input"
              type="number"
              min="0"
              value={nominal}
              onChange={(e) => setNominal(e.target.value)}
              placeholder="cth: 250000"
              autoFocus
            />
            {nominal !== "" && !isNaN(Number(nominal)) && (
              <span className="fm-hint">{fmtRupiah(Number(nominal))}</span>
            )}
          </div>
          <p style={{ fontSize: ".72rem", color: "#9ca3af", lineHeight: 1.5 }}>
            Perubahan nominal akan berlaku mulai bulan ini hingga Juni{" "}
            {tahunAjaran ? tahunAjaran.split("/")[1] : ""}. Tagihan sebelumnya
            tidak berubah.
          </p>
        </div>
        <div className="modal-foot">
          <button className="mf-btn cancel" onClick={onClose}>
            Batal
          </button>
          <button
            className="mf-btn warn"
            onClick={() => {
              if (nominal !== "") onSave(Number(nominal));
            }}
            disabled={nominal === "" || isNaN(Number(nominal))}
          >
            <Ic.money /> Terapkan
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Modal Bulk Nominal SPP ───────────────────────────────────────────────────
function ModalBulkSPP({
  siswaList,
  sekolahList,
  isSA,
  sekolahIdAdmin,
  onClose,
  onSave,
}) {
  const [filterSch, setFilterSch] = useState(
    isSA ? "semua" : sekolahIdAdmin || "semua",
  );
  const [globalNominal, setGlobalNominal] = useState("");
  const [overrides, setOverrides] = useState({});

  const tampil = siswaList.filter(
    (s) =>
      s.status === "aktif" &&
      (filterSch === "semua" || s.sekolah_id === filterSch),
  );

  const setOverride = (id, val) => setOverrides((p) => ({ ...p, [id]: val }));

  const applyGlobal = () => {
    if (!globalNominal || isNaN(Number(globalNominal))) return;
    const updates = {};
    tampil.forEach((s) => {
      updates[s.id] = globalNominal;
    });
    setOverrides((p) => ({ ...p, ...updates }));
  };

  const handleSave = () => {
    const updates = {};
    tampil.forEach((s) => {
      const val =
        overrides[s.id] !== undefined ? overrides[s.id] : s.nominal_spp;
      if (!isNaN(Number(val))) updates[s.id] = Number(val);
    });
    onSave(updates);
  };

  return (
    <div
      className="modal-ov"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-box lg">
        <div className="modal-head">
          <span className="modal-title">Set Nominal SPP Massal</span>
          <button className="modal-close" onClick={onClose}>
            <Ic.x />
          </button>
        </div>
        <div className="modal-body">
          {isSA && (
            <div className="fm-group">
              <label className="fm-label">Filter Sekolah</label>
              <select
                className="fm-select"
                value={filterSch}
                onChange={(e) => setFilterSch(e.target.value)}
              >
                <option value="semua">Semua Sekolah</option>
                {sekolahList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nama}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
            <div className="fm-group" style={{ flex: 1 }}>
              <label className="fm-label">Terapkan ke Semua (override)</label>
              <input
                className="fm-input"
                type="number"
                min="0"
                placeholder="Nominal untuk semua siswa tampil"
                value={globalNominal}
                onChange={(e) => setGlobalNominal(e.target.value)}
              />
            </div>
            <button
              className="mf-btn warn"
              onClick={applyGlobal}
              style={{ flexShrink: 0 }}
            >
              Terapkan ke Semua
            </button>
          </div>

          <div className="bulk-section">
            <div className="bulk-title">
              Override per Siswa ({tampil.length} siswa aktif)
            </div>
            {tampil.length === 0 && (
              <p style={{ fontSize: ".78rem", color: "#9ca3af" }}>
                Tidak ada siswa aktif.
              </p>
            )}
            {tampil.map((s) => (
              <div key={s.id} className="bulk-row">
                <div className="bulk-nama">
                  {s.nama}
                  <span
                    style={{
                      color: "#9ca3af",
                      fontSize: ".7rem",
                      marginLeft: 6,
                    }}
                  >
                    · Kelas {s.kelas}
                  </span>
                </div>
                <input
                  className="bulk-input"
                  type="number"
                  min="0"
                  value={
                    overrides[s.id] !== undefined
                      ? overrides[s.id]
                      : s.nominal_spp
                  }
                  onChange={(e) => setOverride(s.id, e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="modal-foot">
          <button className="mf-btn cancel" onClick={onClose}>
            Batal
          </button>
          <button className="mf-btn primary" onClick={handleSave}>
            <Ic.check /> Simpan Semua
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Kartu Preview Card ───────────────────────────────────────────────────────
function KartuPreview({ s, sekolah, selected, onToggle }) {
  const jenjang = sekolah?.jenjang || "SD";
  const col = JENJANG_COLOR[jenjang] || JENJANG_COLOR.SD;

  return (
    <div className="kartu">
      {onToggle && (
        <input
          type="checkbox"
          className="kartu-cb"
          checked={selected}
          onChange={() => onToggle(s.id)}
        />
      )}
      <div className="kartu-header" style={{ background: col.bg }}>
        <div className="kartu-header-content">
          <div className="kartu-logo">
            <svg width="14" height="14" viewBox="0 0 48 48" fill="none">
              <path
                d="M14 34V14h6l4 12 4-12h6v20h-4V22l-4 10h-4l-4-10v12h-4z"
                fill="rgba(255,255,255,0.9)"
              />
            </svg>
          </div>
          <div>
            <div className="kartu-sch">{sekolah?.nama || "LPIH"}</div>
            <div style={{ fontSize: ".58rem", color: "rgba(255,255,255,.7)" }}>
              {jenjang} · LPIH Malinau
            </div>
          </div>
        </div>
      </div>
      <div className="kartu-body">
        <div className="kartu-nama">{s.nama}</div>
        <div className="kartu-kelas">Kelas {s.kelas}</div>
        <div className="kartu-row">
          <div>
            <div className="kartu-nisn-lbl">NISN</div>
            <div className="kartu-nisn">{s.nisn}</div>
            <div className="kartu-nisn-lbl" style={{ marginTop: 4 }}>
              Kode Akses
            </div>
            <div className="kartu-code" style={{ color: col.bg }}>
              {s.code}
            </div>
          </div>
          <div
            style={{
              width: 52,
              height: 52,
              background: "#f1f5f9",
              borderRadius: 6,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: ".6rem",
              color: "#94a3b8",
              textAlign: "center",
            }}
          >
            QR
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Modal Cetak Kartu Bulk ───────────────────────────────────────────────────
function ModalCetakKartuBulk({
  siswaList,
  sekolahList,
  onClose,
  onCetak,
  isLoading,
  progress,
}) {
  const [kategori, setKategori] = useState("semua");
  const [selected, setSelected] = useState(new Set());

  useEffect(() => {
    const kandidat = siswaList.filter(
      (s) => kategori === "semua" || s.sekolah_id === kategori,
    );
    setSelected(new Set(kandidat.map((s) => s.id)));
  }, [kategori, siswaList]);

  const tampil = siswaList.filter(
    (s) => kategori === "semua" || s.sekolah_id === kategori,
  );

  const toggleOne = (id) =>
    setSelected((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const toggleAll = () =>
    setSelected((prev) =>
      prev.size === tampil.length
        ? new Set()
        : new Set(tampil.map((s) => s.id)),
    );

  const zipNama =
    kategori === "semua"
      ? "LPIH_Malinau"
      : sekolahList
          .find((s) => s.id === kategori)
          ?.nama?.replace(/\s+/g, "_") || "Kartu";

  return (
    <div
      className="modal-ov"
      onClick={(e) => e.target === e.currentTarget && !isLoading && onClose()}
    >
      <div className="modal-box lg">
        <div className="modal-head">
          <span className="modal-title">Cetak Kartu Siswa</span>
          <button
            className="modal-close"
            onClick={onClose}
            disabled={isLoading}
          >
            <Ic.x />
          </button>
        </div>
        <div className="modal-body">
          <div className="fm-group">
            <label className="fm-label">Pilih Kategori Cetak</label>
            <select
              className="fm-select"
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              disabled={isLoading}
            >
              <option value="semua">Semua Sekolah (LPIH Malinau)</option>
              {sekolahList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama}
                </option>
              ))}
            </select>
            <span className="fm-hint">
              File ZIP: <strong>{zipNama}.zip</strong>
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <span style={{ fontSize: ".78rem", color: "#6b7280" }}>
              {selected.size} dari {tampil.length} siswa dipilih
            </span>
            <button
              className="mf-btn cancel"
              style={{ height: 28, fontSize: ".74rem" }}
              onClick={toggleAll}
              disabled={isLoading}
            >
              {selected.size === tampil.length
                ? "Batalkan Semua"
                : "Pilih Semua"}
            </button>
          </div>

          {isLoading && (
            <div style={{ padding: "12px 0" }}>
              <p
                style={{
                  fontSize: ".78rem",
                  color: "#374151",
                  marginBottom: 6,
                }}
              >
                Memproses {progress.current}/{progress.total}: {progress.nama}
              </p>
              <div className="progress-bar-wrap">
                <div
                  className="progress-bar"
                  style={{
                    width: `${(progress.current / progress.total) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}

          <div className="card-grid">
            {tampil.map((s) => {
              const sekolah = sekolahList.find((x) => x.id === s.sekolah_id);
              return (
                <KartuPreview
                  key={s.id}
                  s={s}
                  sekolah={sekolah}
                  selected={selected.has(s.id)}
                  onToggle={!isLoading ? toggleOne : undefined}
                />
              );
            })}
          </div>

          {tampil.length === 0 && (
            <div className="si-empty">
              <div className="si-empty-icon">🪪</div>
              <div className="si-empty-txt">
                Tidak ada siswa aktif untuk dicetak.
              </div>
            </div>
          )}
        </div>
        <div className="modal-foot">
          <button
            className="mf-btn cancel"
            onClick={onClose}
            disabled={isLoading}
          >
            Tutup
          </button>
          <button
            className="mf-btn primary"
            disabled={selected.size === 0 || isLoading}
            onClick={() => onCetak([...selected], zipNama)}
            style={{ opacity: selected.size === 0 || isLoading ? 0.5 : 1 }}
          >
            <Ic.download />{" "}
            {isLoading ? "Memproses..." : `Download ZIP (${selected.size})`}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Split Button ─────────────────────────────────────────────────────────────
function SplitButton({
  siswa,
  onEdit,
  onSPP,
  onCetakKartu,
  onReset,
  onArchive,
  onDelete,
  isSA,
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const fn = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, [open]);

  const close = () => setOpen(false);

  // Hapus hanya jika tidak ada history (cek dari DB — useSiswa.hapusSiswa akan validasi)
  const canDelete = !siswa.has_history;

  return (
    <div className="split-btn-wrap" ref={ref}>
      <button className="split-main" onClick={onEdit}>
        <Ic.edit /> Edit
      </button>
      <button
        className={`split-caret ${open ? "open" : ""}`}
        onClick={() => setOpen((o) => !o)}
        title="Aksi lainnya"
      >
        <Ic.chevron />
      </button>
      {open && (
        <div className="split-dropdown">
          <button
            className="split-dd-item"
            onClick={() => {
              close();
              onSPP();
            }}
          >
            <Ic.money /> Set SPP
          </button>
          <button
            className="split-dd-item"
            onClick={() => {
              close();
              onCetakKartu();
            }}
          >
            <Ic.id_card /> Cetak Kartu
          </button>

          {isSA && <div className="split-dd-div" />}
          {isSA && (
            <button
              className="split-dd-item"
              onClick={() => {
                close();
                onReset();
              }}
            >
              <Ic.refresh /> Reset Kode
            </button>
          )}

          <div className="split-dd-div" />
          <button
            className="split-dd-item"
            onClick={() => {
              close();
              onArchive();
            }}
          >
            <Ic.archive />{" "}
            {siswa.status === "aktif" ? "Tandai Lulus" : "Aktifkan Kembali"}
          </button>

          {canDelete && (
            <>
              <div className="split-dd-div" />
              <button
                className="split-dd-item danger"
                onClick={() => {
                  close();
                  onDelete();
                }}
              >
                <Ic.trash /> Hapus
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ─── MODAL IMPORT SISWA ───────────────────────────────────────────────────────
function ModalImportSiswa({ sekolahList, onClose, onImport }) {
  const [file, setFile] = useState(null);
  const [isDrag, setIsDrag] = useState(false);
  const [preview, setPreview] = useState(null); // { rows, errors }
  const [isParsing, setIsParsing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const fileRef = useRef(null);

  const handleFilePick = async (picked) => {
    if (!picked) return;
    const ext = picked.name.split(".").pop().toLowerCase();
    if (!["csv", "xlsx", "xls"].includes(ext)) return;
    setFile(picked);
    setIsParsing(true);
    const result = await parseSiswaFromFile(picked, sekolahList);
    setPreview(result);
    setIsParsing(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDrag(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handleFilePick(f);
  };

  const handleImport = async () => {
    if (!preview?.rows?.length) return;
    setIsImporting(true);
    await onImport(preview.rows);
    setIsImporting(false);
    onClose();
  };

  return (
    <div
      className="imp-modal-ov"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="imp-modal-box">
        <div className="imp-head">
          <span className="imp-title">Import Data Siswa</span>
          <button className="imp-close" onClick={onClose}>
            <Ic.x />
          </button>
        </div>

        <div className="imp-body">
          {/* Upload area */}
          {!file ? (
            <div
              className={`imp-drop${isDrag ? " drag" : ""}`}
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDrag(true);
              }}
              onDragLeave={() => setIsDrag(false)}
              onDrop={handleDrop}
            >
              <div className="imp-drop-ico">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
              </div>
              <div className="imp-drop-lbl">
                Klik atau drag &amp; drop file di sini
              </div>
              <div className="imp-drop-sub">
                Format yang didukung: .xlsx, .xls, .csv
              </div>
            </div>
          ) : (
            <div className="imp-file-chosen">
              <Ic.download />
              <span className="imp-file-name">{file.name}</span>
              <button
                className="imp-file-remove"
                onClick={() => {
                  setFile(null);
                  setPreview(null);
                }}
              >
                <Ic.x />
              </button>
            </div>
          )}

          {/* CTA download template */}
          <div className="imp-template-row">
            <span>Belum punya template?</span>
            <button
              className="imp-template-btn"
              onClick={() => generateTemplateSiswa()}
            >
              <Ic.download /> Download Template Data Siswa
            </button>
          </div>

          {/* Parsing state */}
          {isParsing && (
            <div
              style={{
                textAlign: "center",
                fontSize: ".8rem",
                color: "#9ca3af",
              }}
            >
              Membaca file...
            </div>
          )}

          {/* Preview hasil parse */}
          {preview && !isParsing && (
            <>
              {preview.rows.length > 0 && (
                <div className="imp-preview">
                  <div className="imp-preview-head">
                    Preview — {preview.rows.length} siswa siap diimport
                    {preview.rows.length > 5 && " (menampilkan 5 pertama)"}
                  </div>
                  <table className="imp-preview-table">
                    <thead>
                      <tr>
                        <th>Nama Siswa</th>
                        <th>NISN</th>
                        <th>Kelas</th>
                        <th>Sekolah</th>
                      </tr>
                    </thead>
                    <tbody>
                      {preview.rows.slice(0, 5).map((r, i) => {
                        const skl = sekolahList.find(
                          (s) => s.id === r.sekolah_id,
                        );
                        return (
                          <tr key={i}>
                            <td>{r.nama}</td>
                            <td style={{ fontFamily: "monospace" }}>
                              {r.nisn}
                            </td>
                            <td>{r.kelas}</td>
                            <td>{skl?.nama || r.sekolah_id}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {preview.errors.length > 0 && (
                <div className="imp-warnings">
                  <div className="imp-warn-title">
                    ⚠️ {preview.errors.length} baris dilewati:
                  </div>
                  {preview.errors.map((e, i) => (
                    <div key={i} className="imp-warn-item">
                      • {e}
                    </div>
                  ))}
                </div>
              )}

              {preview.rows.length === 0 && (
                <div
                  style={{
                    textAlign: "center",
                    fontSize: ".82rem",
                    color: "#dc2626",
                  }}
                >
                  Tidak ada data valid yang bisa diimport.
                </div>
              )}
            </>
          )}
        </div>

        <div className="imp-foot">
          <button className="modal-btn ghost" onClick={onClose}>
            Batal
          </button>
          <button
            className="modal-btn primary"
            onClick={handleImport}
            disabled={!preview?.rows?.length || isImporting}
            style={{ opacity: !preview?.rows?.length || isImporting ? 0.5 : 1 }}
          >
            {isImporting
              ? "Mengimport..."
              : `Import ${preview?.rows?.length ?? 0} Siswa`}
          </button>
        </div>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        style={{ display: "none" }}
        onChange={(e) => handleFilePick(e.target.files?.[0])}
      />
    </div>
  );
}

// ─── HEADER SPLIT BUTTON ──────────────────────────────────────────────────────
function HdrSplitBtn({
  mainLabel,
  mainIcon,
  mainAction,
  mainClass = "",
  items,
  isSA,
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const fn = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, [open]);
  const close = () => setOpen(false);

  // Filter items: tampilkan jika saOnly tidak di-set, saOnly=false, atau user adalah SA
  const visibleItems = items.filter((it) => !it.saOnly || isSA);
  if (!visibleItems.length && mainClass !== "primary") return null;

  return (
    <div className="hdr-split-wrap" ref={ref}>
      <button
        className={`hdr-split-main${mainClass ? ` ${mainClass}` : ""}`}
        onClick={mainAction}
      >
        {mainIcon} {mainLabel}
      </button>
      {visibleItems.length > 0 && (
        <button
          className={`hdr-split-caret${mainClass ? ` ${mainClass}` : ""}`}
          onClick={() => setOpen((o) => !o)}
          title="Opsi lainnya"
        >
          <Ic.chevron />
        </button>
      )}
      {open && (
        <div className="hdr-split-dd">
          {visibleItems.map((it, i) => (
            <button
              key={i}
              className="hdr-dd-item"
              onClick={() => {
                close();
                it.action();
              }}
            >
              {it.icon} {it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── SISWA PAGE (konten utama) ────────────────────────────────────────────────
function SiswaPageContent({ admin, sekolahList }) {
  const isSA = admin?.role === "superadmin";
  const sekolahIdAdmin = admin?.sekolah_id ?? null;

  // Hooks
  const siswaHook = useSiswa();
  const tagihanHook = useTagihan();
  const db = useDB();

  // ── Tahun ajaran dari settings DB (single source of truth) ──
  const settings = db.getSettings();
  const TAHUN_AJARAN_AKTIF = settings.tahun_ajaran || "2026/2027";

  // State
  const [refresh, setRefresh] = useState(0); // trigger re-read DB
  const [filterSekolah, setFilterSekolah] = useState(
    isSA ? "semua" : sekolahIdAdmin,
  );
  const [filterStatus, setFilterStatus] = useState("aktif");
  const [search, setSearch] = useState("");

  // Modals
  const [modalForm, setModalForm] = useState(null);
  const [modalSPP, setModalSPP] = useState(null);
  const [modalBulk, setModalBulk] = useState(false);
  const [modalCetakBulk, setModalCetakBulk] = useState(false);
  const [modalImport, setModalImport] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0); // trigger re-render setelah import
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [archiveTarget, setArchiveTarget] = useState(null);
  const [resetTarget, setResetTarget] = useState(null);
  const [cetakProgress, setCetakProgress] = useState({
    current: 0,
    total: 0,
    nama: "",
  });
  const [isCetakLoading, setIsCetakLoading] = useState(false);

  // Toast
  const [toast, setToast] = useState("");
  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  }, []);

  // ─── Data ──────────────────────────────────────────────────────────────────
  // Baca siswa langsung dari DB via hook (refresh trigger agar re-render)
  const allSiswa = siswaHook.getAllSiswa(isSA ? null : sekolahIdAdmin);

  const sekolahMap = Object.fromEntries(sekolahList.map((s) => [s.id, s]));

  const filtered = allSiswa.filter((s) => {
    const bySch = filterSekolah === "semua" || s.sekolah_id === filterSekolah;
    const bySt = filterStatus === "semua" || s.status === filterStatus;
    const byQ =
      !search ||
      s.nama.toLowerCase().includes(search.toLowerCase()) ||
      s.nisn.includes(search) ||
      s.kelas.toLowerCase().includes(search.toLowerCase());
    return bySch && bySt && byQ;
  });

  // Stats
  const totalAktif = allSiswa.filter((s) => s.status === "aktif").length;
  const totalLulus = allSiswa.filter((s) => s.status === "lulus").length;
  const totalKeluar = allSiswa.filter((s) => s.status === "keluar").length;

  // ─── Handlers ──────────────────────────────────────────────────────────────

  const handleSaveSiswa = (form) => {
    if (modalForm.mode === "add") {
      const result = siswaHook.tambahSiswa({
        nama: form.nama,
        nisn: form.nisn,
        kelas: form.kelas,
        sekolah_id: form.sekolah_id,
        status: form.status,
      });
      if (!result.success) {
        showToast(`✗ ${result.error}`);
        return;
      }

      // Generate tagihan dari bulan ini
      tagihanHook.generateTagihan(
        result.siswa.id,
        form.nominal_spp,
        TAHUN_AJARAN_AKTIF,
      );

      // Simpan nominal_spp ke siswa record (field tambahan untuk referensi cepat)
      siswaHook.updateSiswa(result.siswa.id, { nominal_spp: form.nominal_spp });

      showToast("✓ Siswa berhasil ditambahkan");
    } else {
      const prev = modalForm.data;
      const result = siswaHook.updateSiswa(prev.id, {
        nama: form.nama,
        nisn: form.nisn,
        kelas: form.kelas,
        sekolah_id: form.sekolah_id,
        status: form.status,
        nominal_spp: form.nominal_spp,
      });
      if (!result.success) {
        showToast(`✗ ${result.error}`);
        return;
      }

      // Jika nominal berubah, override tagihan dari bulan ini
      if (form.nominal_spp !== prev.nominal_spp) {
        tagihanHook.overrideNominal(
          prev.id,
          form.nominal_spp,
          TAHUN_AJARAN_AKTIF,
          null,
        );
      }

      showToast("✓ Data siswa diperbarui");
    }
    setModalForm(null);
    setRefresh((r) => r + 1);
  };

  const handleSetSPP = (nominal) => {
    const siswa = modalSPP;
    siswaHook.updateSiswa(siswa.id, { nominal_spp: nominal });
    tagihanHook.overrideNominal(siswa.id, nominal, TAHUN_AJARAN_AKTIF, null);
    setModalSPP(null);
    showToast("✓ Nominal SPP diperbarui");
    setRefresh((r) => r + 1);
  };

  const handleBulkSPP = (updates) => {
    // updates: { siswa_id: nominal }
    Object.entries(updates).forEach(([id, nominal]) => {
      siswaHook.updateSiswa(id, { nominal_spp: nominal });
      tagihanHook.overrideNominal(id, nominal, TAHUN_AJARAN_AKTIF, null);
    });
    setModalBulk(false);
    showToast("✓ Nominal SPP massal diperbarui");
    setRefresh((r) => r + 1);
  };

  const handleDelete = () => {
    const result = siswaHook.hapusSiswa(deleteTarget.id);
    setDeleteTarget(null);
    if (!result.success) {
      showToast(`✗ ${result.error}`);
      return;
    }
    showToast("Data siswa dihapus");
    setRefresh((r) => r + 1);
  };

  const handleArchive = () => {
    const target = archiveTarget;
    const newStatus = target.status === "aktif" ? "lulus" : "aktif";
    const result = siswaHook.ubahStatus(target.id, newStatus);
    if (!result.success) {
      showToast(`✗ ${result.error}`);
      return;
    }

    // Jika lulus: arsipkan tagihan yang belum lunas
    if (newStatus === "lulus") {
      tagihanHook.arsipkanTagihan(target.id, TAHUN_AJARAN_AKTIF, "siswa_lulus");
    }

    setArchiveTarget(null);
    showToast(
      newStatus === "lulus"
        ? "✓ Siswa ditandai lulus"
        : "✓ Siswa diaktifkan kembali",
    );
    setRefresh((r) => r + 1);
  };

  const handleResetKode = () => {
    // SA only — guard sudah di UI (tombol tidak muncul kalau bukan SA)
    const result = siswaHook.resetKodeSiswa(resetTarget.id);
    setResetTarget(null);
    if (!result.success) {
      showToast(`✗ ${result.error}`);
      return;
    }
    showToast(`✓ Kode direset → ${result.newCode}. Kartu lama tidak berlaku.`);
    setRefresh((r) => r + 1);
  };

  const handleCetakKartuSatu = async (s) => {
    // Generate QR token dulu jika belum ada
    const { siswa: updated } = siswaHook.generateQRSiswa(s.id);
    const sekolah = sekolahMap[s.sekolah_id];
    try {
      await downloadKartu({ siswa: updated || s, sekolah });
      showToast(`⬇ Kartu ${s.nama} diunduh`);
    } catch (e) {
      showToast("✗ Gagal generate kartu: " + e.message);
    }
    setRefresh((r) => r + 1);
  };

  const handleCetakKartuBulk = async (ids, zipNama) => {
    setIsCetakLoading(true);

    // Generate QR untuk semua yang belum punya — langsung update DB
    siswaHook.generateQRBulk(ids);

    // Ambil data TERBARU langsung dari DB (bukan state React yang stale)
    const items = ids
      .map((id) => {
        const siswa = db.getById("siswa", id);
        const sekolah = sekolahMap[siswa?.sekolah_id];
        return { siswa, sekolah };
      })
      .filter((x) => x.siswa && x.sekolah);

    try {
      await downloadKartuBulkZip(items, ({ current, total, nama }) => {
        setCetakProgress({ current, total, nama });
      });
      showToast(`⬇ ${ids.length} kartu diunduh sebagai ${zipNama}.zip`);
    } catch (e) {
      showToast("✗ Gagal membuat ZIP: " + e.message);
    }

    setIsCetakLoading(false);
    setModalCetakBulk(false);
    setRefresh((r) => r + 1);
  };

  const handleExportExcel = async () => {
    try {
      await exportExcelSiswa(
        allSiswa,
        sekolahList,
        isSA ? null : sekolahIdAdmin,
      );
      showToast("✓ Data siswa diekspor ke Excel");
    } catch (e) {
      showToast("✗ Gagal export: " + e.message);
    }
  };

  const handleImportSiswa = async (rows) => {
    let sukses = 0;
    let gagal = 0;
    for (const r of rows) {
      const result = siswaHook.tambahSiswa(r);
      if (result.success) sukses++;
      else gagal++;
    }
    // Trigger re-render dengan increment counter
    setRefreshKey((k) => k + 1);
    showToast(
      `✓ Import selesai: ${sukses} ditambahkan${gagal ? `, ${gagal} gagal (NISN duplikat)` : ""}`,
    );
  };

  const siswaAktif = allSiswa.filter(
    (s) =>
      s.status === "aktif" && (isSA ? true : s.sekolah_id === sekolahIdAdmin),
  );
  const sekolahNama = (id) => sekolahMap[id]?.nama || "-";

  return (
    <div className="ad-page">
      <style>{css}</style>

      {/* Header */}
      <div
        className="fu fu1"
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          position: "relative",
          zIndex: 1,
        }}
      >
        <div>
          <div className="ad-ptitle">Manajemen Siswa</div>
          <div className="ad-psub">
            Data siswa terdaftar · LPIH Malinau
            {!isSA && sekolahIdAdmin && ` · ${sekolahNama(sekolahIdAdmin)}`}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
            justifyContent: "flex-end",
            paddingBottom: "10px",
          }}
        >
          {/* Split Button 1: Export + actions */}
          <HdrSplitBtn
            mainLabel="Export Siswa"
            mainIcon={<Ic.download />}
            mainAction={handleExportExcel}
            isSA={isSA}
            items={[
              {
                label: "Set SPP Massal",
                icon: <Ic.money />,
                action: () => setModalBulk(true),
                saOnly: true, // hanya SA bisa set SPP massal lintas sekolah
              },
              {
                label: "Cetak Kartu Massal",
                icon: <Ic.print />,
                action: () => setModalCetakBulk(true),
                saOnly: false, // semua admin bisa cetak kartu
              },
            ]}
          />
          {/* Split Button 2: Tambah Siswa + Import */}
          <HdrSplitBtn
            mainLabel="Tambah Siswa Manual"
            mainIcon={<Ic.plus />}
            mainAction={() => setModalForm({ mode: "add" })}
            mainClass="primary"
            isSA={isSA}
            items={[
              {
                label: "Import Siswa",
                icon: <Ic.upload />,
                action: () => setModalImport(true),
              },
            ]}
          />
        </div>
      </div>

      {/* Stats */}
      <div className="tm-stats fu fu2" style={{ zIndex: 0 }}>
        {[
          {
            label: "Siswa Aktif",
            val: totalAktif,
            color: "#16a34a",
            textColor: "#166534",
          },
          {
            label: "Lulus",
            val: totalLulus,
            color: "#0369a1",
            textColor: "#0369a1",
          },
          {
            label: "Keluar",
            val: totalKeluar,
            color: "#94a3b8",
            textColor: "#64748b",
          },
          {
            label: "Total",
            val: totalAktif + totalLulus + totalKeluar,
            color: "#6b7280",
            textColor: "#111827",
          },
        ].map((st) => (
          <div className="tm-stat" key={st.label}>
            <div className="tm-stat-dot" style={{ background: st.color }} />
            <div>
              <div className="tm-stat-val" style={{ color: st.textColor }}>
                {st.val}
              </div>
              <div className="tm-stat-lbl">{st.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="si-toolbar fu fu3">
        <div className="si-search-wrap">
          <div className="si-search-icon">
            <Ic.search />
          </div>
          <input
            className="si-search"
            placeholder="Cari nama, NISN, atau kelas…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {isSA && (
          <select
            className="si-select"
            value={filterSekolah}
            onChange={(e) => setFilterSekolah(e.target.value)}
          >
            <option value="semua">Semua Sekolah</option>
            {sekolahList.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nama}
              </option>
            ))}
          </select>
        )}
        <select
          className="si-select"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="semua">Semua Status</option>
          <option value="aktif">Aktif</option>
          <option value="lulus">Lulus</option>
          <option value="keluar">Keluar</option>
        </select>
      </div>

      {/* Tabel */}
      <div className="ad-card fu fu3">
        <div className="si-table-wrap">
          <table className="ad-table">
            <thead>
              <tr>
                <th>Nama Siswa</th>
                <th>NISN</th>
                <th>Kelas</th>
                {isSA && <th>Sekolah</th>}
                <th>Status</th>
                <th>QR</th>
                <th>Nominal SPP</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={isSA ? 9 : 8}>
                    <div className="si-empty">
                      <div className="si-empty-icon">🎓</div>
                      <div className="si-empty-txt">
                        {search || filterStatus !== "semua"
                          ? "Tidak ada siswa yang cocok dengan filter."
                          : "Belum ada data siswa."}
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{s.nama}</div>
                      <div className="td-m">
                        {sekolahMap[s.sekolah_id]?.jenjang || "-"}
                      </div>
                    </td>
                    <td className="td-mono">{s.nisn}</td>
                    <td className="td-m">{s.kelas}</td>
                    {isSA && (
                      <td
                        className="td-m"
                        style={{
                          maxWidth: 140,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {sekolahNama(s.sekolah_id)}
                      </td>
                    )}
                    <td>
                      <StatusBadge status={s.status} />
                    </td>
                    <td>
                      <span
                        className={`badge ${s.qr_active ? "b-qr-on" : "b-qr-off"}`}
                      >
                        {s.qr_active ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td style={{ fontWeight: 500 }}>
                      {fmtRupiah(s.nominal_spp)}
                    </td>
                    <td>
                      <SplitButton
                        siswa={s}
                        isSA={isSA}
                        onEdit={() => setModalForm({ mode: "edit", data: s })}
                        onSPP={() => setModalSPP(s)}
                        onCetakKartu={() => handleCetakKartuSatu(s)}
                        onReset={() => setResetTarget(s)}
                        onArchive={() => setArchiveTarget(s)}
                        onDelete={() => setDeleteTarget(s)}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {filtered.length > 0 && (
          <div className="tbl-footer">
            <span className="td-m">{filtered.length} siswa ditampilkan</span>
            {filterStatus === "semua" && (
              <span className="td-m">
                Aktif: {filtered.filter((s) => s.status === "aktif").length} ·{" "}
                Lulus: {filtered.filter((s) => s.status === "lulus").length} ·{" "}
                Keluar: {filtered.filter((s) => s.status === "keluar").length}
              </span>
            )}
          </div>
        )}
      </div>

      {/* ─── MODALS ─── */}
      {modalForm && (
        <ModalSiswa
          mode={modalForm.mode}
          data={modalForm.data}
          sekolahList={sekolahList}
          isSA={isSA}
          sekolahIdAdmin={sekolahIdAdmin}
          onClose={() => setModalForm(null)}
          onSave={handleSaveSiswa}
        />
      )}

      {modalSPP && (
        <ModalSetSPP
          siswa={modalSPP}
          sekolahList={sekolahList}
          tahunAjaran={TAHUN_AJARAN_AKTIF}
          onClose={() => setModalSPP(null)}
          onSave={handleSetSPP}
        />
      )}

      {modalBulk && (
        <ModalBulkSPP
          siswaList={allSiswa}
          sekolahList={sekolahList}
          isSA={isSA}
          sekolahIdAdmin={sekolahIdAdmin}
          onClose={() => setModalBulk(false)}
          onSave={handleBulkSPP}
        />
      )}

      {modalCetakBulk && (
        <ModalCetakKartuBulk
          siswaList={siswaAktif}
          sekolahList={sekolahList}
          isLoading={isCetakLoading}
          progress={cetakProgress}
          onClose={() => !isCetakLoading && setModalCetakBulk(false)}
          onCetak={handleCetakKartuBulk}
        />
      )}

      {deleteTarget && (
        <ModalConfirm
          icon={<Ic.trash />}
          title="Hapus Data Siswa"
          sub={
            <>
              Data siswa <strong>"{deleteTarget.nama}"</strong> akan dihapus
              permanen.
              <br />
              Tindakan ini tidak dapat dibatalkan.
            </>
          }
          confirmLabel={
            <>
              <Ic.trash /> Ya, Hapus
            </>
          }
          confirmClass="danger"
          onConfirm={handleDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}

      {archiveTarget && (
        <ModalConfirm
          icon={<Ic.archive />}
          iconClass="warn"
          title={
            archiveTarget.status === "aktif"
              ? "Tandai Siswa Lulus"
              : "Aktifkan Kembali"
          }
          sub={
            archiveTarget.status === "aktif" ? (
              <>
                Siswa <strong>"{archiveTarget.nama}"</strong> akan ditandai
                lulus. QR kartu akan dinonaktifkan.
              </>
            ) : (
              <>
                Siswa <strong>"{archiveTarget.nama}"</strong> akan diaktifkan
                kembali.
              </>
            )
          }
          confirmLabel={
            archiveTarget.status === "aktif"
              ? "Ya, Tandai Lulus"
              : "Aktifkan Kembali"
          }
          confirmClass="warn"
          onConfirm={handleArchive}
          onClose={() => setArchiveTarget(null)}
        />
      )}

      {resetTarget && (
        <ModalConfirm
          icon={<Ic.refresh />}
          iconClass="warn"
          title="Reset Kode Siswa"
          sub={
            <>
              Kode akses <strong>"{resetTarget.nama}"</strong> akan direset.
              Kode lama tidak bisa dipakai dan kartu lama menjadi tidak aktif.
            </>
          }
          confirmLabel={
            <>
              <Ic.refresh /> Ya, Reset Kode
            </>
          }
          confirmClass="warn"
          onConfirm={handleResetKode}
          onClose={() => setResetTarget(null)}
        />
      )}

      {modalImport && (
        <ModalImportSiswa
          sekolahList={sekolahList}
          onClose={() => setModalImport(false)}
          onImport={handleImportSiswa}
        />
      )}

      <Toast msg={toast} />
    </div>
  );
}

// ─── PAGE EXPORT ──────────────────────────────────────────────────────────────
export default function AdminSiswaPage() {
  const auth = useAdminAuth();
  const db = useDB();

  const session = auth.getAdminSession();
  const admin = session
    ? { nama: session.nama, role: session.role, sekolah_id: session.sekolah_id }
    : { nama: "Admin", role: "admin_sekolah", sekolah_id: null };

  const sekolahList = db.getAll("sekolah");

  const { handleBackup, handleRestore } = useBackupRestore();
  const isSA = admin?.role === "superadmin";

  return (
    <AdminLayout
      title="Siswa"
      admin={admin}
      onLogout={() => {
        auth.logout();
        window.location.href = "/admin";
      }}
      onBackup={isSA ? handleBackup : undefined}
      onRestore={isSA ? handleRestore : undefined}
    >
      <SiswaPageContent admin={admin} sekolahList={sekolahList} />
    </AdminLayout>
  );
}
