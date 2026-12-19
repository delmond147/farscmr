import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import {
  getPublicListingBySlug,
  getPublicSiteSettings,
  getPublicTestimonials,
  searchPublicListings,
} from "@/lib/data/public";

describe("Public Data Access Layer (DTO projection & visibility rules)", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("loads configured Cameroon brand, XAF currency, and WhatsApp number", async () => {
    const settings = await getPublicSiteSettings();
    expect(settings.businessName).toBe("FastAndReliableServiceCameroon (FARScmr)");
    expect(settings.currency).toBe("XAF");
    expect(settings.whatsappNumber).toBe("237673428508");
  });

  it("excludes draft listings from public search and detail lookup", async () => {
    const { listings } = await searchPublicListings();
    expect(listings.some((l) => l.status !== "published")).toBe(false);

    const draftLookup = await getPublicListingBySlug("draft-loft-listing");
    expect(draftLookup).toBeNull();
  });

  it("hides unavailable listings from default search unless explicitly filtered", async () => {
    const defaultResult = await searchPublicListings();
    expect(
      defaultResult.listings.some(
        (l) => l.slug === "bonanjo-penthouse-terrace-suite",
      ),
    ).toBe(false);

    const explicitUnavailable = await searchPublicListings({
      availability: "unavailable",
    });
    expect(
      explicitUnavailable.listings.some(
        (l) => l.slug === "bonanjo-penthouse-terrace-suite",
      ),
    ).toBe(true);
  });

  it("never exposes privateAddress unless exposeExactAddress is enabled", async () => {
    const listing = await getPublicListingBySlug(
      "sunlit-two-bedroom-residence",
    );
    expect(listing).not.toBeNull();
    expect(listing?.publicAddress).toBeNull();
    expect("privateAddress" in (listing as unknown as Record<string, unknown>)).toBe(
      false,
    );
  });

  it("returns no testimonials while testimonials are disabled in settings", async () => {
    const testimonials = await getPublicTestimonials();
    expect(testimonials).toEqual([]);
  });
});
