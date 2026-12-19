# Project Handoff & Task Tracker (`fastandreliable-stays-food`)

> **Purpose:** Single source of truth for any agent continuing work on this project.  
> **Last Verified:** 2026-12-14

## 1. Project Overview

A responsive, mobile-first Next.js (App Router) + TypeScript + Tailwind CSS v4 + Prisma website and lightweight CMS for **FastAndReliableServiceCameroon (FARScmr)** — an accommodation sourcing and food service that converts visitors via prefilled WhatsApp inquiries (`https://wa.me/...`).

Key reference docs in this repo:
- Product Requirements (PRD): [README.md](README.md)
- Architecture & security boundaries: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- Env vars, deployment, backups & CMS operations: [docs/OPERATIONS.md](docs/OPERATIONS.md)
- Database schema: [prisma/schema.prisma](prisma/schema.prisma)
- Seed script: [prisma/seed.ts](prisma/seed.ts)

---

## 2. Current Verification Snapshot

Checked on 2026-12-14 (note: on Windows PowerShell, use `npm.cmd` if script execution policy blocks `npm.ps1`):

| Check | Command | Status | Notes |
| :--- | :--- | :--- | :--- |
| TypeScript | `npm run typecheck` | Pass | `tsc --noEmit` exited cleanly |
| ESLint | `npm run lint` | Pass | `eslint .` exited cleanly |
| Production Build | `npm run build` | Pass | Next.js 15.5.29 built all 25 routes |
| Unit & Integration Tests | `npm test` (`vitest run`) | **18/19 Pass (1 Fail)** | See open issue #1 below |
| Git Repository | `git status` | Not initialized | No `.git` directory exists in workspace yet |

### Known Failing Test
- `tests/integration/public-dto-and-db.test.ts` (`loads configured Cameroon brand, XAF currency, and WhatsApp number`):
  - **Expected:** `"FastAndReliableServiceCameroon (FARScmr)"`
  - **Received (from `prisma/dev.db`):** `"Fast And Reliable Service Cameroon (FARScmr)"`
  - `prisma/schema.prisma` and `prisma/seed.ts` use `"FastAndReliableServiceCameroon (FARScmr)"` without spaces, while `prisma/dev.db` currently stores `"Fast And Reliable Service Cameroon (FARScmr)"`. Confirm with the user which spelling is canonical, then either re-seed `prisma/dev.db` (`npm run db:seed`) or update the schema/seed/test expectation to match.

---

## 3. What Is Already Implemented (MVP Core)

### Public Website (`src/app/(public)/`)
- [x] **Home (`/`)**: Hero with replaceable poster/video surface (`src/components/hero/HeroMedia.tsx`) + search panel (`HeroSearchPanel.tsx`), trust highlights, featured stays, how-it-works steps, featured food items, optional testimonials (hidden when disabled), closing WhatsApp CTA.
- [x] **Stays Catalogue (`/stays`)**: Search by area/location, filters (property type, price range, guests, bedrooms, amenities, availability), sorting, mobile filter drawer (`StaysFilterBar.tsx`), loading & error boundaries.
- [x] **Listing Detail (`/stays/[slug]`)**: Image gallery (`ListingGallery.tsx`), specs/amenities/house notes, privacy-safe address handling (`privateAddress` hidden unless `exposeExactAddress` is true), contextual WhatsApp inquiry (`ListingDetailView.tsx`), related listings.
- [x] **Food & Menu (`/food`)**: Category/search filtering, portion & indicative price display, per-item WhatsApp order inquiry (`FoodMenuGrid.tsx`) respecting `foodFulfillmentOptions` (`pickup` / `delivery`).
- [x] **About (`/about`), Contact (`/contact`), Privacy (`/privacy`)**: Service/fees explanation, custom WhatsApp inquiry builder (`ContactInquiryBuilder.tsx`), privacy notice.
- [x] **SEO & System Routes**: `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/not-found.tsx`, `/api/health`.

### WhatsApp & Privacy-Safe Analytics
- [x] `src/lib/whatsapp.ts` & `src/components/whatsapp/WhatsAppAction.tsx`: International digit validation, safe URL encoding, accommodation search / listing / food / general templates, copyable fallback message & phone/email fallback. Tested in `tests/unit/whatsapp.test.ts`.
- [x] `src/lib/analytics.ts` & `src/components/analytics/ConsentBanner.tsx`: Allowlisted aggregate event hooks (`search_submitted`, `listing_viewed`, `whatsapp_clicked`, `food_item_viewed`) gated behind both `SiteSettings.analyticsEnabled` and explicit user consent.

### Admin CMS & Security (`src/app/admin/`, `src/app/api/`)
- [x] **Auth & Sessions (`src/lib/auth.ts`, `/admin/login`)**: `crypto.scryptSync` password hashing, HMAC-SHA256 hashed DB sessions (`AdminSession`), `HttpOnly`/`SameSite=Lax` cookies, server-side guards (`requireAdmin`, `requireAdminForMutation`), CLI password reset (`scripts/reset-admin-password.ts`).
- [x] **Dashboard (`/admin`)**: Counts for published/draft/unavailable stays, active food items, media assets, WhatsApp config alert, recent `AdminAuditLog`.
- [x] **Listings CRUD (`/admin/listings`, `new`, `[id]`, `[id]/preview`)**: Draft vs. publish validation, preview route, quick availability updates, soft-archive/delete, image ordering & alt text.
- [x] **Food CRUD (`/admin/food`, `new`, `[id]`)**: Create, edit, publish/archive, category, portion, availability.
- [x] **Media Library & Upload (`/admin/media`, `/api/admin/upload`, `/api/media/[...key]`)**: Magic-byte + 5 MB validation (`src/lib/storage/image-utils.ts`), pluggable `LocalStorageAdapter` (`storage/uploads/`) and `S3StorageAdapter`.
- [x] **Site Settings & Testimonials (`/admin/settings`, `/admin/testimonials`)**: Branding, WhatsApp number validation, currency/locale, service areas, hero poster & video URL, policies, fulfillment toggles, approved testimonials management.
- [x] **DTO & Security Tests**: `tests/unit/validation-and-security.test.ts` (8/8 passing) and `tests/integration/public-dto-and-db.test.ts` (4/5 passing).

---

## 4. Next Tasks (For Continuing Agents)

### Immediate / Engineering Cleanup
- [ ] **Resolve brand-name test mismatch**: Confirm whether `"Fast And Reliable Service Cameroon (FARScmr)"` or `"FastAndReliableServiceCameroon (FARScmr)"` is intended, sync `prisma/dev.db` / `prisma/seed.ts` / `prisma/schema.prisma` / `tests/integration/public-dto-and-db.test.ts`, and re-run `npm test` until 19/19 pass.
- [ ] **Initialize Git (if needed)**: Workspace currently has no `.git` directory; initialize git and make a clean baseline commit before major changes.
- [ ] **Auth & endpoint rate limiting (PRD §9)**: Add rate limiting on `/admin/login` (login Server Action) and `/api/admin/upload` if not handled upstream by a reverse proxy / WAF.
- [ ] **Static asset cleanup**: Verify whether the legacy `.svg` placeholder files in `public/images/` (`hero-stay.svg`, `stay-*.svg`, `food-*.svg`) are still referenced anywhere; remove unused ones to keep `public/images/` clean.
- [ ] **Hero scroll-linked clip & animation (PRD §7)**: When the client provides the licensed MP4/WebM hero clip, configure **Hero Video URL** in `/admin/settings` (or optimize/host it) and verify mobile/low-power fallback and `prefers-reduced-motion` behavior in a real browser.
- [ ] **Browser E2E & Accessibility Verification**: Run a responsive/accessibility pass (320px mobile width check, keyboard navigation, contrast, screen reader labels) across `/`, `/stays`, `/stays/[slug]`, `/food`, `/contact`, and `/admin`.

### Pre-Launch & Deployment Checklist (Requires Client Inputs — PRD §13)
- [ ] Replace sample listings, food items, and stock/sample imagery in `public/images/` with real, licensed client photography and verified inventory/prices.
- [ ] Finalize client business copy in `/admin/settings`: final brand name, logo, WhatsApp number, optional phone/email, business hours, service areas, sourcing/fees policy, and jurisdiction-appropriate legal/privacy text.
- [ ] Switch `prisma/schema.prisma` datasource from `sqlite` to `postgresql` if deploying to managed Postgres/serverless, and create production migrations (`prisma migrate deploy`).
- [ ] Configure production environment variables (`.env` / hosting secrets): strong random `AUTH_SECRET` (32+ chars), production `NEXT_PUBLIC_SITE_URL`, `DATABASE_URL`, and `STORAGE_PROVIDER="s3"` with S3/R2 bucket credentials (or persistent volume for `storage/uploads/`).
- [ ] Provision production admin credentials via `npm run admin:reset-password` (never ship default `admin@example.local` / `ChangeMeDev123!`).
- [ ] Configure database and media backups and uptime monitoring on `/api/health` (see [docs/OPERATIONS.md](docs/OPERATIONS.md)).

---

## 5. Quick Start for Next Agent

```powershell
# 1. Install dependencies (if needed)
npm.cmd install

# 2. Push schema & seed dev DB (if resetting local dev.db)
npx.cmd prisma db push
npm.cmd run db:seed

# 3. Verify baseline
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build

# 4. Run dev server
npm.cmd run dev
```

Default local dev admin credentials (from `.env.example`, dev only): `admin@example.local` / `ChangeMeDev123!`.
