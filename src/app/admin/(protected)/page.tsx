import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Plus,
  Settings,
  UtensilsCrossed,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { formatShortDate } from "@/lib/format";
import { isValidWhatsAppNumber } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [
    publishedListings,
    draftListings,
    unavailableListings,
    activeFood,
    mediaCount,
    settings,
    recentLogs,
  ] = await Promise.all([
    prisma.accommodationListing.count({ where: { status: "published" } }),
    prisma.accommodationListing.count({ where: { status: "draft" } }),
    prisma.accommodationListing.count({
      where: { status: "published", availability: "unavailable" },
    }),
    prisma.foodItem.count({
      where: { status: "published", availability: { not: "unavailable" } },
    }),
    prisma.mediaAsset.count(),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.adminAuditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  const whatsappValid = settings
    ? isValidWhatsAppNumber(settings.whatsappNumber)
    : false;

  const stats = [
    {
      label: "Published Stays",
      value: publishedListings,
      href: "/admin/listings",
      note: "Visible on the public site",
      accentBar: "from-violet to-accent",
    },
    {
      label: "Draft Stays",
      value: draftListings,
      href: "/admin/listings",
      note: "Private until published",
      accentBar: "from-champagne to-amber-500",
    },
    {
      label: "Unavailable Stays",
      value: unavailableListings,
      href: "/admin/listings",
      note: settings?.showUnavailableListings
        ? "Marked visible in settings"
        : "Hidden from default search",
      accentBar: "from-slate-400 to-slate-600",
    },
    {
      label: "Active Food Items",
      value: activeFood,
      href: "/admin/food",
      note: "Published & orderable",
      accentBar: "from-emerald-500 to-whatsapp",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-violet">
            Concierge Overview
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted">
            Overview of your listings, food menu, and site configuration.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/listings/new"
            className="btn-indigo-luxury inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New stay listing
          </Link>
          <Link
            href="/admin/food/new"
            className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-5 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:border-violet/30 hover:bg-accent-soft"
          >
            <Plus className="h-4 w-4 text-violet" aria-hidden="true" />
            New food item
          </Link>
        </div>
      </div>

      {!whatsappValid && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 shadow-xs"
        >
          <strong>Action required:</strong> Your business WhatsApp number is
          missing or invalid. Configure a valid international WhatsApp number in{" "}
          <Link href="/admin/settings" className="font-semibold underline">
            Site Settings
          </Link>{" "}
          before publishing listings.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="shadow-card group relative overflow-hidden rounded-[22px] border border-border-subtle bg-surface p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-violet/25 hover:shadow-card-hover"
          >
            <div
              aria-hidden="true"
              className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${stat.accentBar}`}
            />
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
              {stat.label}
            </p>
            <p className="mt-2 font-serif text-4xl font-semibold tabular-nums text-ink">
              {stat.value}
            </p>
            <p className="mt-1.5 text-xs text-muted">{stat.note}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="shadow-card rounded-[24px] border border-border-subtle bg-surface p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Recent Admin Activity
            </h2>
            <span className="rounded-full bg-canvas px-3 py-1 text-[11px] font-semibold text-muted">
              Latest {recentLogs.length}
            </span>
          </div>
          {recentLogs.length === 0 ? (
            <p className="mt-4 text-sm text-muted">
              No changes recorded yet. Creating or updating listings, food items,
              or settings will appear here.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border-subtle">
              {recentLogs.map((log) => (
                <li
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <span className="font-medium text-ink">{log.summary}</span>
                  <span className="tabular-nums text-xs text-muted">
                    {formatShortDate(log.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="shadow-card rounded-[24px] border border-border-subtle bg-surface p-6 lg:col-span-5">
          <h2 className="font-serif text-2xl font-semibold text-ink">
            Quick Operations
          </h2>
          <div className="mt-4 space-y-3 text-sm">
            <Link
              href="/admin/listings"
              className="group flex items-center justify-between rounded-2xl border border-border-subtle bg-canvas px-4 py-3.5 transition-colors hover:border-violet/30 hover:bg-accent-soft"
            >
              <span className="inline-flex items-center gap-2.5 font-semibold text-ink">
                <Building2 className="h-4 w-4 text-violet" />
                Manage accommodation listings
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums text-muted">
                {publishedListings + draftListings}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
            <Link
              href="/admin/food"
              className="group flex items-center justify-between rounded-2xl border border-border-subtle bg-canvas px-4 py-3.5 transition-colors hover:border-violet/30 hover:bg-accent-soft"
            >
              <span className="inline-flex items-center gap-2.5 font-semibold text-ink">
                <UtensilsCrossed className="h-4 w-4 text-violet" />
                Manage food &amp; menu items
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums text-muted">
                {activeFood} active
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
            <Link
              href="/admin/settings"
              className="group flex items-center justify-between rounded-2xl border border-border-subtle bg-canvas px-4 py-3.5 transition-colors hover:border-violet/30 hover:bg-accent-soft"
            >
              <span className="inline-flex items-center gap-2.5 font-semibold text-ink">
                <Settings className="h-4 w-4 text-violet" />
                WhatsApp, branding &amp; policies
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums text-muted">
                {mediaCount} media
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </div>
          <p className="mt-5 rounded-2xl border border-border-subtle bg-canvas/70 p-3.5 text-xs leading-relaxed text-muted">
            Publishing or editing content revalidates the public pages
            immediately so visitors see up-to-date prices, photos, and
            availability.
          </p>
        </section>
      </div>
    </div>
  );
}
