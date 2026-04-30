/**
 * useSPP.js — Distribute Payment Engine + Export Excel
 *
 * Logika inti (dari Blueprint):
 *
 * Contoh distribute:
 *   Tagihan: Jan 150k (sisa 150k), Feb 150k (belum bayar)
 *   Input bayar: 200k
 *
 *   Hasil history_spp.items:
 *     [
 *       { bulan: "2026-01", nominal: 150k },  ← full lunas
 *       { bulan: "2026-02", nominal: 50k }    ← carry-over
 *     ]
 *   Total: 200k
 *
 * Carry-over: sisa bayar otomatis ke bulan berikutnya yang belum/kurang bayar.
 * history_spp IMMUTABLE — sekali simpan tidak pernah diubah/dihapus.
 * Audit trail wajib di setiap record.
 */

import { useCallback } from 'react';
import useDB from './useDB';
import useTagihan from './useTagihan';
import useHistorySPP from './useHistorySPP';
import { getTanggalHariIni, getBulanTahunAjaran, formatBulan, formatRupiah } from '../utils/formatters';

const useSPP = () => {
  const db = useDB();
  const tagihanHook = useTagihan();
  const historyHook = useHistorySPP();

  // ─── Core: Distribute Payment ─────────────────────────────

  /**
   * Hitung distribusi pembayaran ke bulan-bulan outstanding.
   * Pure function — tidak menyimpan ke DB, hanya hitung distribusi.
   *
   * @param {number} jumlahBayar - nominal yang dibayarkan
   * @param {object[]} outstanding - tagihan outstanding urut bulan (dari useTagihan)
   * @returns {{
   *   items: { bulan: string, nominal: number }[],
   *   total: number,
   *   sisaBayar: number,        // sisa yang tidak bisa didistribusikan (overpayment)
   *   distribusi: object[]      // detail per tagihan: bulan, nominal, sisa_sebelum, dibayar, sisa_sesudah
   * }}
   */
  const hitungDistribusi = useCallback((jumlahBayar, outstanding) => {
    let sisa = jumlahBayar;
    const items = [];
    const distribusi = [];

    for (const tagihan of outstanding) {
      if (sisa <= 0) break;

      const sisaTagihan = tagihan.sisa; // sisa yang belum dibayar (sudah dihitung di useTagihan)
      const dibayar = Math.min(sisa, sisaTagihan);

      if (dibayar > 0) {
        items.push({ bulan: tagihan.bulan, nominal: dibayar });
        distribusi.push({
          bulan: tagihan.bulan,
          nominalTagihan: tagihan.nominal,
          paid_sebelum: tagihan.paid,
          dibayar,
          sisa_sesudah: sisaTagihan - dibayar,
          lunas: dibayar >= sisaTagihan,
        });
        sisa -= dibayar;
      }
    }

    return {
      items,
      total: jumlahBayar - sisa,
      sisaBayar: sisa,       // > 0 berarti overpayment (tidak ada tagihan lagi)
      distribusi,
    };
  }, []);

  /**
   * Preview distribusi pembayaran sebelum disimpan.
   * Ditampilkan di form input pembayaran sebelum user klik Simpan.
   *
   * @param {string} siswaId
   * @param {number} jumlahBayar
   * @param {string} tahunAjaran
   * @returns {{
   *   valid: boolean,
   *   error?: string,
   *   distribusi: object[],
   *   total: number,
   *   sisaBayar: number,
   * }}
   */
  const previewDistribusi = useCallback(
    (siswaId, jumlahBayar, tahunAjaran) => {
      if (!jumlahBayar || jumlahBayar <= 0) {
        return { valid: false, error: 'Jumlah bayar harus lebih dari 0.', distribusi: [] };
      }

      const outstanding = tagihanHook.getTagihanOutstanding(siswaId, tahunAjaran);

      if (outstanding.length === 0) {
        return { valid: false, error: 'Tidak ada tagihan outstanding untuk siswa ini.', distribusi: [] };
      }

      const result = hitungDistribusi(jumlahBayar, outstanding);
      return { valid: true, ...result };
    },
    [tagihanHook, hitungDistribusi]
  );

  /**
   * Simpan pembayaran: distribute → simpan ke history_spp.
   * Audit trail wajib dari session admin aktif.
   *
   * @param {{
   *   siswaId: string,
   *   jumlahBayar: number,
   *   tahunAjaran: string,
   *   auditTrail: { input_oleh: string, input_nama: string, input_role: string }
   * }} params
   * @returns {{ success: boolean, history?: object, distribusi?: object[], error?: string }}
   */
  const simpanPembayaran = useCallback(
    ({ siswaId, jumlahBayar, tahunAjaran, auditTrail }) => {
      // Validasi audit trail
      if (!auditTrail?.input_oleh || !auditTrail?.input_nama || !auditTrail?.input_role) {
        return { success: false, error: 'Audit trail wajib diisi. Pastikan session admin aktif.' };
      }

      if (!jumlahBayar || jumlahBayar <= 0) {
        return { success: false, error: 'Jumlah bayar harus lebih dari 0.' };
      }

      // Ambil outstanding
      const outstanding = tagihanHook.getTagihanOutstanding(siswaId, tahunAjaran);
      if (outstanding.length === 0) {
        return { success: false, error: 'Tidak ada tagihan outstanding.' };
      }

      // Hitung distribusi
      const { items, total, distribusi } = hitungDistribusi(jumlahBayar, outstanding);

      if (items.length === 0) {
        return { success: false, error: 'Distribusi pembayaran gagal — tidak ada item.' };
      }

      // Simpan ke history_spp (immutable)
      const result = historyHook.simpanHistory({
        siswa_id: siswaId,
        tanggal: getTanggalHariIni(),
        items,
        total,
        input_oleh: auditTrail.input_oleh,
        input_nama: auditTrail.input_nama,
        input_role: auditTrail.input_role,
      });

      if (!result.success) return result;

      return { success: true, history: result.history, distribusi };
    },
    [tagihanHook, historyHook, hitungDistribusi]
  );

  // ─── Export Excel ─────────────────────────────────────────

  /**
   * Generate data untuk export Excel rekap SPP.
   * Dipakai oleh exportHelper.js (SheetJS).
   *
   * Format baris: Nama | NISN | Sekolah | Bulan | Nominal | Terbayar | Sisa | Status
   *
   * @param {string|null} sekolahId - null = semua (SA)
   * @param {string} tahunAjaran
   * @returns {object[]} array baris siap di-pass ke XLSX.utils.json_to_sheet
   */
  const getDataExcel = useCallback(
    (sekolahId, tahunAjaran) => {
      const allSiswa = sekolahId
        ? db.findWhere('siswa', { sekolah_id: sekolahId })
        : db.getAll('siswa');

      const allSekolah = db.getAll('sekolah');
      const sekolahMap = Object.fromEntries(allSekolah.map((s) => [s.id, s]));

      const rows = [];

      for (const siswa of allSiswa) {
        const { tagihan } = tagihanHook.getTagihanWithStatus(siswa.id, tahunAjaran);
        const sekolah = sekolahMap[siswa.sekolah_id];

        for (const t of tagihan) {
          rows.push({
            'Nama Siswa': siswa.nama,
            'NISN': siswa.nisn,
            'Kelas': siswa.kelas,
            'Sekolah': sekolah?.nama || '-',
            'Bulan': formatBulan(t.bulan),
            'Nominal (Rp)': t.nominal,
            'Terbayar (Rp)': t.paid,
            'Sisa (Rp)': t.sisa,
            'Status': t.statusLabel,
          });
        }
      }

      return rows;
    },
    [db, tagihanHook]
  );

  /**
   * Generate data untuk export Excel riwayat pembayaran.
   *
   * @param {string|null} sekolahId
   * @returns {object[]}
   */
  const getDataExcelRiwayat = useCallback(
    (sekolahId) => {
      const history = historyHook.getAllHistory(sekolahId);

      return history.map((h) => ({
        'Tanggal': h.tanggal,
        'Nama Siswa': h.siswa_nama,
        'NISN': h.siswa_nisn,
        'Sekolah': h.sekolah_nama,
        'Detail Bulan': (h.items || [])
          .map((item) => `${formatBulan(item.bulan)} (${formatRupiah(item.nominal, false)})`)
          .join(', '),
        'Total Bayar (Rp)': h.total,
        'Dicatat Oleh': h.input_nama,
        'Role': h.input_role === 'superadmin' ? 'Superadmin' : 'Admin Sekolah',
      }));
    },
    [historyHook]
  );

  // ─── Dashboard Stats ──────────────────────────────────────

  /**
   * Ringkasan SPP per sekolah untuk tabel dashboard SA.
   * @param {string} tahunAjaran
   * @returns {object[]} satu baris per sekolah
   */
  const getRingkasanPerSekolah = useCallback(
    (tahunAjaran) => {
      const allSekolah = db.getAll('sekolah');

      return allSekolah.map((sekolah) => {
        const siswaAktif = db.findWhere('siswa', {
          sekolah_id: sekolah.id,
          status: 'aktif',
        });

        const totalTunggakan = tagihanHook.getTotalTunggakanSekolah(sekolah.id, tahunAjaran);
        const ppdbPending = db.findWhere('ppdb', {
          sekolah_id: sekolah.id,
          status: 'pending',
        }).length;

        return {
          sekolah_id: sekolah.id,
          nama: sekolah.nama,
          jenjang: sekolah.jenjang,
          siswaAktif: siswaAktif.length,
          totalTunggakan,
          ppdbPending,
        };
      });
    },
    [db, tagihanHook]
  );

  return {
    // Core distribute
    hitungDistribusi,
    previewDistribusi,
    simpanPembayaran,

    // Export
    getDataExcel,
    getDataExcelRiwayat,

    // Dashboard
    getRingkasanPerSekolah,
  };
};

export default useSPP;
