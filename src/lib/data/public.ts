import type {
  AccommodationListing,
  FoodItem,
  ListingImage,
  MediaAsset,
  SiteSettings,
  Testimonial,
} from "@prisma/client";
import { prisma } from "../db";
import { safeJsonParse } from "../format";
import type {
  FoodAvailability,
  FoodFulfillmentOptions,
  HowItWorksStep,
  ListingAvailability,
  PriceUnit,
  PropertyType,
  PublicFoodItem,
  PublicListing,
  PublicMedia,
  PublicSiteSettings,
  PublicTestimonial,
  PublishStatus,
  SocialLinks,
  TrustHighlight,
} from "../types";

export const DEFAULT_TRUST_HIGHLIGHTS: TrustHighlight[] = [
  {
    title: "Personalized Sourcing",
    description:
      "Share your preferred area, dates, and budget on WhatsApp and receive tailored accommodation options.",
  },
  {
    title: "Multiple Property Types",
    description:
      "Browse rooms, studios, apartments, hotels, and guest houses curated in one place.",
  },
  {
    title: "Direct WhatsApp Assistance",
    description:
      "Confirm current availability, final pricing, viewings, and food orders directly with the agent.",
  },
];

export const DEFAULT_HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    step: 1,
    title: "Browse or share your request",
    description:
      "Explore available listings or send your preferred location, dates, guest count, and budget via WhatsApp.",
  },
  {
    step: 2,
    title: "Review options & confirm details",
    description:
      "The agent confirms current availability, pricing, house notes, and any viewing or order details directly with you.",
  },
  {
    step: 3,
    title: "Finalize directly with the agent",
    description:
      "Arrange check-in, viewing, pickup, or delivery smoothly once every detail is agreed upon in WhatsApp.",
  },
];

export const DEFAULT_ABOUT_COPY =
  "FastAndReliableServiceCameroon (FARScmr) is an accommodation sourcing service helping visitors discover suitable rooms, studios, apartments, hotels, and guest houses across our service areas in Cameroon, alongside freshly prepared food options. Final availability, rates, viewings, and orders are confirmed directly through WhatsApp.";

export const DEFAULT_FEES_POLICY_COPY =
  "Listed prices are indicative and subject to confirmation of dates, stay duration, and current provider rates. Any applicable sourcing fee, deposit, or delivery charge is explained transparently in WhatsApp before you commit.";

export const DEFAULT_PRIVACY_NOTICE_COPY =
  "When you click a WhatsApp inquiry button, your chosen message opens in WhatsApp and nothing is transmitted until you review and send it. Optional privacy-conscious analytics record only aggregate page and click counts when enabled and consented to; message contents and personal details are never recorded in analytics.";

function toPublicMedia(
  media: MediaAsset | null | undefined,
  altOverride?: string | null,
): PublicMedia | null {
  if (!media) return null;
  return {
    id: media.id,
    url: media.url,
    altText: (altOverride && altOverride.trim()) || media.altText || "",
    width: media.width ?? null,
    height: media.height ?? null,
  };
}

type FullSettingsRecord = SiteSettings & {
  logoMedia: MediaAsset | null;
  heroPosterMedia: MediaAsset | null;
  ogImageMedia: MediaAsset | null;
};

export function mapSiteSettingsToPublic(
  record: FullSettingsRecord | null,
): PublicSiteSettings {
  if (!record) {
    return {
      businessName: "FastAndReliableServiceCameroon (FARScmr)",
      tagline:
        "Personalized accommodation sourcing and freshly prepared food via WhatsApp.",
      logo: null,
      whatsappNumber: "237673428508",
      phone: "+237 673 428 508",
      email: null,
      serviceAreas: [
        "Douala",
        "Yaoundé",
        "Buea",
        "Limbe",
      ],
      currency: "XAF",
      locale: "en-CM",
      timezone: "Africa/Douala",
      businessHours: "Daily, 08:00 – 20:00",
      socialLinks: {},
      heroHeadline: "Quality Stays & Fresh Meals Across Cameroon",
      heroSubheadline:
        "Skip the endless searching. We connect you with curated rooms, studios, apartments, hotels, and guest houses—and serve freshly prepared meals—all confirmed directly on WhatsApp.",
      heroCtaLabel: "Message Us on WhatsApp",
      heroPoster: {
        id: "default-hero",
        url: "/images/hero-villa.jpg",
        altText: "Modern glass residence at golden-hour twilight",
        width: 1600,
        height: 900,
      },
      heroVideoUrl: null,
      trustHighlights: DEFAULT_TRUST_HIGHLIGHTS,
      howItWorksSteps: DEFAULT_HOW_IT_WORKS_STEPS,
      aboutCopy: DEFAULT_ABOUT_COPY,
      feesPolicyCopy: DEFAULT_FEES_POLICY_COPY,
      privacyNoticeCopy: DEFAULT_PRIVACY_NOTICE_COPY,
      foodFulfillmentOptions: { pickup: true, delivery: true },
      showUnavailableListings: false,
      testimonialsEnabled: false,
      analyticsEnabled: false,
      seoTitle: null,
      seoDescription: null,
      ogImage: null,
    };
  }

  const parsedTrust = safeJsonParse<TrustHighlight[]>(
    record.trustHighlightsJson,
    [],
  );
  const parsedSteps = safeJsonParse<HowItWorksStep[]>(
    record.howItWorksStepsJson,
    [],
  );

  return {
    businessName: record.businessName,
    tagline: record.tagline,
    logo: toPublicMedia(record.logoMedia),
    whatsappNumber: record.whatsappNumber,
    phone: record.phone,
    email: record.email,
    serviceAreas: safeJsonParse<string[]>(record.serviceAreasJson, []),
    currency: record.currency,
    locale: record.locale,
    timezone: record.timezone,
    businessHours: record.businessHours,
    socialLinks: safeJsonParse<SocialLinks>(record.socialLinksJson, {}),
    heroHeadline: record.heroHeadline,
    heroSubheadline: record.heroSubheadline,
    heroCtaLabel: record.heroCtaLabel,
    heroPoster: toPublicMedia(record.heroPosterMedia) ?? {
      id: "default-hero",
      url: "/images/hero-villa.jpg",
      altText: "Modern glass residence at golden-hour twilight",
      width: 1600,
      height: 900,
    },
    heroVideoUrl: record.heroVideoUrl,
    trustHighlights:
      parsedTrust.length > 0 ? parsedTrust : DEFAULT_TRUST_HIGHLIGHTS,
    howItWorksSteps:
      parsedSteps.length > 0 ? parsedSteps : DEFAULT_HOW_IT_WORKS_STEPS,
    aboutCopy: record.aboutCopy || DEFAULT_ABOUT_COPY,
    feesPolicyCopy: record.feesPolicyCopy || DEFAULT_FEES_POLICY_COPY,
    privacyNoticeCopy: record.privacyNoticeCopy || DEFAULT_PRIVACY_NOTICE_COPY,
    foodFulfillmentOptions: safeJsonParse<FoodFulfillmentOptions>(
      record.foodFulfillmentOptionsJson,
      { pickup: true, delivery: true },
    ),
    showUnavailableListings: record.showUnavailableListings,
    testimonialsEnabled: record.testimonialsEnabled,
    analyticsEnabled: record.analyticsEnabled,
    seoTitle: record.seoTitle,
    seoDescription: record.seoDescription,
    ogImage: toPublicMedia(record.ogImageMedia),
  };
}

type ListingWithImages = AccommodationListing & {
  images: (ListingImage & { media: MediaAsset })[];
};

/**
 * Strictly projects an AccommodationListing into a public-safe DTO.
 * Never exposes `privateAddress` unless `exposeExactAddress` is explicitly true.
 */
export function mapListingToPublic(record: ListingWithImages): PublicListing {
  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    propertyType: record.propertyType as PropertyType,
    status: record.status as PublishStatus,
    availability: record.availability as ListingAvailability,
    featured: record.featured,
    sortOrder: record.sortOrder,
    locationName: record.locationName,
    publicAddress: record.exposeExactAddress ? record.privateAddress : null,
    priceAmount: record.priceAmount,
    priceCurrency: record.priceCurrency,
    priceUnit: record.priceUnit as PriceUnit,
    feesNote: record.feesNote,
    description: record.description,
    guestCapacity: record.guestCapacity,
    bedrooms: record.bedrooms,
    bathrooms: record.bathrooms,
    amenities: safeJsonParse<string[]>(record.amenitiesJson, []),
    houseNotes: safeJsonParse<string[]>(record.houseNotesJson, []),
    images: [...record.images]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((img) => toPublicMedia(img.media, img.altTextOverride))
      .filter((img): img is PublicMedia => img !== null),
    publishedAt: record.publishedAt ? record.publishedAt.toISOString() : null,
    availabilityUpdatedAt: record.availabilityUpdatedAt.toISOString(),
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

type FoodWithImage = FoodItem & { imageMedia: MediaAsset | null };

export function mapFoodItemToPublic(record: FoodWithImage): PublicFoodItem {
  return {
    id: record.id,
    slug: record.slug,
    name: record.name,
    status: record.status as PublishStatus,
    availability: record.availability as FoodAvailability,
    featured: record.featured,
    category: record.category,
    description: record.description,
    priceAmount: record.priceAmount,
    priceCurrency: record.priceCurrency,
    portionSize: record.portionSize,
    image: toPublicMedia(record.imageMedia),
    sortOrder: record.sortOrder,
  };
}

export async function getPublicSiteSettings(): Promise<PublicSiteSettings> {
  const record = await prisma.siteSettings.findUnique({
    where: { id: "default" },
    include: {
      logoMedia: true,
      heroPosterMedia: true,
      ogImageMedia: true,
    },
  });
  return mapSiteSettingsToPublic(record);
}

export async function getFeaturedListings(limit = 6): Promise<PublicListing[]> {
  const settings = await getPublicSiteSettings();
  const allowedAvailability = settings.showUnavailableListings
    ? ["available", "limited", "unknown", "unavailable"]
    : ["available", "limited", "unknown"];

  const records = await prisma.accommodationListing.findMany({
    where: {
      status: "published",
      availability: { in: allowedAvailability },
    },
    include: {
      images: { include: { media: true }, orderBy: { sortOrder: "asc" } },
    },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
    take: limit,
  });

  return records.map(mapListingToPublic);
}

export interface ListingSearchParams {
  q?: string;
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  guests?: number;
  bedrooms?: number;
  amenity?: string;
  availability?: string;
  sort?: "featured" | "price_asc" | "price_desc" | "recent";
}

export async function searchPublicListings(
  params: ListingSearchParams = {},
): Promise<{ listings: PublicListing[]; availableAmenities: string[] }> {
  const settings = await getPublicSiteSettings();

  const records = await prisma.accommodationListing.findMany({
    where: {
      status: "published",
    },
    include: {
      images: { include: { media: true }, orderBy: { sortOrder: "asc" } },
    },
  });

  const allPublished = records.map(mapListingToPublic);

  // Collect unique amenities across published listings for filter options
  const amenitySet = new Set<string>();
  for (const item of allPublished) {
    for (const am of item.amenities) {
      amenitySet.add(am);
    }
  }

  let filtered = allPublished.filter((item) => {
    // Availability rule (PRD §5.2): hide unavailable by default unless explicitly requested or allowed in SiteSettings
    if (params.availability && params.availability !== "all") {
      if (item.availability !== params.availability) return false;
    } else if (!settings.showUnavailableListings && item.availability === "unavailable") {
      return false;
    }

    if (params.q && params.q.trim()) {
      const needle = params.q.trim().toLowerCase();
      const haystack = `${item.title} ${item.locationName} ${item.description} ${item.amenities.join(" ")}`.toLowerCase();
      if (!haystack.includes(needle)) return false;
    }

    if (params.type && params.type !== "all") {
      if (item.propertyType !== params.type) return false;
    }

    if (typeof params.minPrice === "number" && Number.isFinite(params.minPrice)) {
      if (item.priceAmount === null || item.priceAmount < params.minPrice) {
        return false;
      }
    }

    if (typeof params.maxPrice === "number" && Number.isFinite(params.maxPrice)) {
      if (item.priceAmount === null || item.priceAmount > params.maxPrice) {
        return false;
      }
    }

    if (typeof params.guests === "number" && Number.isFinite(params.guests) && params.guests > 0) {
      if (item.guestCapacity === null || item.guestCapacity < params.guests) {
        return false;
      }
    }

    if (typeof params.bedrooms === "number" && Number.isFinite(params.bedrooms) && params.bedrooms > 0) {
      if (item.bedrooms === null || item.bedrooms < params.bedrooms) {
        return false;
      }
    }

    if (params.amenity && params.amenity.trim()) {
      const target = params.amenity.trim().toLowerCase();
      if (!item.amenities.some((a) => a.toLowerCase() === target)) {
        return false;
      }
    }

    return true;
  });

  const sort = params.sort ?? "featured";
  filtered = [...filtered].sort((a, b) => {
    if (sort === "price_asc") {
      const pa = a.priceAmount ?? Number.POSITIVE_INFINITY;
      const pb = b.priceAmount ?? Number.POSITIVE_INFINITY;
      return pa - pb;
    }
    if (sort === "price_desc") {
      const pa = a.priceAmount ?? Number.NEGATIVE_INFINITY;
      const pb = b.priceAmount ?? Number.NEGATIVE_INFINITY;
      return pb - pa;
    }
    if (sort === "recent") {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    // featured / default
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return {
    listings: filtered,
    availableAmenities: Array.from(amenitySet).sort((a, b) => a.localeCompare(b)),
  };
}

export async function getPublicListingBySlug(
  slug: string,
): Promise<PublicListing | null> {
  const record = await prisma.accommodationListing.findUnique({
    where: { slug },
    include: {
      images: { include: { media: true }, orderBy: { sortOrder: "asc" } },
    },
  });

  if (!record || record.status !== "published") {
    return null;
  }

  return mapListingToPublic(record);
}

export async function getRelatedListings(
  listing: PublicListing,
  limit = 3,
): Promise<PublicListing[]> {
  const records = await prisma.accommodationListing.findMany({
    where: {
      status: "published",
      id: { not: listing.id },
      availability: { in: ["available", "limited", "unknown"] },
    },
    include: {
      images: { include: { media: true }, orderBy: { sortOrder: "asc" } },
    },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
    take: 12,
  });

  const mapped = records.map(mapListingToPublic);
  // Prioritize same propertyType or locationName
  mapped.sort((a, b) => {
    const scoreA =
      (a.propertyType === listing.propertyType ? 2 : 0) +
      (a.locationName.toLowerCase() === listing.locationName.toLowerCase() ? 1 : 0);
    const scoreB =
      (b.propertyType === listing.propertyType ? 2 : 0) +
      (b.locationName.toLowerCase() === listing.locationName.toLowerCase() ? 1 : 0);
    return scoreB - scoreA;
  });

  return mapped.slice(0, limit);
}

export async function getPublicFoodItems(options?: {
  featuredOnly?: boolean;
  limit?: number;
  category?: string;
  q?: string;
}): Promise<{ items: PublicFoodItem[]; categories: string[] }> {
  const records = await prisma.foodItem.findMany({
    where: { status: "published" },
    include: { imageMedia: true },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { name: "asc" }],
  });

  const mapped = records.map(mapFoodItemToPublic);
  const categories = Array.from(new Set(mapped.map((i) => i.category))).sort(
    (a, b) => a.localeCompare(b),
  );

  let filtered = mapped;
  if (options?.featuredOnly) {
    const featured = filtered.filter((i) => i.featured && i.availability !== "unavailable");
    filtered = featured.length > 0 ? featured : filtered.filter((i) => i.availability !== "unavailable");
  }
  if (options?.category && options.category !== "all") {
    filtered = filtered.filter(
      (i) => i.category.toLowerCase() === options.category!.toLowerCase(),
    );
  }
  if (options?.q && options.q.trim()) {
    const needle = options.q.trim().toLowerCase();
    filtered = filtered.filter((i) =>
      `${i.name} ${i.category} ${i.description}`.toLowerCase().includes(needle),
    );
  }
  if (options?.limit) {
    filtered = filtered.slice(0, options.limit);
  }

  return { items: filtered, categories };
}

export async function getPublicTestimonials(): Promise<PublicTestimonial[]> {
  const settings = await getPublicSiteSettings();
  if (!settings.testimonialsEnabled) {
    return [];
  }

  const records = await prisma.testimonial.findMany({
    where: { approved: true },
    include: { avatarMedia: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return records.map((t: Testimonial & { avatarMedia: MediaAsset | null }) => ({
    id: t.id,
    quote: t.quote,
    displayName: t.displayName,
    avatar: toPublicMedia(t.avatarMedia),
  }));
}
