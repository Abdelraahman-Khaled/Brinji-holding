#!/bin/sh
# Daily backup of the database and the uploads volume (images + CVs).
#
#   Usage (from the project folder):  sh deploy/backup.sh
#   Cron (3:30 every night):           30 3 * * * cd /opt/brinji && sh deploy/backup.sh >> /var/log/brinji-backup.log 2>&1
#
# Keeps the last $KEEP_DAYS days in $BACKUP_DIR. Copy that folder off the server regularly
# (e.g. Hostinger snapshots, rsync to another machine, or object storage).
set -eu

BACKUP_DIR="${BACKUP_DIR:-/opt/brinji-backups}"
KEEP_DAYS="${KEEP_DAYS:-14}"
STAMP="$(date +%Y%m%d-%H%M%S)"
PROJECT="${COMPOSE_PROJECT_NAME:-$(basename "$(pwd)" | tr "[:upper:]" "[:lower:]" | tr -cd "a-z0-9_-")}"

mkdir -p "$BACKUP_DIR"

echo "[$STAMP] Dumping database…"
# Uses the credentials already set inside the db container (no need to parse .env)
docker compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --format=custom --no-owner' \
  > "$BACKUP_DIR/db-$STAMP.dump"

echo "[$STAMP] Archiving uploads volume…"
docker run --rm \
  -v "${PROJECT}_uploads:/data:ro" \
  -v "$BACKUP_DIR:/backup" \
  alpine:3 tar -czf "/backup/uploads-$STAMP.tar.gz" -C /data .

echo "[$STAMP] Removing backups older than $KEEP_DAYS days…"
find "$BACKUP_DIR" -type f \( -name 'db-*.dump' -o -name 'uploads-*.tar.gz' \) -mtime +"$KEEP_DAYS" -delete

echo "[$STAMP] Done: $(ls -1 "$BACKUP_DIR" | wc -l) files in $BACKUP_DIR"
