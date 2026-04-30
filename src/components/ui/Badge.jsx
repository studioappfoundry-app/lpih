/**
 * Badge.jsx — Reusable badge component
 *
 * Exports:
 *   - JenjangBadge  → badge jenjang sekolah: TK / SD / SMP / SMA
 *   - StatusSPPBadge → badge status SPP: lunas / kurang_bayar / belum_bayar
 *   - Badge         → generic badge dengan variant prop
 *
 * Design tokens (dari BLUEPRINT_FINAL.md):
 *   TK:  bg-emerald-50  text-emerald-700  border-emerald-100
 *   SD:  bg-sky-50      text-sky-700      border-sky-100
 *   SMP: bg-amber-50    text-amber-700    border-amber-100
 *   SMA: bg-violet-50   text-violet-700   border-violet-100
 *
 *   Lunas:        bg-emerald-100  text-emerald-800  border-emerald-200
 *   Kurang Bayar: bg-amber-100   text-amber-800    border-amber-200
 *   Belum Bayar:  bg-red-100     text-red-800      border-red-200
 */

// ─── STYLE MAPS ───────────────────────────────────────────────────────────────

const JENJANG_STYLES = {
  TK:  "bg-emerald-50 text-emerald-700 border border-emerald-100",
  SD:  "bg-sky-50 text-sky-700 border border-sky-100",
  SMP: "bg-amber-50 text-amber-700 border border-amber-100",
  SMA: "bg-violet-50 text-violet-700 border border-violet-100",
};

const STATUS_SPP_STYLES = {
  lunas:        "bg-emerald-100 text-emerald-800 border border-emerald-200",
  kurang_bayar: "bg-amber-100 text-amber-800 border border-amber-200",
  belum_bayar:  "bg-red-100 text-red-800 border border-red-200",
};

const STATUS_SPP_LABEL = {
  lunas:        "Lunas",
  kurang_bayar: "Kurang Bayar",
  belum_bayar:  "Belum Bayar",
};

const GENERIC_VARIANTS = {
  default:  "bg-stone-100 text-stone-700 border border-stone-200",
  success:  "bg-emerald-100 text-emerald-800 border border-emerald-200",
  warning:  "bg-amber-100 text-amber-800 border border-amber-200",
  danger:   "bg-red-100 text-red-800 border border-red-200",
  info:     "bg-sky-100 text-sky-800 border border-sky-200",
  purple:   "bg-violet-100 text-violet-800 border border-violet-200",
  superadmin: "bg-amber-100 text-amber-800 border border-amber-200",
  pending:  "bg-stone-100 text-stone-600 border border-stone-200",
};

// ─── BASE STYLE ───────────────────────────────────────────────────────────────

const BASE = "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium leading-none select-none";

// ─── COMPONENTS ───────────────────────────────────────────────────────────────

/**
 * JenjangBadge
 * @param {string} jenjang - "TK" | "SD" | "SMP" | "SMA"
 */
export function JenjangBadge({ jenjang }) {
  const cls = JENJANG_STYLES[jenjang] || JENJANG_STYLES.SD;
  return <span className={`${BASE} ${cls}`}>{jenjang}</span>;
}

/**
 * StatusSPPBadge
 * @param {string} status - "lunas" | "kurang_bayar" | "belum_bayar"
 */
export function StatusSPPBadge({ status }) {
  const cls = STATUS_SPP_STYLES[status] || STATUS_SPP_STYLES.belum_bayar;
  const label = STATUS_SPP_LABEL[status] || status;
  return <span className={`${BASE} ${cls}`}>{label}</span>;
}

/**
 * Badge — generic
 * @param {string} variant - "default" | "success" | "warning" | "danger" | "info" | "purple" | "superadmin" | "pending"
 * @param {ReactNode} children
 * @param {string} className - extra classes
 */
export function Badge({ variant = "default", children, className = "" }) {
  const cls = GENERIC_VARIANTS[variant] || GENERIC_VARIANTS.default;
  return <span className={`${BASE} ${cls} ${className}`}>{children}</span>;
}

// Default export → JenjangBadge untuk backwards compat dengan AdminDashboard pattern
export default JenjangBadge;
