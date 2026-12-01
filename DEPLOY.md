# Panduan Deployment Portal Akademik di Linux VPS

Target: Ubuntu 22.04 / 24.04 LTS (atau Debian 12).

## 1. Persiapan Server

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git nginx certbot python3-certbot-nginx build-essential sqlite3
```

Install Node.js 22 LTS (Prisma 7 mensyaratkan Node `^20.19 || ^22.12 || >=24`):

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node -v   # v22.x
npm -v
```

Install PM2:

```bash
sudo npm install -g pm2
```

## 2. Siapkan Direktori & Source

```bash
sudo mkdir -p /var/www/portal-akademik/data
sudo chown -R $USER:$USER /var/www/portal-akademik
cd /var/www/portal-akademik
# clone repo atau extract source di sini
```

## 3. Konfigurasi Environment

```bash
cp .env.example .env
nano .env
```

Isi minimal (gunakan path absolut untuk SQLite di produksi):

```env
DATABASE_URL="file:/var/www/portal-akademik/data/prod.db"
SESSION_SECRET="isi-string-acak-panjang-minimal-32-karakter-disini"
ADMIN_PASSWORD="PasswordAdminYangKuatDanUnik!"
COOKIE_SECURE="false"
NODE_ENV="production"
```

Generate secret:

```bash
openssl rand -base64 48
```

> Setelah HTTPS (Certbot) aktif pada langkah 8, ubah `COOKIE_SECURE="true"` di `.env` lalu `pm2 restart portal-akademik`.

## 4. Install Dependensi, Database & Build

Jalankan `npm ci` penuh agar dependensi build (`prisma`, `tsx`, `typescript`, dll.) tersedia saat `prisma generate`, `db:seed`, dan `next build`:

```bash
npm ci
npx prisma generate
npx prisma db push
npm run db:seed
npm run build
```

## 5. Jalankan dengan PM2

```bash
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup   # ikuti perintah yang muncul
```

Cek status & log:

```bash
pm2 status
pm2 logs portal-akademik
```

Aplikasi listen di `http://127.0.0.1:3000`.

## 6. Nginx Reverse Proxy

```bash
sudo nano /etc/nginx/sites-available/portal-akademik
```

Isi (ganti `domain-anda.com`):

```nginx
server {
    listen 80;
    server_name domain-anda.com www.domain-anda.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Aktifkan:

```bash
sudo ln -s /etc/nginx/sites-available/portal-akademik /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 7. HTTPS (Let's Encrypt)

```bash
sudo certbot --nginx -d domain-anda.com -d www.domain-anda.com
```

Lalu aktifkan cookie secure di `.env`:

```env
COOKIE_SECURE="true"
```

dan restart PM2:

```bash
pm2 restart portal-akademik
```

## 8. Backup & Restore Database

Backup (menggunakan `sqlite3 .backup` dan membaca `.env` otomatis):

```bash
./scripts/backup-db.sh
# hasil di ./backups/portal-YYYYMMDD-HHMMSS.db
```

Restore (otomatis membuat snapshot pra-restore terlebih dahulu):

```bash
./scripts/restore-db.sh ./backups/portal-YYYYMMDD-HHMMSS.db
pm2 restart portal-akademik
```

## 9. Update Aplikasi

```bash
cd /var/www/portal-akademik
git pull
npm ci
npx prisma generate
npx prisma db push
npm run build
pm2 restart portal-akademik
```

## Akun Default (setelah seed)

| Role          | Email / NRP                      | Password awal         |
|---------------|----------------------------------|-----------------------|
| Admin         | `admin@portal.local`             | (dari `ADMIN_PASSWORD`) |
| Ketua Kelas   | `darren@student.local` / `3124500012` | `3124500012`     |
| Sekretaris    | `citra@student.local` / `2411600004`  | `2411600004`     |
| Bendahara     | `salsa@student.local` / `2411600020`  | `2411600020`     |

**Wajib ganti password setelah login pertama melalui halaman Pengaturan.**

## Troubleshooting

- `Error: SESSION_SECRET must be set` → cek `.env`
- `ADMIN_PASSWORD wajib diatur` → isi `ADMIN_PASSWORD` minimal 8 karakter di `.env`
- Database locked → pastikan hanya satu proses yang akses SQLite
- 502 Bad Gateway → `pm2 status` dan cek port 3000
- Build gagal memory → tambah swap: `sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile`
