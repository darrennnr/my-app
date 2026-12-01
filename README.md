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

3. **Sinkronkan database & isi data awal (seed)**:
   ```bash
   npx prisma generate
   npm run db:push
   npm run db:seed
   ```

4. **Jalankan server pengembangan**:
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000).

## Skrip Tersedia

- `npm run dev` — Menjalankan server pengembangan Next.js
- `npm run build` — Menjalankan `prisma generate && next build`
- `npm run start` — Menjalankan hasil build produksi
- `npm run lint` — Menjalankan ESLint
- `npm run db:push` — Menyinkronkan `prisma/schema.prisma` ke database
- `npm run db:seed` — Menjalankan seed database secara idempoten
- `npm run db:studio` — Membuka Prisma Studio

## Catatan Prisma 7

- Client Prisma di-generate ke `app/generated/prisma` (bukan `node_modules/@prisma/client`).
- Koneksi SQLite menggunakan driver adapter `@prisma/adapter-libsql` pada `app/lib/server/db.ts`.
- Setiap mengubah `prisma/schema.prisma`, jalankan `npx prisma generate` dan `npm run db:push`.
