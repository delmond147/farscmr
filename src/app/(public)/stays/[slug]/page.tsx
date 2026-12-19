import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getPublicListingBySlug,
  getPublicSiteSettings,
  getRelatedListings,
} from "@/lib/data/public";
import { PROPERTY_TYPE_LABELS } from "@/lib/types";
import { ListingDetailView } from "@/components/listings/ListingDetailView";
import { ListingCard } from "@/components/listings/ListingCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getPublicListingBySlug(slug);
  if (!listing) {
    notFound();
  }
  const cover = listing.images[0];
  return {
    title: listing.title,
    description:
      listing.description.slice(0, 155) ||
      `${PROPERTY_TYPE_LABELS[listing.propertyType]} in ${listing.locationName}. Inquire directly on WhatsApp.`,
    alternates: { canonical: `/stays/${listing.slug}` },
    openGraph: {
      title: listing.title,
      description: listing.description.slice(0, 155),
      images: cover ? [{ url: cover.url, alt: cover.altText || listing.title }] : undefined,
    },
  };
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [listing, settings] = await Promise.all([
    getPublicListingBySlug(slug),
    getPublicSiteSettings(),
  ]);

  if (!listing) {
    notFound();
  }

  const related = await getRelatedListings(listing, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <ListingDetailView listing={listing} settings={settings} />

      {related.length > 0 && (
        <section
          aria-labelledby="related-stays-heading"
          className="mt-16 border-t border-border-subtle pt-12"
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-violet">
            Curated Selection
          </p>
          <h2
            id="related-stays-heading"
            className="mt-1.5 font-serif text-3xl font-semibold text-ink sm:text-4xl"
          >
            Similar &amp; Related Stays
          </h2>
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ListingCard key={item.id} listing={item} settings={settings} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
