# Portal Akademik

Portal akademik mahasiswa full-stack berbasis **Next.js 16**, **React 19**, **Prisma 7**, dan **SQLite**.

## Persiapan & Menjalankan Secara Lokal

1. **Install dependensi**:
   ```bash
   npm install
   ```

2. **Siapkan file environment (`.env`)**:
   Salin `.env.example` menjadi `.env`, lalu sesuaikan nilainya:
   ```bash
   cp .env.example .env
   ```
   Pastikan `DATABASE_URL`, `SESSION_SECRET` (minimal 16 karakter), dan `ADMIN_PASSWORD` (minimal 8 karakter) sudah terisi.

3. **Sinkronkan database & bootstrap**:
   ```bash
   npx prisma generate
   npm run db:push
   npm run db:seed
   ```
   Seed hanya membuat **RBAC (role & permission)** dan **satu akun admin** dari
   `ADMIN_EMAIL`/`ADMIN_PASSWORD`. **Tidak ada data contoh/dummy** yang dimasukkan.
   Data akademik real (kelas, mahasiswa, mata kuliah, jadwal, tugas, materi, kas,
   pengumuman, agenda) diisi lewat aplikasi setelah login sebagai admin.

4. **Jalankan server pengembangan**:
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000). Login memakai akun admin
   dari `.env`, lalu lengkapi data real melalui menu **Kelola** dan **Pengaturan**.

## Skrip Tersedia

- `npm run dev` — Menjalankan server pengembangan Next.js
- `npm run build` — Menjalankan `prisma generate && next build`
- `npm run start` — Menjalankan hasil build produksi
- `npm run lint` — Menjalankan ESLint
- `npm run db:push` — Menyinkronkan `prisma/schema.prisma` ke database
- `npm run db:seed` — Bootstrap RBAC & akun admin (idempoten, tanpa data contoh)
- `npm run db:studio` — Membuka Prisma Studio

## Catatan Prisma 7

- Client Prisma di-generate ke `app/generated/prisma` (bukan `node_modules/@prisma/client`).
- Koneksi SQLite menggunakan driver adapter `@prisma/adapter-libsql` pada `app/lib/server/db.ts`.
- Setiap mengubah `prisma/schema.prisma`, jalankan `npx prisma generate` dan `npm run db:push`.
