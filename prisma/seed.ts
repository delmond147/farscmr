/**
 * Initial database seed script for FastAndReliableServiceCameroon (FARScmr).
 * Testimonials are intentionally NOT seeded until genuine approved customer quotes are added.
 */
import { prisma } from "../src/lib/db";
import { hashPassword } from "../src/lib/auth";
import {
  DEFAULT_ABOUT_COPY,
  DEFAULT_FEES_POLICY_COPY,
  DEFAULT_HOW_IT_WORKS_STEPS,
  DEFAULT_PRIVACY_NOTICE_COPY,
  DEFAULT_TRUST_HIGHLIGHTS,
} from "../src/lib/data/public";

async function main() {
  // 1. Seed initial admin user (idempotent)
  const adminEmail = (process.env.ADMIN_SEED_EMAIL || "admin@example.local")
    .trim()
    .toLowerCase();
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || "ChangeMeDev123!";

  const existingAdmin = await prisma.adminUser.findUnique({
    where: { email: adminEmail },
  });
  if (!existingAdmin) {
    await prisma.adminUser.create({
      data: {
        email: adminEmail,
        name: "Site Administrator",
        passwordHash: hashPassword(adminPassword),
      },
    });
    console.log(`Seeded admin account: ${adminEmail}`);
  }

  // 2. Seed photorealistic media assets
  const mediaDefs = [
    {
      storageKey: "images/hero-villa.jpg",
      url: "/images/hero-villa.jpg",
      mimeType: "image/jpeg",
      sizeBytes: 240000,
      width: 1600,
      height: 900,
      altText: "Modern glass residence at golden-hour twilight with pool",
    },
    {
      storageKey: "images/stay-villa.jpg",
      url: "/images/stay-villa.jpg",
      mimeType: "image/jpeg",
      sizeBytes: 210000,
      width: 1200,
      height: 800,
      altText: "Modern sunlit white villa with wide glass balconies and courtyard pool",
    },
    {
      storageKey: "images/stay-apartment.jpg",
      url: "/images/stay-apartment.jpg",
      mimeType: "image/jpeg",
      sizeBytes: 195000,
      width: 1200,
      height: 800,
      altText: "Sunlit contemporary apartment living and dining room",
    },
    {
      storageKey: "images/stay-studio.jpg",
      url: "/images/stay-studio.jpg",
      mimeType: "image/jpeg",
      sizeBytes: 185000,
      width: 1200,
      height: 800,
      altText: "Bright minimalist studio apartment with oak accents and workspace",
    },
    {
      storageKey: "images/stay-hotel.jpg",
      url: "/images/stay-hotel.jpg",
      mimeType: "image/jpeg",
      sizeBytes: 190000,
      width: 1200,
      height: 800,
      altText: "Upscale boutique hotel suite bedroom with warm bedside lighting",
    },
    {
      storageKey: "images/stay-guesthouse.jpg",
      url: "/images/stay-guesthouse.jpg",
      mimeType: "image/jpeg",
      sizeBytes: 205000,
      width: 1200,
      height: 800,
      altText: "Tropical courtyard guest house with palm garden walkway",
    },
    {
      storageKey: "images/why-choose-living.jpg",
      url: "/images/why-choose-living.jpg",
      mimeType: "image/jpeg",
      sizeBytes: 215000,
      width: 1600,
      height: 900,
      altText: "Airy modern living room with floor-to-ceiling windows",
    },
    {
      storageKey: "images/food-rice-chicken.jpg",
      url: "/images/food-rice-chicken.jpg",
      mimeType: "image/jpeg",
      sizeBytes: 175000,
      width: 1000,
      height: 750,
      altText: "Spiced rice platter served with chargrilled chicken and golden plantains",
    },
    {
      storageKey: "images/food-grill-platter.jpg",
      url: "/images/food-grill-platter.jpg",
      mimeType: "image/jpeg",
      sizeBytes: 185000,
      width: 1000,
      height: 750,
      altText: "Sizzling chargrilled fish and meat sharing platter with fresh sides",
    },
    {
      storageKey: "images/food-bowl-skewers.jpg",
      url: "/images/food-bowl-skewers.jpg",
      mimeType: "image/jpeg",
      sizeBytes: 170000,
      width: 1000,
      height: 750,
      altText: "Rice and greens bowl with grilled beef skewers and freshly baked pastries",
    },
  ];

  const mediaByKey = new Map<string, string>();
  for (const def of mediaDefs) {
    const record = await prisma.mediaAsset.upsert({
      where: { storageKey: def.storageKey },
      update: { altText: def.altText, url: def.url },
      create: def,
    });
    mediaByKey.set(def.storageKey, record.id);
  }

  // 3. Seed SiteSettings for FastAndReliableServiceCameroon (FARScmr)
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {
      businessName: "FastAndReliableServiceCameroon (FARScmr)",
      tagline:
        "Personalized accommodation sourcing and freshly prepared meals across Cameroon, confirmed directly on WhatsApp.",
      whatsappNumber: "237673428508",
      phone: "+237 673 428 508",
      currency: "XAF",
      locale: "en-CM",
      timezone: "Africa/Douala",
      businessHours: "Daily, 08:00 – 20:00",
      heroHeadline: "Quality Stays & Fresh Meals Across Cameroon",
      heroSubheadline:
        "Skip the endless searching. We connect you with curated rooms, studios, apartments, hotels, and guest houses—and serve freshly prepared meals—all confirmed directly on WhatsApp.",
      heroPosterMediaId: mediaByKey.get("images/hero-villa.jpg") ?? null,
      serviceAreasJson: JSON.stringify(["Douala", "Yaoundé", "Buea", "Limbe"]),
      aboutCopy: DEFAULT_ABOUT_COPY,
      feesPolicyCopy: DEFAULT_FEES_POLICY_COPY,
      privacyNoticeCopy: DEFAULT_PRIVACY_NOTICE_COPY,
      seoTitle:
        "FastAndReliableServiceCameroon (FARScmr) — Accommodation Sourcing & Fresh Food",
      seoDescription:
        "Browse curated rooms, studios, apartments, hotels, guest houses, and freshly prepared food items in Cameroon with direct WhatsApp inquiries.",
    },
    create: {
      id: "default",
      businessName: "FastAndReliableServiceCameroon (FARScmr)",
      tagline:
        "Personalized accommodation sourcing and freshly prepared meals across Cameroon, confirmed directly on WhatsApp.",
      whatsappNumber: "237673428508",
      phone: "+237 673 428 508",
      email: null,
      serviceAreasJson: JSON.stringify(["Douala", "Yaoundé", "Buea", "Limbe"]),
      currency: "XAF",
      locale: "en-CM",
      timezone: "Africa/Douala",
      businessHours: "Daily, 08:00 – 20:00",
      socialLinksJson: JSON.stringify({}),
      heroHeadline: "Quality Stays & Fresh Meals Across Cameroon",
      heroSubheadline:
        "Skip the endless searching. We connect you with curated rooms, studios, apartments, hotels, and guest houses—and serve freshly prepared meals—all confirmed directly on WhatsApp.",
      heroCtaLabel: "Message Us on WhatsApp",
      heroPosterMediaId: mediaByKey.get("images/hero-villa.jpg") ?? null,
      heroVideoUrl: null,
      trustHighlightsJson: JSON.stringify(DEFAULT_TRUST_HIGHLIGHTS),
      howItWorksStepsJson: JSON.stringify(DEFAULT_HOW_IT_WORKS_STEPS),
      aboutCopy: DEFAULT_ABOUT_COPY,
      feesPolicyCopy: DEFAULT_FEES_POLICY_COPY,
      privacyNoticeCopy: DEFAULT_PRIVACY_NOTICE_COPY,
      foodFulfillmentOptionsJson: JSON.stringify({ pickup: true, delivery: true }),
      showUnavailableListings: false,
      testimonialsEnabled: false,
      analyticsEnabled: false,
      seoTitle:
        "FastAndReliableServiceCameroon (FARScmr) — Accommodation Sourcing & Fresh Food",
      seoDescription:
        "Browse curated rooms, studios, apartments, hotels, guest houses, and freshly prepared food items in Cameroon with direct WhatsApp inquiries.",
    },
  });

  // Remove legacy SVG placeholder rows and old "sample-*" slug rows if migrating from earlier seed
  await prisma.mediaAsset.deleteMany({
    where: { storageKey: { startsWith: "fixtures/" } },
  });
  await prisma.accommodationListing.deleteMany({
    where: { slug: { startsWith: "sample-" } },
  });
  await prisma.foodItem.deleteMany({
    where: { slug: { startsWith: "sample-" } },
  });

  // 4. Upsert accommodation listings
  const listings = [
    {
      slug: "sunlit-two-bedroom-residence",
      title: "Sunlit Two-Bedroom Residence",
      propertyType: "apartment",
      status: "published",
      availability: "available",
      featured: true,
      sortOrder: 1,
      locationName: "Douala — Bonapriso",
      privateAddress: "Bonapriso Residence, Unit 4B (Private — not public)",
      exposeExactAddress: false,
      priceAmount: 45000,
      priceCurrency: "XAF",
      priceUnit: "night",
      feesNote:
        "Indicative nightly rate. Confirm final stay pricing and any deposit on WhatsApp.",
      description:
        "A spacious furnished two-bedroom residence featuring bright open-plan dining, dependable Wi-Fi, air conditioning, and convenient access to shops and business districts in Bonapriso.",
      guestCapacity: 4,
      bedrooms: 2,
      bathrooms: 2,
      amenitiesJson: JSON.stringify([
        "Wi-Fi",
        "Air Conditioning",
        "Full Kitchen",
        "Workspace",
        "Washer",
      ]),
      houseNotesJson: JSON.stringify([
        "Confirm check-in window with the agent on WhatsApp",
        "No smoking indoors",
      ]),
      publishedAt: new Date(),
      mediaKeys: [
        "images/stay-villa.jpg",
        "images/stay-apartment.jpg",
        "images/why-choose-living.jpg",
      ],
    },
    {
      slug: "bastos-modern-studio",
      title: "Modern Arched-Window Studio",
      propertyType: "studio",
      status: "published",
      availability: "available",
      featured: true,
      sortOrder: 2,
      locationName: "Yaoundé — Bastos",
      privateAddress: "Bastos Quarter, Building 12 (Private — not public)",
      exposeExactAddress: false,
      priceAmount: 28000,
      priceCurrency: "XAF",
      priceUnit: "night",
      feesNote: "Weekly and extended-stay rates available on request.",
      description:
        "A calm, bright studio apartment ideal for solo travelers or couples visiting Yaoundé. Equipped with a modern kitchenette, comfortable bedding, and quiet neighborhood access.",
      guestCapacity: 2,
      bedrooms: 1,
      bathrooms: 1,
      amenitiesJson: JSON.stringify([
        "Wi-Fi",
        "Air Conditioning",
        "Kitchenette",
        "Smart TV",
      ]),
      houseNotesJson: JSON.stringify(["Quiet hours after 22:00"]),
      publishedAt: new Date(),
      mediaKeys: ["images/stay-apartment.jpg", "images/stay-studio.jpg"],
    },
    {
      slug: "akwa-executive-hotel-suite",
      title: "Executive Boutique Hotel Suite",
      propertyType: "hotel",
      status: "published",
      availability: "limited",
      featured: true,
      sortOrder: 3,
      locationName: "Douala — Akwa",
      privateAddress: null,
      exposeExactAddress: false,
      priceAmount: 55000,
      priceCurrency: "XAF",
      priceUnit: "night",
      feesNote:
        "Indicative nightly rate; confirm room tier and dates directly on WhatsApp.",
      description:
        "An upscale boutique hotel suite in central Akwa with daily housekeeping, reception desk assistance, air conditioning, and a dedicated workspace for business or leisure stays.",
      guestCapacity: 2,
      bedrooms: 1,
      bathrooms: 1,
      amenitiesJson: JSON.stringify([
        "Wi-Fi",
        "Air Conditioning",
        "Daily Housekeeping",
        "Parking",
      ]),
      houseNotesJson: JSON.stringify(["Valid ID requested at property check-in"]),
      publishedAt: new Date(),
      mediaKeys: ["images/stay-hotel.jpg", "images/why-choose-living.jpg"],
    },
    {
      slug: "limbe-courtyard-guest-house",
      title: "Courtyard Garden Guest House",
      propertyType: "guest_house",
      status: "published",
      availability: "unknown",
      featured: true,
      sortOrder: 4,
      locationName: "Limbe",
      privateAddress: null,
      exposeExactAddress: false,
      priceAmount: 160000,
      priceCurrency: "XAF",
      priceUnit: "week",
      feesNote: "Confirm current weekly availability directly with the agent.",
      description:
        "A serene tropical courtyard guest house in Limbe with shaded outdoor seating, private entryways, backup power, and generous space for families or small groups.",
      guestCapacity: 3,
      bedrooms: 2,
      bathrooms: 1,
      amenitiesJson: JSON.stringify([
        "Wi-Fi",
        "Garden Courtyard",
        "Parking",
        "Backup Power",
      ]),
      houseNotesJson: JSON.stringify([
        "Families welcome",
        "Confirm parking space ahead of arrival",
      ]),
      publishedAt: new Date(),
      mediaKeys: ["images/stay-guesthouse.jpg"],
    },
    {
      slug: "buea-bright-private-room",
      title: "Bright Private Room with Desk",
      propertyType: "room",
      status: "published",
      availability: "available",
      featured: false,
      sortOrder: 5,
      locationName: "Buea — Molyko",
      privateAddress: null,
      exposeExactAddress: false,
      priceAmount: 180000,
      priceCurrency: "XAF",
      priceUnit: "month",
      feesNote: "Utilities arrangement confirmed via WhatsApp.",
      description:
        "A clean, comfortable private room suited for visiting researchers, professionals, or extended stays in Molyko. Includes a desk, natural light, and shared kitchen access.",
      guestCapacity: 1,
      bedrooms: 1,
      bathrooms: 1,
      amenitiesJson: JSON.stringify([
        "Wi-Fi",
        "Workspace",
        "Shared Kitchen",
        "Washer",
      ]),
      houseNotesJson: JSON.stringify(["Minimum stay length confirmed on inquiry"]),
      publishedAt: new Date(),
      mediaKeys: ["images/stay-studio.jpg"],
    },
    {
      slug: "bonanjo-penthouse-terrace-suite",
      title: "Penthouse Terrace Suite",
      propertyType: "apartment",
      status: "published",
      availability: "unavailable",
      featured: false,
      sortOrder: 6,
      locationName: "Douala — Bonanjo",
      privateAddress: null,
      exposeExactAddress: false,
      priceAmount: null,
      priceCurrency: "XAF",
      priceUnit: "call_for_price",
      feesNote: null,
      description:
        "An expansive three-bedroom terrace residence in Bonanjo with full kitchen, private terrace seating, and panoramic city views. Message us for upcoming dates or similar available residences.",
      guestCapacity: 6,
      bedrooms: 3,
      bathrooms: 3,
      amenitiesJson: JSON.stringify([
        "Wi-Fi",
        "Terrace",
        "Air Conditioning",
        "Full Kitchen",
      ]),
      houseNotesJson: JSON.stringify([]),
      publishedAt: new Date(),
      mediaKeys: ["images/hero-villa.jpg"],
    },
    {
      slug: "draft-loft-listing",
      title: "Unpublished Loft Draft",
      propertyType: "studio",
      status: "draft",
      availability: "unknown",
      featured: false,
      sortOrder: 7,
      locationName: "Douala",
      privateAddress: "Private Draft Street 99",
      exposeExactAddress: false,
      priceAmount: 35000,
      priceCurrency: "XAF",
      priceUnit: "night",
      feesNote: null,
      description:
        "Draft listing kept private in the Admin CMS until published.",
      guestCapacity: 2,
      bedrooms: 1,
      bathrooms: 1,
      amenitiesJson: JSON.stringify(["Wi-Fi"]),
      houseNotesJson: JSON.stringify([]),
      publishedAt: null,
      mediaKeys: ["images/stay-studio.jpg"],
    },
  ];

  for (const item of listings) {
    const { mediaKeys, ...data } = item;
    const existing = await prisma.accommodationListing.findUnique({
      where: { slug: data.slug },
    });
    const record = existing
      ? await prisma.accommodationListing.update({
          where: { id: existing.id },
          data,
        })
      : await prisma.accommodationListing.create({ data });

    await prisma.listingImage.deleteMany({ where: { listingId: record.id } });
    for (let i = 0; i < mediaKeys.length; i++) {
      const mediaId = mediaByKey.get(mediaKeys[i]);
      if (mediaId) {
        await prisma.listingImage.create({
          data: {
            listingId: record.id,
            mediaId,
            sortOrder: i,
          },
        });
      }
    }
  }
  console.log(`Synced ${listings.length} accommodation listings.`);

  // 5. Upsert food menu items
  const foodItems = [
    {
      slug: "signature-spiced-rice-chicken",
      name: "Signature Spiced Rice & Grilled Chicken",
      status: "published",
      availability: "available",
      featured: true,
      category: "Main Dishes",
      description:
        "Aromatic seasoned jollof-style rice paired with herb-marinated grilled chicken, golden fried plantains, and crisp side greens.",
      priceAmount: 3500,
      priceCurrency: "XAF",
      portionSize: "Single generous plate (approx. 450g)",
      imageMediaId: mediaByKey.get("images/food-rice-chicken.jpg") ?? null,
      sortOrder: 1,
    },
    {
      slug: "flame-grilled-sharing-platter",
      name: "Flame-Grilled Platter for Two",
      status: "published",
      availability: "available",
      featured: true,
      category: "Grill & Platters",
      description:
        "Chargrilled fish and seasoned cuts served with roasted sides, fresh garnish, and house pepper sauce. Confirm spice preference on WhatsApp.",
      priceAmount: 8500,
      priceCurrency: "XAF",
      portionSize: "Serves 2",
      imageMediaId: mediaByKey.get("images/food-grill-platter.jpg") ?? null,
      sortOrder: 2,
    },
    {
      slug: "warm-harvest-rice-skewer-bowl",
      name: "Warm Rice, Greens & Beef Skewer Bowl",
      status: "published",
      availability: "limited",
      featured: true,
      category: "Bowls & Light Meals",
      description:
        "Freshly prepared seasoned rice with sautéed seasonal greens and tender chargrilled beef skewers. Prepared in limited daily batches.",
      priceAmount: 3000,
      priceCurrency: "XAF",
      portionSize: "Regular bowl",
      imageMediaId: mediaByKey.get("images/food-bowl-skewers.jpg") ?? null,
      sortOrder: 3,
    },
    {
      slug: "freshly-baked-savory-pastry-box",
      name: "Freshly Baked Savory Pastry Box",
      status: "published",
      availability: "available",
      featured: false,
      category: "Snacks & Sides",
      description:
        "Flaky golden hand-folded savory pastries baked fresh daily—ideal for travel snacks, office breaks, or group orders.",
      priceAmount: 2500,
      priceCurrency: "XAF",
      portionSize: "Box of 4 pieces",
      imageMediaId: mediaByKey.get("images/food-bowl-skewers.jpg") ?? null,
      sortOrder: 4,
    },
    {
      slug: "weekend-family-feast-tray",
      name: "Weekend Family Feast Tray",
      status: "published",
      availability: "unavailable",
      featured: false,
      category: "Grill & Platters",
      description:
        "Generous advance-order family tray with grilled selections, spiced rice, and sides. Message us on WhatsApp to book ahead for upcoming weekends.",
      priceAmount: null,
      priceCurrency: "XAF",
      portionSize: "Serves 4–6 (advance notice required)",
      imageMediaId: mediaByKey.get("images/food-grill-platter.jpg") ?? null,
      sortOrder: 5,
    },
  ];

  for (const food of foodItems) {
    await prisma.foodItem.upsert({
      where: { slug: food.slug },
      update: food,
      create: food,
    });
  }
  console.log(`Synced ${foodItems.length} food items.`);

  console.log("Seed complete (0 testimonials seeded by design).");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
