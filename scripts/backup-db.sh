#!/bin/bash
set -euo pipefail

DIR="$(cd "$(dirname "$0")/.." && pwd)"

# Load .env jika ada agar DATABASE_URL terbaca
if [ -f "$DIR/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  . "$DIR/.env"
  set +a
fi

if [ -z "${DATABASE_URL:-}" ]; then
  echo "DATABASE_URL tidak ditemukan di environment atau .env" >&2
  exit 1
fi

BACKUP_DIR="$DIR/backups"
mkdir -p "$BACKUP_DIR"
TS=$(date +%Y%m%d-%H%M%S)

SRC="${DATABASE_URL#file:}"
if [[ "$SRC" != /* ]]; then
  SRC="$DIR/${SRC#./}"
fi

if [ ! -f "$SRC" ]; then
  echo "Database tidak ditemukan: $SRC" >&2
  exit 1
fi

DEST="$BACKUP_DIR/portal-$TS.db"

if command -v sqlite3 >/dev/null 2>&1; then
  sqlite3 "$SRC" ".backup '$DEST'"
else
  echo "Peringatan: sqlite3 CLI tidak tersedia, menggunakan cp (pastikan tidak ada transaksi aktif)" >&2
  cp "$SRC" "$DEST"
fi

echo "Backup tersimpan: $DEST"
# Simpan maksimal 14 backup terbaru
ls -1t "$BACKUP_DIR"/portal-*.db 2>/dev/null | tail -n +15 | xargs -r rm --
