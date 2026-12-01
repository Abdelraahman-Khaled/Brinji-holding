# Brinji Holding: Next.js standalone image (multi-stage)

ARG NODE_VERSION=22-alpine

# ---------------------------------------------------------------- base ------
FROM node:${NODE_VERSION} AS base
RUN apk add --no-cache libc6-compat
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# ---------------------------------------------------------------- deps ------
# Full install (dev deps are needed to build). `postinstall` runs `prisma generate`.
FROM base AS deps
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund

# ------------------------------------------------------------- builder ------
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# The database is NOT needed at build time: every page reads it at request time.
RUN npx prisma generate \
 && npm run build \
 && npm run build:seed

# ---------------------------------------------------------- prisma-cli ------
# Prisma CLI (+ schema engine) for `prisma migrate deploy` at container start.
FROM base AS prisma-cli
WORKDIR /opt/prisma-cli
COPY package.json /tmp/package.json
RUN PRISMA_VERSION=$(node -p "require('/tmp/package.json').devDependencies.prisma") \
 && DOTENV_VERSION=$(node -p "require('/tmp/package.json').devDependencies.dotenv") \
 && npm init -y >/dev/null \
 && npm install --omit=dev --no-audit --no-fund "prisma@${PRISMA_VERSION}" "dotenv@${DOTENV_VERSION}"

# -------------------------------------------------------------- runner ------
FROM base AS runner
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    UPLOAD_DIR=/app/uploads

RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs

# Next standalone server (only the traced node_modules)
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

# Migrations + bundled seed; the Prisma CLI is merged into node_modules
COPY --from=prisma-cli /opt/prisma-cli/node_modules ./node_modules
COPY --from=builder /app/prisma/schema.prisma /app/prisma.config.ts ./
COPY --from=builder /app/prisma/migrations ./prisma/migrations
COPY --from=builder /app/dist/seed.mjs ./prisma/seed.mjs
RUN mv schema.prisma prisma/schema.prisma

COPY --chmod=755 docker/entrypoint.sh /usr/local/bin/entrypoint.sh

# Uploads volume mount point (images + private CVs), owned by the app user
RUN mkdir -p /app/uploads/private && chown -R nextjs:nodejs /app/uploads

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health >/dev/null || exit 1

ENTRYPOINT ["entrypoint.sh"]
CMD ["node", "server.js"]
