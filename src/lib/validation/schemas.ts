import { z } from "zod";
import {
  FOOD_AVAILABILITIES,
  LISTING_AVAILABILITIES,
  PRICE_UNITS,
  PROPERTY_TYPES,
  PUBLISH_STATUSES,
} from "../types";
import { isValidWhatsAppNumber, normalizeWhatsAppNumber } from "../whatsapp";

/**
 * Removes HTML tags and control characters from plain-text CMS fields to prevent XSS.
 */
export function sanitizePlainText(value: string): string {
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

export function slugify(input: string): string {
  const base = sanitizePlainText(input)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return base || "item";
}

export function parseLineList(raw: string): string[] {
  return raw
    .split(/\r?\n|,/)
    .map((item) => sanitizePlainText(item))
    .filter(Boolean);
}

const optionalNullablePositiveNumber = z
  .union([z.number(), z.string(), z.null(), z.undefined()])
  .transform((val) => {
    if (val === null || val === undefined || val === "") return null;
    const num = typeof val === "number" ? val : Number(val);
    return Number.isFinite(num) ? num : NaN;
  })
  .refine((val) => val === null || (!Number.isNaN(val) && val > 0), {
    message: "Must be a positive number",
  });

const optionalNullableNonNegativeInt = z
  .union([z.number(), z.string(), z.null(), z.undefined()])
  .transform((val) => {
    if (val === null || val === undefined || val === "") return null;
    const num = typeof val === "number" ? val : Number(val);
    return Number.isInteger(num) ? num : NaN;
  })
  .refine((val) => val === null || (!Number.isNaN(val) && val >= 0 && val <= 100), {
    message: "Must be a whole number between 0 and 100",
  });

const listingImageInputSchema = z.object({
  mediaId: z.string().min(1),
  altTextOverride: z
    .string()
    .max(200)
    .optional()
    .nullable()
    .transform((v) => (v ? sanitizePlainText(v) : null)),
  sortOrder: z.number().int().min(0).default(0),
});

export const listingInputSchema = z
  .object({
    title: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().min(2, "Title must be at least 2 characters").max(160)),
    slug: z
      .string()
      .optional()
      .transform((v) => (v ? slugify(v) : "")),
    propertyType: z.enum(PROPERTY_TYPES).default("apartment"),
    status: z.enum(PUBLISH_STATUSES).default("draft"),
    availability: z.enum(LISTING_AVAILABILITIES).default("unknown"),
    featured: z.boolean().default(false),
    sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
    locationName: z
      .string()
      .default("")
      .transform(sanitizePlainText)
      .pipe(z.string().max(160)),
    privateAddress: z
      .string()
      .optional()
      .nullable()
      .transform((v) => (v ? sanitizePlainText(v) : null)),
    exposeExactAddress: z.boolean().default(false),
    priceAmount: optionalNullablePositiveNumber,
    priceCurrency: z
      .string()
      .default("XAF")
      .transform((v) => sanitizePlainText(v).toUpperCase().slice(0, 6)),
    priceUnit: z.enum(PRICE_UNITS).default("night"),
    feesNote: z
      .string()
      .optional()
      .nullable()
      .transform((v) => (v ? sanitizePlainText(v).slice(0, 300) : null)),
    description: z
      .string()
      .default("")
      .transform(sanitizePlainText)
      .pipe(z.string().max(5000)),
    guestCapacity: optionalNullableNonNegativeInt,
    bedrooms: optionalNullableNonNegativeInt,
    bathrooms: optionalNullableNonNegativeInt,
    amenities: z
      .array(z.string().transform(sanitizePlainText))
      .default([])
      .transform((arr) => arr.filter(Boolean).slice(0, 40)),
    houseNotes: z
      .array(z.string().transform(sanitizePlainText))
      .default([])
      .transform((arr) => arr.filter(Boolean).slice(0, 30)),
    images: z.array(listingImageInputSchema).default([]),
  })
  .superRefine((data, ctx) => {
    if (data.status === "published") {
      if (!data.locationName || data.locationName.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["locationName"],
          message: "Location / area is required before publishing.",
        });
      }
      if (data.priceUnit !== "call_for_price" && data.priceAmount === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["priceAmount"],
          message:
            'Enter a positive price amount or select "Contact for price" before publishing.',
        });
      }
    }
  });

export type ListingInput = z.infer<typeof listingInputSchema>;

export const foodItemInputSchema = z
  .object({
    name: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().min(2, "Item name must be at least 2 characters").max(140)),
    slug: z
      .string()
      .optional()
      .transform((v) => (v ? slugify(v) : "")),
    status: z.enum(PUBLISH_STATUSES).default("draft"),
    availability: z.enum(FOOD_AVAILABILITIES).default("available"),
    featured: z.boolean().default(false),
    category: z
      .string()
      .default("Main Dishes")
      .transform(sanitizePlainText)
      .pipe(z.string().min(1, "Category is required").max(80)),
    description: z
      .string()
      .default("")
      .transform(sanitizePlainText)
      .pipe(z.string().max(2000)),
    priceAmount: optionalNullablePositiveNumber,
    priceCurrency: z
      .string()
      .default("XAF")
      .transform((v) => sanitizePlainText(v).toUpperCase().slice(0, 6)),
    portionSize: z
      .string()
      .optional()
      .nullable()
      .transform((v) => (v ? sanitizePlainText(v).slice(0, 100) : null)),
    imageMediaId: z
      .string()
      .optional()
      .nullable()
      .transform((v) => (v && v.trim() ? v.trim() : null)),
    sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  })
  .superRefine((data, ctx) => {
    if (data.status === "published" && !data.category) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["category"],
        message: "Category is required to publish a food item.",
      });
    }
  });

export type FoodItemInput = z.infer<typeof foodItemInputSchema>;

const optionalUrlSchema = z
  .string()
  .optional()
  .nullable()
  .transform((v) => (v ? v.trim() : ""))
  .refine(
    (v) =>
      v === "" ||
      v.startsWith("/") ||
      /^https?:\/\/[^\s]+$/i.test(v),
    { message: "Must be a valid http(s) URL or relative path" },
  );

export const siteSettingsInputSchema = z.object({
  businessName: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(2, "Business name is required").max(120)),
  tagline: z
    .string()
    .default("")
    .transform(sanitizePlainText)
    .pipe(z.string().max(260)),
  logoMediaId: z.string().optional().nullable(),
  whatsappNumber: z
    .string()
    .transform(normalizeWhatsAppNumber)
    .refine(isValidWhatsAppNumber, {
      message:
        "Enter a valid international WhatsApp number with country code (7–15 digits, no leading 0).",
    }),
  phone: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v ? sanitizePlainText(v).slice(0, 40) : null)),
  email: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v ? v.trim() : null))
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), {
      message: "Enter a valid email address",
    }),
  serviceAreas: z
    .array(z.string().transform(sanitizePlainText))
    .default([])
    .transform((arr) => arr.filter(Boolean).slice(0, 30)),
  currency: z
    .string()
    .default("XAF")
    .transform((v) => sanitizePlainText(v).toUpperCase())
    .pipe(z.string().min(3).max(6)),
  locale: z
    .string()
    .default("en-CM")
    .transform(sanitizePlainText)
    .pipe(z.string().min(2).max(20)),
  timezone: z
    .string()
    .default("Africa/Douala")
    .transform(sanitizePlainText)
    .pipe(z.string().min(2).max(60)),
  businessHours: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v ? sanitizePlainText(v).slice(0, 200) : null)),
  socialLinks: z
    .object({
      instagram: optionalUrlSchema,
      facebook: optionalUrlSchema,
      tiktok: optionalUrlSchema,
      x: optionalUrlSchema,
    })
    .default({}),
  heroHeadline: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(4, "Hero headline is required").max(160)),
  heroSubheadline: z
    .string()
    .default("")
    .transform(sanitizePlainText)
    .pipe(z.string().max(400)),
  heroCtaLabel: z
    .string()
    .default("Message Us on WhatsApp")
    .transform(sanitizePlainText)
    .pipe(z.string().min(2).max(60)),
  heroPosterMediaId: z.string().optional().nullable(),
  heroVideoUrl: optionalUrlSchema.transform((v) => v || null),
  trustHighlights: z
    .array(
      z.object({
        title: z.string().transform(sanitizePlainText).pipe(z.string().min(2).max(80)),
        description: z
          .string()
          .transform(sanitizePlainText)
          .pipe(z.string().min(2).max(240)),
      }),
    )
    .max(6)
    .default([]),
  howItWorksSteps: z
    .array(
      z.object({
        step: z.coerce.number().int().min(1).max(10),
        title: z.string().transform(sanitizePlainText).pipe(z.string().min(2).max(80)),
        description: z
          .string()
          .transform(sanitizePlainText)
          .pipe(z.string().min(2).max(280)),
      }),
    )
    .max(6)
    .default([]),
  aboutCopy: z
    .string()
    .default("")
    .transform(sanitizePlainText)
    .pipe(z.string().max(5000)),
  feesPolicyCopy: z
    .string()
    .default("")
    .transform(sanitizePlainText)
    .pipe(z.string().max(3000)),
  privacyNoticeCopy: z
    .string()
    .default("")
    .transform(sanitizePlainText)
    .pipe(z.string().max(6000)),
  foodFulfillmentOptions: z
    .object({
      pickup: z.boolean().default(true),
      delivery: z.boolean().default(true),
    })
    .default({ pickup: true, delivery: true }),
  showUnavailableListings: z.boolean().default(false),
  testimonialsEnabled: z.boolean().default(false),
  analyticsEnabled: z.boolean().default(false),
  seoTitle: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v ? sanitizePlainText(v).slice(0, 120) : null)),
  seoDescription: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v ? sanitizePlainText(v).slice(0, 300) : null)),
  ogImageMediaId: z.string().optional().nullable(),
});

export type SiteSettingsInput = z.infer<typeof siteSettingsInputSchema>;

export const testimonialInputSchema = z.object({
  quote: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(10, "Quote must be at least 10 characters").max(600)),
  displayName: z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(2, "Display name is required").max(80)),
  avatarMediaId: z.string().optional().nullable(),
  approved: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
});

export const loginInputSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
