#!/bin/sh
set -e

DB_FILE="${DB_FILE:-/data/mankulam.db}"
FRESH_DB=0
if [ ! -f "$DB_FILE" ]; then
  FRESH_DB=1
fi

echo "[entrypoint] Applying the database schema…"
npx prisma db push --skip-generate

if [ "$FRESH_DB" = "1" ]; then
  echo "[entrypoint] First run — seeding experiences and guides."
  npx prisma db seed
  echo "[entrypoint] Database ready."
else
  echo "[entrypoint] Existing database found at $DB_FILE — keeping CRM data, skipping seed."
fi

exec "$@"
