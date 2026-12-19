import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getPublicSiteSettings, mapListingToPublic } from "@/lib/data/public";
import { ListingDetailView } from "@/components/listings/ListingDetailView";

export const dynamic = "force-dynamic";

export default async function PreviewListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [record, settings] = await Promise.all([
    prisma.accommodationListing.findUnique({
      where: { id },
      include: {
        images: { include: { media: true }, orderBy: { sortOrder: "asc" } },
      },
    }),
    getPublicSiteSettings(),
  ]);

  if (!record) notFound();

  const listing = mapListingToPublic(record);

  return <ListingDetailView listing={listing} settings={settings} isPreview />;
}
