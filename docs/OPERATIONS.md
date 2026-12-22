# Operations, Deployment & Content Guide

## 1. Environment Variables

Copy `.env.example` to `.env` for local development or configure these variables in your hosting platform:

| Variable | Required | Description |
| :--- | :--- | :--- |
| `DATABASE_URL` | Yes | PostgreSQL connection string (`postgresql://user:pass@host:5432/db`). Used by Prisma CLI and as the runtime fallback. |
| `DATABASE_URL_POOLED` | No | Optional pooled PostgreSQL connection string (e.g., Prisma Postgres on Vercel). Automatically preferred at runtime when set. |
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical public URL (e.g. `https://yourdomain.com`), used for SEO metadata, sitemap, and listing links inside WhatsApp messages. |
| `AUTH_SECRET` | Yes | Random secret (32+ chars) used to sign admin session tokens. Rotate if compromised. |
| `ADMIN_SEED_EMAIL` | Seed only | Initial admin email used by `npm run db:seed` if no admin exists yet. |
| `ADMIN_SEED_PASSWORD` | Seed only | Initial admin password used by `npm run db:seed`. Rotate immediately before launch. |
| `STORAGE_PROVIDER` | No | `"local"` (default) or `"s3"` (AWS S3 / Cloudflare R2 / MinIO). |
| `LOCAL_STORAGE_DIR` | When `local` | Directory for uploaded images (default: `storage/uploads`). Must be persistent storage in production. |
| `S3_BUCKET`, `S3_REGION`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_PUBLIC_BASE_URL` | When `s3` | Credentials and public CDN/bucket URL for S3-compatible object storage. |
| `NEXT_PUBLIC_ANALYTICS_ENDPOINT` | No | Optional HTTPS endpoint to receive anonymized aggregate event payloads when analytics are enabled and consented to. |

## 2. Local Development Setup

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

- Public site: `http://localhost:3000`
- Admin CMS: `http://localhost:3000/admin`
- Seeded dev admin credentials (from `.env.example`): `admin@example.local` / `ChangeMeDev123!`

## 3. Administrator Setup & Password Recovery

To create or reset an administrator password and immediately revoke all active sessions:

```bash
npm run admin:reset-password -- --email admin@yourdomain.com --password "Use-A-Strong-Unique-Password-123!"
```

This CLI recovery workflow avoids unauthenticated password-reset links and works in both local and self-hosted/containerized environments.

## 4. Production Deployment

### Option A: Vercel + Managed PostgreSQL + Cloudflare R2/S3
1. Provision a PostgreSQL database (e.g., **Prisma Postgres**, Neon, or Supabase) and set `DATABASE_URL` (and `DATABASE_URL_POOLED` if provided). The schema is already configured for `provider = "postgresql"` and `package.json` runs `prisma generate` on `postinstall`.
2. Push the schema (`npx prisma db push`) or generate and apply migrations (`npx prisma migrate deploy`) against your production `DATABASE_URL`.
3. Set `STORAGE_PROVIDER="s3"` and configure R2/S3 credentials so uploaded media persists outside ephemeral function instances. (Direct uploads via `/api/admin/upload` are capped at 4 MB to fit Vercel's 4.5 MB request body limit.)
4. Configure HTTPS, custom domain, `NEXT_PUBLIC_SITE_URL`, and a strong `AUTH_SECRET`.
5. Provision the production administrator with `npm run admin:reset-password` (or run `npm run db:seed` once on a fresh database).

### Option B: Self-Hosted VPS / Docker
1. Mount persistent volumes for the PostgreSQL data directory (or SQLite file if single-instance) and `storage/uploads/`.
2. Run behind a TLS-terminating reverse proxy (Caddy or Nginx) with HTTPS enforced.
3. Configure `/api/health` for uptime/container health checks.

## 5. Backups

- **Database:** Schedule automated daily `pg_dump` snapshots (or managed Postgres point-in-time recovery). For SQLite single-host installs, use SQLite's online `.backup` command to copy `dev.db` to off-host storage daily.
- **Media:** Enable bucket versioning / cross-region replication on S3/R2, or back up `storage/uploads/` alongside database snapshots.

## 6. Content Operations Guide (For the Administrator)

1. **Pre-Launch Configuration (`/admin/settings`):**
   - Replace the `[Sample Brand]` name, tagline, logo, service areas, currency, locale, business hours, and approved legal/privacy/fees copy.
   - Enter the real business WhatsApp number in international format with country code (digits only, e.g., `2348012345678` or `447700900123`). Verify the green `Valid wa.me target` preview before saving.
2. **Managing Stays (`/admin/listings`):**
   - Click **New listing**, enter a title, and save as **Draft** at any time.
   - Upload photos (JPEG/PNG/WebP/GIF up to 4 MB), reorder with arrows so the best exterior/interior photo is first, and write descriptive alt text.
   - Use **Preview listing** to inspect the exact customer view before publishing.
   - Click **Save & Publish** once location/area and price (or "Contact for price") are filled in.
   - Keep availability up to date from the quick dropdown (`Available`, `Limited`, `Unavailable`, `Confirm availability`). Archive obsolete stays instead of permanently deleting them so they can be restored if needed.
3. **Managing Food (`/admin/food`):**
   - Add dishes with category, portion size, optional indicative price, photo, and availability.
   - Toggle Pickup / Delivery support in **Site Settings** so WhatsApp food inquiry prompts only offer fulfillment methods you actually support.
4. **Adding the Hero Video Clip Later (`/admin/settings`):**
   - Upload/host an optimized muted MP4/WebM clip and paste its URL into **Optional hero video URL**. Always keep a crisp **Hero static poster image** selected as the fallback for reduced-motion and mobile/low-power visitors.
5. **Testimonials (`/admin/testimonials`):**
   - Disabled by default. Only enable in **Site Settings** after adding genuine customer quotes with confirmed publication permission.
