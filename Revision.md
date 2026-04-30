# Revision Plan — LPIH Malinau

> Strategi batch hemat token: setiap batch diselesaikan dalam 1 sesi chat.  
> Setelah tiap batch selesai, **ZIP ulang proyek** dan upload ke sesi baru.

---

## BATCH 1 — Auth & Session Fixes (Kritikal)

> **File utama:** `useAdminAuth.js`, `useAuth.js`, `AdminLoginPage.jsx`, `PortalLoginPage.jsx`, `App.jsx`

| No  | Item                                        | Masalah                                            | Solusi                                                                                                                  |
| --- | ------------------------------------------- | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| 7   | Skip konfirmasi login admin                 | Setelah login muncul popup "login berhasil"        | Hapus toast/confirm, langsung `navigate('/admin/dashboard')`                                                            |
| 5   | Portal siswa tidak bisa masuk               | Credential/data siswa tidak ditemukan              | Cek `useAuth.js` → fungsi `loginManual` → pastikan lookup NISN+kode cocok dengan `seedData`. Tambah debug log sementara |
| 10  | Tombol Keluar admin sekolah tidak berfungsi | `logout()` tidak dipanggil / navigate salah        | Cek `AdminSidebar.jsx` handler logout, pastikan `sessionStorage.removeItem` + `navigate('/admin')` dipanggil            |
| 8   | AdminPPDB ubah session ke admin_sekolah     | Saat superadmin buka `/admin/ppdb` session berubah | Cek `AdminPpdbPage.jsx` — kemungkinan ada `createSession` yang tidak sengaja terpanggil, hapus atau guard               |

**Estimasi token: rendah-sedang** — 4 file, perubahan logika terfokus.

---

## BATCH 2 — UI Aksi Dropdown (Seragamkan Komponen)

> **File utama:** `AdminSppPage.jsx`, `AdminArtikelPage.jsx`, `AdminTestimoniPage.jsx`, `AdminPenggunaPage.jsx`, `AdminSiswaPage.jsx` (sebagai referensi)

| No  | Item                                       | Masalah                                                                                   | Solusi                                                                                                                             |
| --- | ------------------------------------------ | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Dropdown aksi seragam                      | SPP/Artikel/Testimoni/Pengguna pakai tombol terpisah                                      | Buat komponen `<ActionDropdown />` reusable persis seperti di `AdminSiswaPage`, lalu terapkan ke 4 halaman admin lainnya           |
| 3   | Riwayat Pembayaran SPP                     | Kolom "Aksi" → ganti jadi tombol "Lihat Nota" + dropdown dengan item **Hapus Pembayaran** | Di `AdminSppPage` tab Riwayat: rename kolom, ganti tombol, tambah handler `hapusPembayaran()` dengan confirm dialog                |
| 2   | AdminArtikelPage blank                     | Halaman tidak render apapun                                                               | Buka file, cari error: kemungkinan import rusak, hook dipanggil salah, atau conditional render yang selalu false. Fix render logic |
| 9   | Reset PW di AdminPengguna hapus semua data | Setelah reset PW, tabel kosong                                                            | Bug di handler `resetPassword()`: kemungkinan `setUsers([])` atau `db.set('admin_users', [])` terpanggil. Isolasi dan fix          |

**Estimasi token: sedang** — Banyak file tapi perubahan UI berulang (copy pattern).

---

## BATCH 3 — Data Integrity & Seed Fixes

> **File utama:** `seedData.js`, `useDB.js`, semua halaman yang punya data hardcode

| No  | Item                                          | Masalah                                                        | Solusi                                                                                                                                |
| --- | --------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 12  | Data hanya dari seedData.js                   | Beberapa file ada data lokal yang tabrakan dengan localStorage | Audit semua `.jsx` — hapus semua array/objek data statis yang duplikat. Semua baca dari `useDB` hook                                  |
| 19  | PPDB data gender salah                        | Daftar laki-laki tapi di AdminPPDB jadi perempuan              | Cek `PPDBPage.jsx` → field `jenis_kelamin` saat submit, pastikan value yang dikirim sesuai. Cek juga `AdminPpdbPage` saat render      |
| 20  | AdminPPDB terima siswa tidak masuk AdminSiswa | Aksi "Terima" tidak push data ke `siswa` di localStorage       | Cek handler `terimaSiswa()`: harus buat objek siswa baru + `db.set`/`db.push` ke key `siswa`, lalu update status PPDB jadi `diterima` |
| 18  | Ulasan dari publik tidak masuk AdminTestimoni | Form kirim ulasan tidak menyimpan ke localStorage              | Cek `HomePage.jsx` form testimoni → pastikan submit memanggil `useDB` untuk push ke key `testimoni` bukan hanya state lokal           |

**Estimasi token: sedang** — Debugging data flow, tidak banyak UI baru.

---

## BATCH 4 — Public Page Bugs (Konten & Navigasi)

> **File utama:** `HomePage.jsx`, `BlogPage.jsx`, `Footer.jsx`, `Navbar.jsx`

| No  | Item                                    | Masalah                                   | Solusi                                                                                                                                                          |
| --- | --------------------------------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 13  | Testimoni di Homepage teks hilang       | Teks tidak muncul di kartu testimoni      | Cek render kartu: kemungkinan field `isi` vs `teks` vs `content` tidak cocok dengan key di seedData                                                             |
| 14  | Blog detail tidak ada konten/tag        | Detail artikel blank, tag tidak muncul    | Cek `BlogPage.jsx` saat mode detail: pastikan field `konten`/`content` dirender sebagai HTML (`dangerouslySetInnerHTML`), dan field `tags` di-map               |
| 16  | Footer link #profil tidak scroll        | Klik di footer tidak scroll smooth        | Tambah `onClick` handler: jika sudah di `/`, pakai `document.querySelector('#profil').scrollIntoView()`. Cek apakah section `id="profil"` ada di `HomePage.jsx` |
| 17  | Navbar/Footer #profil dari halaman lain | Langsung append `#profil` ke URL sekarang | Ubah link menjadi: navigate ke `/` lalu setelah mount/hashchange scroll ke `#profil`. Gunakan `useNavigate` + `useEffect` dengan `location.hash`                |
| 21  | Carousel breakpoint mobile/tablet       | SplideJS selalu 3 perPage                 | Tambah option `breakpoints: { 768: { perPage: 1 }, 1024: { perPage: 1 } }` di config Splide testimoni dan artikel                                               |

**Estimasi token: rendah-sedang** — Fix konten dan navigasi, tidak ada fitur baru besar.

---

## BATCH 5 — Fitur Baru & Portal Siswa

> **File utama:** `App.jsx`, `PortalLoginPage.jsx`, `PortalHomePage.jsx`, buat `DevKartuPage.jsx`

| No  | Item                                    | Masalah                                          | Solusi                                                                                                                                                                                                             |
| --- | --------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 4   | Halaman `/dev-kartu`                    | Belum ada                                        | Buat `src/pages/dev/DevKartuPage.jsx` — canvas kartu siswa yang bisa diedit parameter (nama, kelas, foto, warna). Jadikan source of truth `cardGenerator.js`. Tambah route `/dev-kartu` di `App.jsx` (tanpa guard) |
| 11  | QR Code scanner tidak minta izin kamera | Scanner gagal karena permission                  | Di komponen QR scanner: pastikan `navigator.mediaDevices.getUserMedia({ video: true })` dipanggil dengan proper Promise handling + tampilkan UI minta izin                                                         |
| 6   | Avatar sidebar collapse jika mini       | Klik avatar di sidebar mini → dropdown terpotong | Di `AdminSidebar.jsx`: jika `collapsed === true` saat avatar diklik, set `collapsed = false` dulu sebelum buka dropdown. Tambah kondisi di handler `toggleAvatarMenu`                                              |
| 15  | Foto dari assets path                   | Foto sekolah/artikel diambil dari path string    | Pastikan semua komponen yang render foto gunakan helper: `getFotoUrl(filename, folder)` → `/assets/{folder}/{filename}`. Folder: `artikel`, `logo`, `sekolah`, `template-kartu`, `kegiatan-yayasan`, `profil`      |

**Estimasi token: sedang-tinggi** — Ada pembuatan halaman baru `DevKartuPage` yang butuh canvas logic.

---

## Urutan Eksekusi yang Disarankan

```
Batch 1 → Batch 2 → Batch 3 → Batch 4 → Batch 5
```

Batch 1 dan 3 adalah fondasi — auth harus benar dulu sebelum test fitur lain.

---

## Credentials Seed (untuk Testing)

| Role       | Username     | Password         |
| ---------- | ------------ | ---------------- |
| Superadmin | `superadmin` | `lpih2026`       |
| Admin TK   | `admin.tk`   | `tkislam2026`    |
| Admin SD   | `admin.sd`   | `sdintegral2026` |
| Admin SMP  | `admin.smp`  | `smpit2026`      |
| Admin SMA  | `admin.sma`  | `smait2026`      |

> Portal Siswa: NISN + kode siswa dari `seedData.js` → cek array `SISWA`

---

## Catatan Penting

- Setiap awal sesi baru, sebutkan **"Kita di Batch X"** agar Claude fokus hanya pada file batch tersebut
- Jangan upload semua file sekaligus — upload **hanya file yang relevan untuk batch itu**
- Setelah selesai 1 batch, download hasilnya, replace file di proyek, test, baru lanjut batch berikutnya
