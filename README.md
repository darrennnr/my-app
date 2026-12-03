# Portal Akademik

Portal akademik kelas berbasis web untuk mengelola jadwal, tugas, materi, kas,
pengumuman, notifikasi, profil pengguna, dan administrasi kelas.

Proyek ini dibangun dengan **Next.js 16.4.6**, **React 19.3.0**, **Prisma 7.10.1**
dan **SQLite** melalui adapter LibSQL. Tampilan mendukung tema terang/gelap serta
pilihan aksesibilitas seperti kontras tinggi, ukuran teks, dan pengurangan animasi.

## Fitur Utama

- **Dashboard kelas**: ringkasan tugas selesai, pengumuman belum dibaca, saldo kas,
  kuliah hari ini, jadwal, materi terbaru, agenda, dan catatan dashboard pribadi.
- **Jadwal**: melihat jadwal mingguan, mode luring/daring, ruang, dosen, agenda, dan
  indikator tugas yang terhubung dengan jadwal.
- **Tugas**: daftar tugas, status pengumpulan, catatan, lampiran, tenggat, dan tipe
  individu/kelompok.
- **Materi**: folder materi per mata kuliah beserta file dan detail materi.
- **Kas**: iuran mingguan, pembayaran mahasiswa, pengeluaran, saldo, dan pengaturan
  kas kelas.
- **Pengumuman**: kategori, prioritas, pengaturan waktu/tempat, penyematan, status
  dibaca, dan notifikasi.
- **Notifikasi**: notifikasi tugas, jadwal, kas, pengumuman, materi, dan sistem.
- **Profil**: identitas mahasiswa dan pengeditan data profil.
- **Pengaturan**: tema, ukuran teks, aksesibilitas, preferensi notifikasi,
  identitas kelas, penggantian password, dan logout.
- **Kelola**: pengelolaan pengguna/role, jadwal, tugas, folder materi, agenda, serta
  aksi yang dibatasi berdasarkan permission.

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19 |
| Bahasa | TypeScript |
| Database | SQLite melalui `@libsql/client` |
| ORM | Prisma 7 + `@prisma/adapter-libsql` |
| Autentikasi | Cookie JWT bertanda tangan HS256 melalui `jose` |
| Password | Bcrypt melalui `bcryptjs` |
| Validasi API | Zod |
| Styling | CSS global + preferensi tema/aksesibilitas |
| UI tambahan | `qrcode.react` |

## Struktur Direktori

```text
app/
  api/                Route handler REST internal
  components/         Layout, navigasi, provider, dan komponen UI
  lib/                Helper API, data, tanggal, preferensi, dan modul server
  generated/prisma/   Prisma Client yang digenerate
  dashboard/          Halaman dashboard
  jadwal/             Halaman jadwal
  tugas/              Daftar dan detail tugas
  materi/             Daftar dan detail materi
  kas/                Rekap kas kelas
  pengumuman/         Daftar pengumuman
  notifikasi/         Notifikasi pengguna
  profil/             Profil dan edit profil
  pengaturan/         Preferensi dan pengaturan akun
  kelola/             Panel manajemen berbasis permission
  login/              Halaman login
prisma/
  schema.prisma       Skema database
  seed.ts             Bootstrap role, permission, dan akun admin
  dev.db              Database SQLite pengembangan
public/               Aset statis
proxy.ts              Proteksi halaman menggunakan sesi
```

## Autentikasi dan RBAC

Login menerima **email atau NRP**. Sesi disimpan dalam cookie HTTP-only,
berumur 7 hari, dan divalidasi ulang terhadap status aktif serta versi token
pengguna di database.

Password disimpan sebagai hash bcrypt dan login dibatasi maksimal 10 percobaan
per kombinasi IP/identitas selama 15 menit. Mutasi API juga memeriksa
origin permintaan sebagai perlindungan CSRF.

Role dan permission bawaan:

- `ADMIN`
- `KETUA_KELAS`
- `SEKRETARIS`
- `BENDAHARA`
- `PJ_MK`
- `KOORD_PIKET`
- `MAHASISWA`

Contoh permission meliputi `user.manage`, `course.manage`, `schedule.manage`,
`task.manage`, `material.manage`, `announcement.manage`, `kas.manage`,
`kas.view`, `attendance.manage`, `picket.manage`, `agenda.manage`, dan
`data.export`. Role `ADMIN` memiliki seluruh permission.

Halaman aplikasi dilindungi oleh [proxy.ts](proxy.ts). Endpoint API memvalidasi
sesi dan permission sesuai operasi.

## Persiapan Lokal

Persyaratan:

- Node.js 20 atau lebih baru
- npm
- OpenSSL bila ingin menghasilkan `SESSION_SECRET` sendiri

1. Install dependensi:

   ```bash
   npm install
   ```

2. Buat file environment:

   ```bash
   Copy-Item .env.example .env
   ```

   Isi nilai berikut:

   | Variabel | Keterangan |
   | --- | --- |
   | `DATABASE_URL` | URL SQLite, contoh: `file:./prisma/dev.db` |
   | `SESSION_SECRET` | Secret acak minimal 32 karakter |
   | `ADMIN_EMAIL` | Email akun admin hasil seed |
   | `ADMIN_NAME` | Nama akun admin hasil seed |
   | `ADMIN_PASSWORD` | Password admin minimal 8 karakter |
   | `COOKIE_SECURE` | `true` untuk HTTPS produksi, `false` untuk lokal |

   Contoh membuat secret:

   ```bash
   openssl rand -base64 48
   ```

3. Sinkronkan skema dan buat data bootstrap:

   ```bash
   npx prisma generate
   npm run db:push
   npm run db:seed
   ```

   Seed bersifat idempoten. Seed membuat role, permission, dan satu akun admin.
   Seed tidak memasukkan data akademik contoh. Jadwal, mata kuliah, mahasiswa,
   tugas, materi, kas, pengumuman, dan agenda diisi melalui aplikasi.

4. Jalankan mode pengembangan:

   ```bash
   npm run dev
   ```

   Buka `http://localhost:3000`. Jika belum login, pengguna diarahkan ke
   `/login`. Setelah login, pengguna diarahkan ke `/dashboard`.

## Skrip npm

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan Next.js |
| `npm run build` | Menjalankan `prisma generate` lalu Next.js production build |
| `npm run start` | Menjalankan hasil build produksi |
| `npm run lint` | Menjalankan ESLint |
| `npm run db:push` | Sinkronisasi `prisma/schema.prisma` ke database |
| `npm run db:seed` | Bootstrap RBAC dan akun admin |
| `npm run db:studio` | Membuka Prisma Studio |
| `npm run postinstall` | Men-generate Prisma Client setelah instalasi |

## Rute Halaman

| Rute | Deskripsi |
| --- | --- |
| `/` | Landing page atau redirect ke dashboard bila sudah login |
| `/login` | Login menggunakan email atau NRP |
| `/dashboard` | Ringkasan akademik dan catatan pribadi |
| `/jadwal` | Jadwal kelas dan agenda |
| `/tugas` | Daftar tugas |
| `/tugas/[id]` | Detail tugas |
| `/materi` | Daftar folder dan file materi |
| `/materi/[id]` | Detail folder materi |
| `/kas` | Informasi iuran dan kas kelas |
| `/pengumuman` | Pengumuman kelas |
| `/notifikasi` | Pusat notifikasi |
| `/profil` | Profil pengguna |
| `/profil/edit` | Edit profil pengguna |
| `/pengaturan` | Tema, preferensi, identitas kelas, dan keamanan akun |
| `/kelola` | Panel manajemen berdasarkan permission |

## API Internal

API berada di bawah `/api` dan menggunakan format respons JSON:

```json
{ "ok": true, "data": {} }
```

Atau:

```json
{ "ok": false, "error": "Pesan kesalahan", "details": {} }
```

Kelompok API utama:

- `/api/auth/*`: login, logout, sesi aktif, dan penggantian password
- `/api/users`: akun, role, status aktif, dan penghapusan pengguna
- `/api/courses`: katalog mata kuliah
- `/api/schedule`: jadwal mingguan
- `/api/tasks`: tugas dan status pengumpulan
- `/api/materials`: folder dan file materi beserta endpoint unduhan
- `/api/announcements`: pengumuman dan status baca
- `/api/notifications`: notifikasi pengguna
- `/api/kas`: iuran, pengeluaran, saldo, dan pengaturan kas
- `/api/agenda`: agenda kelas
- `/api/profile` dan `/api/preferences`: profil dan preferensi pengguna
- `/api/class-info`: identitas kelas
- `/api/system-info`: versi aplikasi dan status koneksi database

## Build Produksi

```bash
npm run build
npm run start
```

Pastikan environment produksi menyertakan:

- `DATABASE_URL` yang menunjuk ke database persisten
- `SESSION_SECRET` yang kuat dan stabil
- `COOKIE_SECURE=true` saat aplikasi berjalan melalui HTTPS
- `ADMIN_PASSWORD` yang aman untuk proses seed awal

Untuk SQLite produksi, gunakan path database yang dapat ditulis dan dipertahankan
oleh proses server, misalnya:

```env
DATABASE_URL="file:/var/www/portal-academik/prisma/prod.db"
COOKIE_SECURE="true"
NODE_ENV="production"
```

## Pengembangan Database

Prisma Client digenerate ke `app/generated/prisma`, bukan ke
`node_modules/@prisma/client`.

Setiap mengubah `prisma/schema.prisma`, jalankan:

```bash
npx prisma generate
npm run db:push
```

Untuk melihat database secara visual:

```bash
npm run db:studio
```
