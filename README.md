# Brinji Holding: website & dashboard

Bilingual (English / Arabic, full RTL) corporate website for BRINJI Holding, with a blog
(News & Media), a careers module with CV applications, and an admin dashboard that edits
every text and image on the site.

| | |
|---|---|
| Framework | Next.js 16 (App Router, Cache Components, standalone output) · TypeScript |
| UI | Tailwind CSS v4 · shadcn/ui (Radix) · Framer Motion · Lucide icons |
| i18n | next-intl, `/en/…` and `/ar/…`, hreflang on every page |
| Data | PostgreSQL 16 · Prisma 7 (driver adapter `@prisma/adapter-pg`) |
| Auth | Auth.js v5 (credentials, JWT sessions), `/admin` guarded in `src/proxy.ts` |
| Forms | React Hook Form + Zod (the same schemas run in the browser and in Server Actions) |
| Editor | Tiptap 3 |
| Images | sharp: static assets pre-compressed to WebP, uploads compressed to WebP/AVIF on the server |
| Fonts | Redaction (English) and Noto Naskh Arabic, both self-hosted from `/fonts` (SIL OFL) |

---

## Contents

1. [Quick start (local)](#1-quick-start-local)
2. [Project structure](#2-project-structure)
3. [Environment variables](#3-environment-variables)
4. [Scripts](#4-scripts)
5. [Content & the dashboard](#5-content--the-dashboard)
6. [Images, uploads and CVs](#6-images-uploads-and-cvs)
7. [SEO](#7-seo)
8. [Running with Docker](#8-running-with-docker)
9. [Deploying to a Hostinger VPS](#9-deploying-to-a-hostinger-vps)
10. [Backups, updates and maintenance](#10-backups-updates-and-maintenance)
11. [Troubleshooting](#11-troubleshooting)

---

## 1. Quick start (local)

Requirements: **Node.js 22+**, **Docker** (for PostgreSQL).

```bash
cp .env.example .env              # then fill in POSTGRES_PASSWORD, DATABASE_URL, AUTH_SECRET, ADMIN_PASSWORD
npm install                       # also runs `prisma generate`
docker compose up -d db           # PostgreSQL on 127.0.0.1:${DB_PORT}
npm run db:migrate                # create the tables
npm run db:seed                   # admin account + sample bilingual content
npm run dev                       # http://localhost:3000  →  redirects to /en or /ar
```

Sign in at **http://localhost:3000/admin** with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`.

> If port 5432 is already used on your machine, set `DB_PORT=5433` and use `localhost:5433` in `DATABASE_URL`.

Generate `AUTH_SECRET` with `openssl rand -base64 33` (or `npx auth secret`).

## 2. Project structure

```
images/                    Design slices from the mockups (source only, not shipped)
fonts/                     Redaction + Noto Naskh Arabic (woff2, OFL licences)
public/images/             Optimized WebP output of `npm run images`
prisma/
  schema.prisma            Data model
  migrations/              SQL migrations (committed)
  seed.ts                  Admin account + sample content (idempotent)
scripts/
  image-map.ts             Explicit list of slices used by the site
  optimize-images.ts       Converts them to WebP + writes src/content/images.generated.ts
src/
  app/
    [locale]/              Public site (root layout per locale: lang/dir/fonts)
    admin/                 Dashboard (separate root layout, English UI)
      login/               Sign-in page
      (panel)/             Authenticated sections
    api/
      auth/[...nextauth]   Auth.js
      admin/upload         Image upload → sharp → /uploads
      admin/media          Media library listing (image picker)
      admin/applications/[id]/cv   Authenticated CV download
      health               Liveness + DB check (Docker healthcheck)
    uploads/[...path]      Serves uploaded images (refuses /uploads/private)
    sitemap.ts robots.ts icon.svg
  components/site/         Public UI (heroes, nav, cards, forms, motion)
  components/admin/        Dashboard UI kit (fields, media picker, Tiptap, controls)
  components/ui/           shadcn/ui primitives
  content/
    pages.ts               Default page copy (EN + AR): fallbacks for the dashboard
    blocks.ts              Registry of editable text/image blocks
    data.ts                Sample content used by the seed
  i18n/                    next-intl routing + request config
  lib/
    data.ts                Public data access (cached, tagged reads)
    validations/           Shared Zod schemas
    uploads.ts cv-storage.ts sanitize.ts seo.ts …
  messages/{en,ar}.json    UI strings (buttons, labels, errors)
  server/actions/          Server Actions (all re-check the admin session)
  proxy.ts                 Locale routing + /admin guard
  auth.ts auth.config.ts   Auth.js
docker/entrypoint.sh       Container start: migrate → (seed) → server
deploy/                    Nginx site config, backup script
Dockerfile  docker-compose.yml  .env.example
```

## 3. Environment variables

All variables live in `.env` (template: `.env.example`).

| Variable | Required | Description |
|---|---|---|
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | yes | Database credentials (used by the `db` container) |
| `DB_PORT` | no | Host port of PostgreSQL, bound to `127.0.0.1` (default 5432) |
| `DATABASE_URL` | yes (local) | Connection string for `npm run dev`, migrations and the seed on the host. In Docker it is set automatically to the `db` service |
| `SITE_URL` | yes | Public origin without trailing slash, e.g. `https://brinji.com`: canonical URLs, hreflang, sitemap, Open Graph. Written into the static pages at build time (redeploy after changing it), or override it in the dashboard (SEO & Tracking → SiteUrl) |
| `APP_PORT` | no | Host port of the app container (default 3000); Nginx proxies to it |
| `AUTH_SECRET` | yes | Secret used to sign sessions |
| `AUTH_TRUST_HOST` | yes | `true` behind Nginx / in Docker |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | first run | First admin account created by the seed (password ≥ 10 chars) |
| `ADMIN_RESET_PASSWORD` | no | `true` for one seed run resets the admin password to `ADMIN_PASSWORD` |
| `SEED_ON_START` | no | `true` runs the (idempotent) seed when the container starts |
| `UPLOAD_DIR` | no | Upload folder (default `./uploads`; `/app/uploads` volume in Docker) |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | no | Cloudflare Turnstile keys: turn on the "not a robot" check of the contact and application forms (read at start, no rebuild) |
| `UPLOAD_FORMAT` | no | `webp` (default) or `avif` for uploaded images |

## 4. Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / start (locally, `node .next/standalone/server.js` is the real entry) |
| `npm run lint` · `npm run typecheck` | ESLint · TypeScript |
| `npm run images` | Re-generate `public/images/*.webp` from `images/` using `scripts/image-map.ts` |
| `npm run db:migrate` | Create/apply a migration in development (`prisma migrate dev`) |
| `npm run db:deploy` | Apply migrations (production) |
| `npm run db:seed` | Seed admin + sample content (safe to re-run) |
| `npm run db:studio` | Prisma Studio |
| `npm run build:seed` | Bundle the seed into `dist/seed.mjs` (used by the Docker image) |

## 5. Content & the dashboard

Everything visitors see can be edited at `/admin`, in both languages side by side:

| Section | Manages |
|---|---|
| **News & Media** | Articles: per-language main heading (H1), slug, description, content (Tiptap, H2–H6, images with their own alt text), author, draft/published, publish date, cover image, social image, meta title/description with a Google preview, optional FAQ, company & country (filters) |
| **Site content** | Every heading, paragraph and page image (hero backgrounds, gallery, …). Generated from `src/content/blocks.ts`; empty/default values fall back to `src/content/pages.ts` |
| **Media library** | Upload (drag & drop), alt text EN/AR, delete (blocked while an image is in use) |
| **Companies / Partners / Timeline / Offices / Departments** | Directory data with bilingual fields and ordering |
| **Jobs** | Open positions (draft / open / closed, closing date, company, department, type) |
| **Applications** | CVs received through the apply form: download, mark read, delete |
| **Messages** | Contact form submissions |
| **SEO & Tracking** | Default title/description/share image, site address, tracking codes |
| **Redirects** | 301, 302, 307, 308 and 410 (deleted), from any address to a page of the site or another site |
| **Accounts** | Dashboard accounts and their roles |
| **Settings** | Logo, tab icon (favicon), main phone, public email, social profiles |
| **Account** | Own name, email, password; a writer's photo and bio |

**Roles** (`src/lib/roles.ts`, checked on the server by `requireUser()` in every page, action and admin route):

| Role | Can |
|---|---|
| Admin | Everything. The only role that creates accounts, and manages redirects, settings and tracking codes |
| Editor | Site content and images, page SEO, companies, partners, timeline, offices, departments, jobs. No access to articles |
| Writer | Their own articles only, published directly. Has a public page at `/authors/<name>`; after a rename the former address redirects to the new one |
| Inbox | Applications (CVs) and messages only |

An article needs an author (an active writer) to be published; drafts do not. Articles published
before authors existed stay online without one, and need one the next time they are saved as published.

**Redirects** run in `src/proxy.ts` from a copy kept in memory, re-read every 30 seconds
(`src/lib/redirects.ts`). A change applies at once on the server that saved it. If the database
is unreachable, the site keeps working without them. An address can be a full link or a path; without
a language (`/news/old`) it covers both `/en/news/old` and `/ar/news/old`.

Changes are live immediately: public pages read through a cache tagged per model, and each
save expires the relevant tags (`updateTag`).

**Adding a new editable text block**: add the field to `src/content/pages.ts` (both
languages) and read it from `getPageCopy()` in the page. It appears automatically in
*Site content*. For a page image, add an entry to `IMAGE_BLOCKS` in `src/content/blocks.ts`
and read it with `getPageImages()`.

**UI strings** (buttons, form labels, errors) live in `src/messages/en.json` and `ar.json`.

## 6. Images, uploads and CVs

- **Design assets**: only the slices listed in `scripts/image-map.ts` are shipped. `npm run images`
  converts them to WebP (photos max 1920px, q78; logos with alpha, q90) and writes the typed
  manifest `src/content/images.generated.ts`. It also generates the 1200×630 default share
  image `brand/og-default.webp`.
- **Uploads** (dashboard): `POST /api/admin/upload` decodes the file with sharp (the browser's
  MIME type is not trusted), auto-rotates, strips metadata, resizes to max 2400px and encodes
  to **WebP** (or AVIF with `UPLOAD_FORMAT=avif`). The file is written to
  `UPLOAD_DIR/yyyy/mm/<uuid>.webp`; the database stores **only the path** and dimensions
  (`Media` table). Files are served by `/uploads/[...path]` with immutable caching and
  optimized again per screen size by `next/image`.
- **CVs** (careers): PDF/DOC/DOCX, max 5 MB, checked by extension, size **and file signature**.
  Stored in `UPLOAD_DIR/private/cv/…` with random names. The public `/uploads` route refuses
  anything under `private/`; CVs are only downloadable through
  `/api/admin/applications/[id]/cv`, which requires an Admin or Inbox account and always sends the file
  as an attachment. Deleting an application deletes its file.

## 7. SEO

- `generateMetadata` on every page: title, description, canonical, `alternates.languages`
  (hreflang `en`, `ar`, `x-default`), Open Graph and Twitter cards.
- Per-post and per-job meta title (60 characters) and description (160) from the dashboard; site-wide defaults in *SEO & Tracking*.
- `/sitemap.xml` (from the database, refreshed hourly and on every edit) lists every page, published post,
  open job and author with articles, in both languages with hreflang alternates, without redirected addresses.
- An article cannot be dated before today. With a later date it is *Scheduled*: it appears on the site by itself on
  that day (from midnight in Damascus, within a few minutes).
- `/robots.txt` is written in `src/app/robots.ts`; its sitemap line follows the site address.
- JSON-LD (`src/lib/schema.ts`): `Organization` and `WebSite` (all pages), page type and `BreadcrumbList`,
  `NewsArticle` with its author (posts), `ProfilePage` (authors), `JobPosting` (open jobs), offices (Contact).
- Articles get a table of contents from their H2 headings when there are at least two (`src/lib/article.ts`).
- The language switcher follows each page's hreflang link, so it lands on the translated slug.

## 8. Running with Docker

The image is a multi-stage build of the Next.js **standalone** output. Public pages are
**prerendered as static HTML with their content**, so the router prefetches them whole and clicks
open instantly. That means the build reads the database, so always deploy with the script:

```bash
sh deploy/deploy.sh               # db up → build (migrate, seed, next build) → swap the app container
docker compose logs -f app        # server logs
```

The build runs `prisma migrate deploy`, then the seed if `SEED_ON_START=true` (it only fills
empty tables), then `next build`. It reaches the db on `127.0.0.1:DB_PORT` (host network) and gets
the connection string as a BuildKit secret, so the password is not stored in the image. `SITE_URL`
is passed in too, because it is written into the static pages (canonical, hreflang, Open Graph).
Edits made in the dashboard regenerate the affected pages on the next request; no rebuild needed.

On start the container runs the migrations and the seed again (both no-ops by then), then
`node server.js`.

| Volume | Contents |
|---|---|
| `pgdata` | PostgreSQL data |
| `uploads` | Uploaded images and private CVs (`/app/uploads`) |

Both ports are bound to `127.0.0.1` only; put Nginx (or another reverse proxy) in front.
Health check: `GET /api/health` → `{"status":"ok"}`.

> `docker compose up -d --build` does not work any more: it would build before the db is running
> and without the database secret. On Docker Desktop (Windows / macOS) the host network is the
> Docker VM, so set `BUILD_DATABASE_URL=postgresql://USER:PASSWORD@host.docker.internal:DB_PORT/DB?schema=public`
> in `.env` before running the script.

## 9. Deploying to a Hostinger VPS

Tested target: Hostinger **KVM VPS** with **Ubuntu 24.04** (2 vCPU / 4 GB RAM or more recommended
for building the image on the server).

### 9.1 Point the domain

In your DNS (Hostinger hPanel → *Domains → DNS / Nameservers*), create **A** records for `@` and
`www` pointing to the VPS IP (and **AAAA** if you use IPv6).

### 9.2 Prepare the server

```bash
ssh root@YOUR_VPS_IP

# Updates + a non-root user
apt update && apt -y upgrade
adduser deploy && usermod -aG sudo deploy

# Firewall: SSH + HTTP/HTTPS only
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw --force enable

# Docker Engine + Compose plugin (official repository)
apt -y install ca-certificates curl gnupg
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo $VERSION_CODENAME) stable" > /etc/apt/sources.list.d/docker.list
apt update && apt -y install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
usermod -aG docker deploy

# Nginx + Certbot
apt -y install nginx certbot python3-certbot-nginx
```

> Hostinger also offers an "Ubuntu with Docker" VPS template. If you chose it, skip the Docker
> installation lines.

### 9.3 Get the code and configure

```bash
su - deploy
sudo mkdir -p /opt/brinji && sudo chown deploy:deploy /opt/brinji
git clone <your-repository-url> /opt/brinji     # or upload the project with rsync/scp
cd /opt/brinji
cp .env.example .env
nano .env
```

Set at least:

```ini
POSTGRES_PASSWORD=<long random string>
DATABASE_URL=postgresql://brinji:<same password>@localhost:5432/brinji?schema=public
SITE_URL=https://example.com
AUTH_SECRET=<openssl rand -base64 33>
AUTH_TRUST_HOST=true
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=<strong password, ≥ 10 chars>
SEED_ON_START=true
```

### 9.4 Start the stack

```bash
sh deploy/deploy.sh
docker compose ps                 # app should become "healthy"
curl -s http://127.0.0.1:3000/api/health
```

### 9.5 Nginx + HTTPS

```bash
sudo cp deploy/nginx/brinji.conf /etc/nginx/sites-available/brinji
sudo sed -i 's/example.com/YOUR_DOMAIN/g' /etc/nginx/sites-available/brinji
sudo ln -s /etc/nginx/sites-available/brinji /etc/nginx/sites-enabled/brinji
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx

sudo certbot --nginx -d YOUR_DOMAIN -d www.YOUR_DOMAIN --redirect -m you@example.com --agree-tos
```

Certbot renews certificates automatically (`systemctl list-timers | grep certbot`).

The Nginx config sets `client_max_body_size 20m` (uploads) and passes `X-Real-IP`, which
the app uses for rate limiting.

### 9.6 First login

Open `https://YOUR_DOMAIN/admin`, sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`, then change the
password under **Account**. You can now replace the sample content (posts, jobs, partners,
texts, images).

## 10. Backups, updates and maintenance

### Backups

```bash
sh deploy/backup.sh               # → /opt/brinji-backups/db-<date>.dump + uploads-<date>.tar.gz
crontab -e                        # nightly at 03:30:
30 3 * * * cd /opt/brinji && sh deploy/backup.sh >> /var/log/brinji-backup.log 2>&1
```

Copy `/opt/brinji-backups` off the server regularly (or enable Hostinger VPS snapshots).

**Restore**

```bash
# database
docker compose exec -T db sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists --no-owner' < /opt/brinji-backups/db-YYYYMMDD-HHMMSS.dump
# uploads
docker run --rm -v brinji_uploads:/data -v /opt/brinji-backups:/backup alpine:3 \
  sh -c 'cd /data && tar -xzf /backup/uploads-YYYYMMDD-HHMMSS.tar.gz'
```

(The volume prefix is the Compose project name, by default the folder name: `brinji_uploads`.)

### Updating the site

```bash
cd /opt/brinji
git pull
sh deploy/deploy.sh               # migrations run during the build
docker image prune -f
```

Back up the database first (see above). Migrations must run **before** the new code: the script does this,
but a host without a migration step (e.g. Vercel) needs `npx prisma migrate deploy` run by hand first.

### Useful commands

| Task | Command |
|---|---|
| Logs | `docker compose logs -f app` |
| Restart | `docker compose restart app` |
| Shell in the app | `docker compose exec app sh` |
| psql | `docker compose exec db sh -c 'psql -U "$POSTGRES_USER" "$POSTGRES_DB"'` |
| Reset the admin password | set `ADMIN_PASSWORD` + `ADMIN_RESET_PASSWORD=true` in `.env`, run `docker compose exec app node prisma/seed.mjs`, then set it back to `false` |
| Re-run the seed | `docker compose exec app node prisma/seed.mjs` |

## 11. Troubleshooting

| Symptom | Fix |
|---|---|
| App container restarts, logs show a migration error | Check `POSTGRES_*` in `.env` and that `db` is healthy (`docker compose ps`) |
| Login works on `localhost` but not on the domain | `AUTH_TRUST_HOST=true`, and Nginx must forward `Host` / `X-Forwarded-Proto` (included in `deploy/nginx/brinji.conf`) |
| Upload fails with 413 | Raise `client_max_body_size` in Nginx (uploads are limited to 15 MB, CVs to 5 MB by the app) |
| Canonical / sitemap URLs show `localhost` | Set `SITE_URL` in `.env`, then `sh deploy/deploy.sh` (or set SiteUrl in SEO & Tracking) |
| Port 3000 or 5432 already in use on the host | Change `APP_PORT` / `DB_PORT` in `.env` (and the `upstream` port in the Nginx config) |
| Rebuilding images locally needs network access | Docker downloads `node:22-alpine` and npm packages during the build; retry if the registry is unreachable |

---

Fonts: Redaction © 2019 MCKL Inc. and Noto Naskh Arabic © The Noto Project Authors, both under the
SIL Open Font License 1.1 (see `fonts/`).
