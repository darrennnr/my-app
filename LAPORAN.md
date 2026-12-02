# Laporan Pengembangan Portal Akademik

## Ringkasan

Portal Akademik mahasiswa **full-stack** menggunakan Next.js App Router, Prisma 7, SQLite (`@prisma/adapter-libsql`), autentikasi JWT (`jose`) dalam cookie `httpOnly`, dan Role-Based Access Control (RBAC).

## Fitur Utama

- **Autentikasi & Keamanan**:
  - Login dengan Email atau NRP (`/api/auth/login`) dengan proteksi rate limit dan perbandingan password `bcryptjs` yang aman terhadap timing enumeration.
  - Cookie `portal_session` `httpOnly`, `sameSite: "lax"`, dan `secure` terkonfigurasi via `COOKIE_SECURE`.
  - Validasi ulang sesi terhadap database (`isActive`, `tokenVersion`, role/permission terbaru).
  - Fitur ganti password mandiri (`/api/auth/change-password`) di halaman Pengaturan beserta penanda `mustChangePassword`.
  - Proteksi rute di `proxy.ts` (Next.js 16) dan pengecekan izin (`requirePermission`) di seluruh API route.
  - Verifikasi Origin pada endpoint mutasi.
- **Dashboard & Akademik**:
  - Ringkasan dinamis (jadwal hari ini sesuai hari WIB, tugas mendatang, progres tugas, materi terbaru, ringkasan kas, pengumuman, agenda, dan catatan pribadi tersimpan ke database).
  - **Jadwal**: tampilan grid mingguan, detail mata kuliah, drag-and-drop dengan deteksi bentrok (khusus pemilik izin `schedule.manage`).
  - **Tugas**: filter status per pengguna, detail tugas dengan pengumpulan tugas (`/api/tasks/[id]`), pratinjau & unduh lampiran PDF (`/api/tasks/[id]/attachment`).
  - **Materi**: folder & berkas per mata kuliah tersimpan di database, unggah dan unduh berkas (`/api/materials`).
  - **Kas**: rekap iuran mingguan dan pengeluaran kelas berbasis database (`/api/kas`), pengelolaan khusus Bendahara/Admin.
  - **Pengumuman & Notifikasi**: status baca pengumuman per pengguna (`AnnouncementRead`), pin/buat/hapus pengumuman, serta notifikasi per pengguna dengan preferensi kategori tersinkronisasi (`/api/preferences`).
  - **Profil & Kartu Mahasiswa**: edit profil + foto tersimpan di database, daftar mahasiswa sekelas (roster), dan halaman `/profil/kartu` siap cetak.
  - **Kelola Data (`/kelola`)**: CRUD jadwal, tugas, folder materi, akun pengguna, dan agenda dengan modal terstruktur sesuai hak akses.

## Struktur Project

```text
proxy.ts                    # Proteksi rute & redirect autentikasi (Next.js 16)
prisma/schema.prisma        # Skema Prisma 7 (SQLite)
prisma/seed.ts              # Bootstrap RBAC & admin (tanpa data contoh)
app/lib/server/             # db (PrismaLibSql), auth, api helpers
app/lib/dates.ts            # Helper zona waktu WIB (Asia/Jakarta)
app/lib/api-client.ts       # Klien HTTP terketik untuk frontend
app/api/                    # Route Handlers (auth, profile, preferences, tasks, schedule, materials, kas, announcements, notifications, agenda, users, courses)
scripts/backup-db.sh        # Backup SQLite aman (sqlite3 .backup)
scripts/restore-db.sh       # Restore SQLite dengan snapshot pra-restore
```
