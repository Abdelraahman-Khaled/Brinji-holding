#!/bin/sh
# Container start: apply pending migrations, optionally seed, then start Next.js.
set -e

echo "› Applying database migrations…"
node node_modules/prisma/build/index.js migrate deploy

if [ "${SEED_ON_START}" = "true" ]; then
  echo "› Seeding (SEED_ON_START=true)…"
  node prisma/seed.mjs
fi

echo "› Starting Next.js on ${HOSTNAME}:${PORT}"
exec "$@"
