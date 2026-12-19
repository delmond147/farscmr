export const PROPERTY_TYPES = [
  "room",
  "studio",
  "apartment",
  "hotel",
  "guest_house",
  "other",
] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  room: "Room",
  studio: "Studio",
  apartment: "Apartment",
  hotel: "Hotel",
  guest_house: "Guest House",
  other: "Other",
};

export const PUBLISH_STATUSES = ["draft", "published", "archived"] as const;
export type PublishStatus = (typeof PUBLISH_STATUSES)[number];

export const LISTING_AVAILABILITIES = [
  "available",
  "limited",
  "unavailable",
  "unknown",
] as const;
export type ListingAvailability = (typeof LISTING_AVAILABILITIES)[number];

export const LISTING_AVAILABILITY_LABELS: Record<ListingAvailability, string> = {
  available: "Available",
  limited: "Limited availability",
  unavailable: "Currently unavailable",
  unknown: "Confirm availability",
};

export const PRICE_UNITS = [
  "night",
  "week",
  "month",
  "stay",
  "call_for_price",
] as const;
export type PriceUnit = (typeof PRICE_UNITS)[number];

export const PRICE_UNIT_LABELS: Record<PriceUnit, string> = {
  night: "per night",
  week: "per week",
  month: "per month",
  stay: "per stay",
  call_for_price: "Contact for price",
};

export const FOOD_AVAILABILITIES = ["available", "limited", "unavailable"] as const;
export type FoodAvailability = (typeof FOOD_AVAILABILITIES)[number];

export const FOOD_AVAILABILITY_LABELS: Record<FoodAvailability, string> = {
  available: "Available",
  limited: "Limited portions",
  unavailable: "Currently unavailable",
};

export interface FoodFulfillmentOptions {
  pickup: boolean;
  delivery: boolean;
}

export interface SocialLinks {
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  x?: string;
}

export interface TrustHighlight {
  title: string;
  description: string;
}

export interface HowItWorksStep {
  step: number;
  title: string;
  description: string;
}

export interface PublicMedia {
  id: string;
  url: string;
  altText: string;
  width: number | null;
  height: number | null;
}

export interface PublicSiteSettings {
  businessName: string;
  tagline: string;
  logo: PublicMedia | null;
  whatsappNumber: string;
  phone: string | null;
  email: string | null;
  serviceAreas: string[];
  currency: string;
  locale: string;
  timezone: string;
  businessHours: string | null;
  socialLinks: SocialLinks;
  heroHeadline: string;
  heroSubheadline: string;
  heroCtaLabel: string;
  heroPoster: PublicMedia | null;
  heroVideoUrl: string | null;
  trustHighlights: TrustHighlight[];
  howItWorksSteps: HowItWorksStep[];
  aboutCopy: string;
  feesPolicyCopy: string;
  privacyNoticeCopy: string;
  foodFulfillmentOptions: FoodFulfillmentOptions;
  showUnavailableListings: boolean;
  testimonialsEnabled: boolean;
  analyticsEnabled: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImage: PublicMedia | null;
}

export interface PublicListing {
  id: string;
  slug: string;
  title: string;
  propertyType: PropertyType;
  status: PublishStatus;
  availability: ListingAvailability;
  featured: boolean;
  sortOrder: number;
  locationName: string;
  publicAddress: string | null; // Populated ONLY when exposeExactAddress === true
  priceAmount: number | null;
  priceCurrency: string;
  priceUnit: PriceUnit;
  feesNote: string | null;
  description: string;
  guestCapacity: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  amenities: string[];
  houseNotes: string[];
  images: PublicMedia[];
  publishedAt: string | null;
  availabilityUpdatedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicFoodItem {
  id: string;
  slug: string;
  name: string;
  status: PublishStatus;
  availability: FoodAvailability;
  featured: boolean;
  category: string;
  description: string;
  priceAmount: number | null;
  priceCurrency: string;
  portionSize: string | null;
  image: PublicMedia | null;
  sortOrder: number;
}

export interface PublicTestimonial {
  id: string;
  quote: string;
  displayName: string;
  avatar: PublicMedia | null;
}
