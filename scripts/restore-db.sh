#!/bin/bash
set -euo pipefail

FORCE=false
if [ "${1:-}" = "-y" ] || [ "${1:-}" = "--yes" ]; then
  FORCE=true
  shift
fi

if [ -z "${1:-}" ]; then
  echo "Usage: $0 [-y|--yes] <backup.db>" >&2
  exit 1
fi

BACKUP_FILE="$1"
if [ ! -f "$BACKUP_FILE" ]; then
  echo "File backup tidak ditemukan: $BACKUP_FILE" >&2
  exit 1
fi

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

SRC="${DATABASE_URL#file:}"
if [[ "$SRC" != /* ]]; then
  SRC="$DIR/${SRC#./}"
fi

if [ "$FORCE" != "true" ]; then
  read -r -p "Restore '$BACKUP_FILE' ke '$SRC'? Data saat ini akan ditimpa [y/N]: " ans
  case "$ans" in
    [yY]|[yY][eE][sS]) ;;
    *) echo "Restore dibatalkan."; exit 0 ;;
  esac
fi

mkdir -p "$(dirname "$SRC")"

# Backup database saat ini sebelum ditimpa
if [ -f "$SRC" ]; then
  PRE_DIR="$DIR/backups"
  mkdir -p "$PRE_DIR"
  PRE_DEST="$PRE_DIR/pre-restore-$(date +%Y%m%d-%H%M%S).db"
  if command -v sqlite3 >/dev/null 2>&1; then
    sqlite3 "$SRC" ".backup '$PRE_DEST'"
  else
    cp "$SRC" "$PRE_DEST"
  fi
  echo "Snapshot sebelum restore disimpan: $PRE_DEST"
fi

if command -v sqlite3 >/dev/null 2>&1; then
  sqlite3 "$BACKUP_FILE" ".backup '$SRC'"
else
  cp "$BACKUP_FILE" "$SRC"
fi

echo "Database berhasil di-restore ke $SRC"
