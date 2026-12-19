import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { getPublicSiteUrl } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getPublicSiteUrl();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/stays`, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/food`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/contact`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/privacy`, changeFrequency: "yearly", priority: 0.3 },
  ];

  try {
    const publishedListings = await prisma.accommodationListing.findMany({
      where: { status: "published" },
      select: { slug: true, updatedAt: true },
    });

    const listingRoutes: MetadataRoute.Sitemap = publishedListings.map((l) => ({
      url: `${baseUrl}/stays/${l.slug}`,
      lastModified: l.updatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    return [...staticRoutes, ...listingRoutes];
  } catch {
    return staticRoutes;
  }
}
