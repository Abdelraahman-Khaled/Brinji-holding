#!/bin/sh
# Build and (re)start Brinji on the VPS:   sh deploy/deploy.sh
#
# Public pages are prerendered with their content, so the image is built against the live database:
#   1. start the db   2. build (runs migrations, the seed if SEED_ON_START=true, then `next build`)
#   3. swap the app container. The site keeps serving the old container until the new image is ready.
#
# The build reaches the db through its published port (127.0.0.1:DB_PORT, host network). The
# connection string is passed as a BuildKit secret, so the password is never stored in the image.
# Override it with BUILD_DATABASE_URL (in .env or the shell), e.g. on Docker Desktop:
#   BUILD_DATABASE_URL=postgresql://brinji:PASSWORD@host.docker.internal:5433/brinji?schema=public
set -e
cd "$(dirname "$0")/.."
[ -f .env ] || { echo "✗ .env not found (copy .env.example)"; exit 1; }

# Read one KEY=value from .env without sourcing it (values may contain $ # ^ …)
env_value() {
  sed -n "s/^$1=//p" .env | tail -n 1 | tr -d '\r' | sed -e 's/^"\(.*\)"$/\1/' -e "s/^'\(.*\)'$/\1/"
}

PG_USER=$(env_value POSTGRES_USER); PG_USER=${PG_USER:-brinji}
PG_PASS=$(env_value POSTGRES_PASSWORD)
PG_DB=$(env_value POSTGRES_DB); PG_DB=${PG_DB:-brinji}
DB_PORT=$(env_value DB_PORT); DB_PORT=${DB_PORT:-5432}
[ -n "$PG_PASS" ] || { echo "✗ Set POSTGRES_PASSWORD in .env"; exit 1; }

BUILD_DATABASE_URL=${BUILD_DATABASE_URL:-$(env_value BUILD_DATABASE_URL)}
BUILD_DATABASE_URL=${BUILD_DATABASE_URL:-postgresql://$PG_USER:$PG_PASS@127.0.0.1:$DB_PORT/$PG_DB?schema=public}
export BUILD_DATABASE_URL

SITE_URL=${SITE_URL:-$(env_value SITE_URL)}
SEED_ON_START=${SEED_ON_START:-$(env_value SEED_ON_START)}

echo "› Starting the database…"
docker compose up -d --wait db

echo "› Building the app image (migrations + static pages)…"
docker build \
  --network host \
  --secret id=database_url,env=BUILD_DATABASE_URL \
  --build-arg SITE_URL="$SITE_URL" \
  --build-arg SEED_ON_START="${SEED_ON_START:-false}" \
  -t brinji-web:latest .

echo "› Starting the new app container…"
docker compose up -d --no-build app

echo "✓ Deployed. Logs: docker compose logs -f app"
