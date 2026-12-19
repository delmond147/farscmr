import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { ListingForm } from "@/components/admin/ListingForm";

export const dynamic = "force-dynamic";

export default async function NewListingPage() {
  const [media, settings] = await Promise.all([
    prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" }, take: 60 }),
    prisma.siteSettings.findUnique({
      where: { id: "default" },
      select: { currency: true },
    }),
  ]);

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
          New Accommodation Listing
        </h1>
        <p className="mt-1 text-sm text-muted">
          You can save a draft with just a title and finish the remaining
          details before publishing.
        </p>
      </div>

      <ListingForm
        initial={{
          title: "",
          slug: "",
          propertyType: "apartment",
          status: "draft",
          availability: "unknown",
          featured: false,
          sortOrder: 10,
          locationName: "",
          privateAddress: "",
          exposeExactAddress: false,
          priceAmount: "",
          priceCurrency: settings?.currency || "XAF",
          priceUnit: "night",
          feesNote: "",
          description: "",
          guestCapacity: "",
          bedrooms: "",
          bathrooms: "",
          amenitiesText: "",
          houseNotesText: "",
          images: [],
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
