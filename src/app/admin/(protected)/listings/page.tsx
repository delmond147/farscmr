import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/db";
import { AdminListingsTable } from "@/components/admin/AdminListingsTable";
import type {
  ListingAvailability,
  PriceUnit,
  PropertyType,
  PublishStatus,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminListingsPage() {
  const [listings, settings] = await Promise.all([
    prisma.accommodationListing.findMany({
      include: {
        images: { include: { media: true }, orderBy: { sortOrder: "asc" }, take: 1 },
      },
      orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
    }),
    prisma.siteSettings.findUnique({
      where: { id: "default" },
      select: { locale: true },
    }),
  ]);

  const rows = listings.map((item) => ({
    id: item.id,
    slug: item.slug,
    title: item.title,
    propertyType: item.propertyType as PropertyType,
    status: item.status as PublishStatus,
    availability: item.availability as ListingAvailability,
    featured: item.featured,
    locationName: item.locationName,
    priceAmount: item.priceAmount,
    priceCurrency: item.priceCurrency,
    priceUnit: item.priceUnit as PriceUnit,
    coverUrl: item.images[0]?.media.url ?? null,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-violet">
            Portfolio
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Accommodation Listings
          </h1>
          <p className="mt-1 text-sm text-muted">
            Create drafts, preview before publishing, update availability, and
            manage featured stays.
          </p>
        </div>
        <Link
          href="/admin/listings/new"
          className="btn-indigo-luxury inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New listing
        </Link>
      </div>

      <AdminListingsTable
        listings={rows}
        locale={settings?.locale || "en-CM"}
      />
    </div>
  );
}
