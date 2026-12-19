import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { safeJsonParse } from "@/lib/format";
import { ListingForm } from "@/components/admin/ListingForm";
import type {
  ListingAvailability,
  PriceUnit,
  PropertyType,
  PublishStatus,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [listing, media] = await Promise.all([
    prisma.accommodationListing.findUnique({
      where: { id },
      include: {
        images: { include: { media: true }, orderBy: { sortOrder: "asc" } },
      },
    }),
    prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" }, take: 60 }),
  ]);

  if (!listing) notFound();

  const amenities = safeJsonParse<string[]>(listing.amenitiesJson, []);
  const houseNotes = safeJsonParse<string[]>(listing.houseNotesJson, []);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/listings"
          className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-3.5 py-1 text-xs font-semibold text-muted shadow-xs transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to listings
        </Link>
        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Edit Listing
        </h1>
      </div>

      <ListingForm
        initial={{
          id: listing.id,
          title: listing.title,
          slug: listing.slug,
          propertyType: listing.propertyType as PropertyType,
          status: listing.status as PublishStatus,
          availability: listing.availability as ListingAvailability,
          featured: listing.featured,
          sortOrder: listing.sortOrder,
          locationName: listing.locationName,
          privateAddress: listing.privateAddress ?? "",
          exposeExactAddress: listing.exposeExactAddress,
          priceAmount:
            listing.priceAmount !== null ? String(listing.priceAmount) : "",
          priceCurrency: listing.priceCurrency,
          priceUnit: listing.priceUnit as PriceUnit,
          feesNote: listing.feesNote ?? "",
          description: listing.description,
          guestCapacity:
            listing.guestCapacity !== null ? String(listing.guestCapacity) : "",
          bedrooms: listing.bedrooms !== null ? String(listing.bedrooms) : "",
          bathrooms: listing.bathrooms !== null ? String(listing.bathrooms) : "",
          amenitiesText: amenities.join("\n"),
          houseNotesText: houseNotes.join("\n"),
          images: listing.images.map((img) => ({
            mediaId: img.mediaId,
            url: img.media.url,
            altTextOverride: img.altTextOverride ?? img.media.altText ?? "",
          })),
        }}
        mediaLibrary={media.map((m) => ({
          id: m.id,
          url: m.url,
          altText: m.altText,
          width: m.width,
          height: m.height,
        }))}
      />
    </div>
  );
}
