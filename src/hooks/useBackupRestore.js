/**
 * useBackupRestore.js — Hook reusable untuk fitur Backup & Restore data
 *
 * Penggunaan:
 *   const { handleBackup, handleRestore } = useBackupRestore();
 *   <AdminLayout onBackup={handleBackup} onRestore={handleRestore} ... />
 */

import useDB from "./useDB";

export default function useBackupRestore() {
  const db = useDB();

  function handleBackup() {
    try {
      const json = db.backupAll();
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const tgl = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `backup-lpih-${tgl}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert("Gagal membuat backup: " + e.message);
    }
  }

  function handleRestore() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const ok = window.confirm(
          "⚠️ Restore akan MENGGANTI SELURUH data saat ini dengan data dari file backup.\n\nLanjutkan?"
        );
        if (!ok) return;
        const success = db.restoreAll(ev.target.result);
        if (success) {
          alert("✅ Restore berhasil! Halaman akan dimuat ulang.");
          window.location.reload();
        } else {
          alert("❌ Restore gagal. Pastikan file backup valid.");
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }

  return { handleBackup, handleRestore };
}
