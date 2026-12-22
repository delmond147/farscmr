# Architecture & Technical Decisions

## 1. Selected Stack & Rationale

- **Framework:** Next.js (App Router) + React + TypeScript + Tailwind CSS v4
  - Single deployable full-stack codebase serving SEO-friendly server-rendered public routes, Server Actions, API Route Handlers, and the protected Admin CMS.
- **Database & ORM:** Prisma ORM (PostgreSQL — ready for Vercel with Prisma Postgres, Neon, or Supabase)
  - Uses portable column types (string statuses and JSON string fields rather than vendor-specific enums) and automatically prefers `DATABASE_URL_POOLED` at runtime when available while Prisma CLI commands use `DATABASE_URL`.
- **Media Storage:** Pluggable `StorageAdapter` (`src/lib/storage/index.ts`)
  - Defaults to `LocalStorageAdapter` (`storage/uploads/`, served through `/api/media/[...key]` with strict path-traversal and `X-Content-Type-Options: nosniff` headers).
  - Switchable to any S3-compatible bucket (AWS S3, Cloudflare R2, MinIO) via `STORAGE_PROVIDER="s3"`.
- **Authentication:** Single-Admin DB-Backed Sessions (`src/lib/auth.ts`)
  - Uses Node's built-in `crypto.scryptSync` (per-user 16-byte salt) and constant-time comparison (`crypto.timingSafeEqual`).
  - Stores HMAC-SHA256 hashed session tokens in `AdminSession` with `HttpOnly`, `SameSite=Lax`, and production `Secure` cookies, enabling true server-side sign-out and password-reset session revocation.

## 2. Security & Privacy Boundaries

- **Server-Side Admin Guards:** Every route under `src/app/admin/(protected)/` calls `requireAdmin()` inside the layout, every Server Action calls `requireAdminForMutation()`, and `/api/admin/upload` checks `getCurrentAdmin()` and `verifySameOrigin()`.
- **Public DTO Projection:** `src/lib/data/public.ts` strictly maps database records into `PublicListing`, `PublicFoodItem`, `PublicSiteSettings`, and `PublicTestimonial`:
  - `draft` and `archived` records are never returned to public pages.
  - `privateAddress` is never exposed unless `exposeExactAddress === true` is explicitly opted in by the administrator.
  - `AdminUser`, `AdminSession`, and `AdminAuditLog` are never queried by public routes.
- **Input & Upload Validation:** Shared Zod schemas (`src/lib/validation/schemas.ts`) validate both client and server payloads and strip raw HTML tags. Uploads validate file size (max 4 MB to fit under Vercel's 4.5 MB request body limit) and file magic bytes (`src/lib/storage/image-utils.ts`) rather than trusting filenames or client-supplied MIME headers.
- **Analytics Privacy Guardrail:** `src/lib/analytics.ts` enforces a strict allowlist (`inquiryType`, `targetId`, `category`, `propertyType`, `resultCount`) so visitor message text, search notes, or personal data can never be emitted. Events only fire when `SiteSettings.analyticsEnabled` is true **and** the visitor has granted consent.

## 3. Caching & Revalidation Behavior

- Public pages dynamically read current CMS state (`export const dynamic = "force-dynamic"`), and every Admin CMS write invokes `revalidatePath` across `/`, `/stays`, `/stays/[slug]`, `/food`, `/about`, `/contact`, `/privacy`, and `/sitemap.xml`.
- As a result, publishing a listing, updating availability, editing prices, or changing the WhatsApp number takes effect immediately on the next public page load.

## 4. Replaceable Hero Media Design

- `src/components/hero/HeroMedia.tsx` renders a high-priority static poster image by default (`fetchPriority="high"`, explicit dimensions) so the MVP works with zero external video dependency.
- Adding a licensed client video clip later requires only setting **Hero Video URL** in **Admin → Site Settings**. Playback is muted and inline with a pause/play button and a subtle scroll-linked transform that automatically disables itself under `prefers-reduced-motion: reduce`, `Save-Data` mode, or video playback failure.
