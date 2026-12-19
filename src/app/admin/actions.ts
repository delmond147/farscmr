"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  checkRateLimit,
  clearRateLimit,
  createAdminSession,
  destroyAdminSession,
  requireAdminForMutation,
  verifyPassword,
} from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getStorageAdapter } from "@/lib/storage";
import {
  foodItemInputSchema,
  listingInputSchema,
  loginInputSchema,
  sanitizePlainText,
  siteSettingsInputSchema,
  slugify,
  testimonialInputSchema,
} from "@/lib/validation/schemas";
import { isValidWhatsAppNumber } from "@/lib/whatsapp";

export interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
  data?: T;
}

function revalidatePublicSite(extraPaths: string[] = []) {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/stays");
  revalidatePath("/food");
  revalidatePath("/about");
  revalidatePath("/contact");
  revalidatePath("/privacy");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin");
  revalidatePath("/admin/listings");
  revalidatePath("/admin/food");
  revalidatePath("/admin/media");
  revalidatePath("/admin/settings");
  revalidatePath("/admin/testimonials");
  for (const p of extraPaths) {
    revalidatePath(p);
  }
}

export async function loginAction(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = loginInputSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: "Please enter a valid email and password.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const email = parsed.data.email.toLowerCase();
  const limit = checkRateLimit(`login:${email}`, 8, 15 * 60 * 1000);
  if (!limit.allowed) {
    return {
      ok: false,
      error: `Too many sign-in attempts. Please wait ${limit.retryAfterSeconds} seconds and try again.`,
    };
  }

  const user = await prisma.adminUser.findUnique({ where: { email } });
  if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
    return {
      ok: false,
      error: "Invalid email or password.",
    };
  }

  clearRateLimit(`login:${email}`);
  await createAdminSession(user.id);
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await destroyAdminSession();
  redirect("/admin/login");
}

async function ensureUniqueListingSlug(baseSlug: string, excludeId?: string) {
  let candidate = slugify(baseSlug);
  let suffix = 1;
  while (true) {
    const existing = await prisma.accommodationListing.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === excludeId) {
      return candidate;
    }
    suffix += 1;
    candidate = `${slugify(baseSlug)}-${suffix}`;
  }
}

async function ensureUniqueFoodSlug(baseSlug: string, excludeId?: string) {
  let candidate = slugify(baseSlug);
  let suffix = 1;
  while (true) {
    const existing = await prisma.foodItem.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === excludeId) {
      return candidate;
    }
    suffix += 1;
    candidate = `${slugify(baseSlug)}-${suffix}`;
  }
}

export async function saveListingAction(payload: {
  id?: string;
  data: unknown;
}): Promise<ActionResult<{ id: string; slug: string }>> {
  try {
    await requireAdminForMutation();
  } catch {
    return { ok: false, error: "Session expired. Please sign in again." };
  }

  const parsed = listingInputSchema.safeParse(payload.data);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted validation errors before saving.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const input = parsed.data;

  // Publishing requires a valid business WhatsApp target (PRD §8 & §11)
  if (input.status === "published") {
    const settings = await prisma.siteSettings.findUnique({
      where: { id: "default" },
      select: { whatsappNumber: true },
    });
    if (!settings || !isValidWhatsAppNumber(settings.whatsappNumber)) {
      return {
        ok: false,
        error:
          "Cannot publish listing until a valid international WhatsApp number is configured in Site Settings.",
      };
    }
  }

  const existing = payload.id
    ? await prisma.accommodationListing.findUnique({ where: { id: payload.id } })
    : null;

  const slug = await ensureUniqueListingSlug(
    input.slug || input.title,
    existing?.id,
  );

  const now = new Date();
  const availabilityChanged =
    !existing || existing.availability !== input.availability;
  const becomingPublished =
    input.status === "published" && existing?.status !== "published";

  const recordData = {
    slug,
    title: input.title,
    propertyType: input.propertyType,
    status: input.status,
    availability: input.availability,
    featured: input.featured,
    sortOrder: input.sortOrder,
    locationName: input.locationName,
    privateAddress: input.privateAddress,
    exposeExactAddress: input.exposeExactAddress,
    priceAmount: input.priceUnit === "call_for_price" ? null : input.priceAmount,
    priceCurrency: input.priceCurrency,
    priceUnit: input.priceUnit,
    feesNote: input.feesNote,
    description: input.description,
    guestCapacity: input.guestCapacity,
    bedrooms: input.bedrooms,
    bathrooms: input.bathrooms,
    amenitiesJson: JSON.stringify(input.amenities),
    houseNotesJson: JSON.stringify(input.houseNotes),
    publishedAt: becomingPublished
      ? now
      : existing?.publishedAt ?? (input.status === "published" ? now : null),
    availabilityUpdatedAt: availabilityChanged
      ? now
      : existing?.availabilityUpdatedAt ?? now,
  };

  let savedId: string;
  if (existing) {
    await prisma.$transaction(async (tx) => {
      await tx.accommodationListing.update({
        where: { id: existing.id },
        data: recordData,
      });
      await tx.listingImage.deleteMany({ where: { listingId: existing.id } });
      if (input.images.length > 0) {
        await tx.listingImage.createMany({
          data: input.images.map((img, idx) => ({
            listingId: existing.id,
            mediaId: img.mediaId,
            altTextOverride: img.altTextOverride ?? null,
            sortOrder: idx,
          })),
        });
      }
      await tx.adminAuditLog.create({
        data: {
          action: becomingPublished ? "publish" : "update",
          entityType: "listing",
          entityId: existing.id,
          summary: `${becomingPublished ? "Published" : "Updated"} listing "${input.title}" (${input.status} / ${input.availability})`,
        },
      });
    });
    savedId = existing.id;
  } else {
    const created = await prisma.$transaction(async (tx) => {
      const createdListing = await tx.accommodationListing.create({
        data: recordData,
      });
      if (input.images.length > 0) {
        await tx.listingImage.createMany({
          data: input.images.map((img, idx) => ({
            listingId: createdListing.id,
            mediaId: img.mediaId,
            altTextOverride: img.altTextOverride ?? null,
            sortOrder: idx,
          })),
        });
      }
      await tx.adminAuditLog.create({
        data: {
          action: input.status === "published" ? "publish" : "create",
          entityType: "listing",
          entityId: createdListing.id,
          summary: `Created listing "${input.title}" (${input.status} / ${input.availability})`,
        },
      });
      return createdListing;
    });
    savedId = created.id;
  }

  revalidatePublicSite([
    `/stays/${slug}`,
    ...(existing && existing.slug !== slug ? [`/stays/${existing.slug}`] : []),
  ]);

  return { ok: true, data: { id: savedId, slug } };
}

export async function updateListingQuickAction(payload: {
  id: string;
  status?: "draft" | "published" | "archived";
  availability?: "available" | "limited" | "unavailable" | "unknown";
  featured?: boolean;
}): Promise<ActionResult> {
  try {
    await requireAdminForMutation();
  } catch {
    return { ok: false, error: "Unauthorized" };
  }

  const existing = await prisma.accommodationListing.findUnique({
    where: { id: payload.id },
  });
  if (!existing) {
    return { ok: false, error: "Listing not found." };
  }

  // Enforce publish rules when promoting to published
  if (payload.status === "published" && existing.status !== "published") {
    const settings = await prisma.siteSettings.findUnique({
      where: { id: "default" },
      select: { whatsappNumber: true },
    });
    if (!settings || !isValidWhatsAppNumber(settings.whatsappNumber)) {
      return {
        ok: false,
        error:
          "Configure a valid international WhatsApp number in Site Settings before publishing.",
      };
    }
    if (!existing.locationName || existing.locationName.trim().length < 2) {
      return {
        ok: false,
        error: "Edit the listing to add a location/area before publishing.",
      };
    }
    if (existing.priceUnit !== "call_for_price" && existing.priceAmount === null) {
      return {
        ok: false,
        error:
          'Edit the listing to set a price or choose "Contact for price" before publishing.',
      };
    }
  }

  const now = new Date();
  await prisma.accommodationListing.update({
    where: { id: existing.id },
    data: {
      ...(payload.status !== undefined ? { status: payload.status } : {}),
      ...(payload.status === "published" && !existing.publishedAt
        ? { publishedAt: now }
        : {}),
      ...(payload.availability !== undefined
        ? { availability: payload.availability, availabilityUpdatedAt: now }
        : {}),
      ...(payload.featured !== undefined ? { featured: payload.featured } : {}),
    },
  });

  await prisma.adminAuditLog.create({
    data: {
      action:
        payload.status === "archived"
          ? "archive"
          : payload.status === "published"
            ? "publish"
            : payload.availability !== undefined
              ? "availability_change"
              : "update",
      entityType: "listing",
      entityId: existing.id,
      summary: `Updated "${existing.title}" (${[
        payload.status ? `status: ${payload.status}` : null,
        payload.availability ? `availability: ${payload.availability}` : null,
        payload.featured !== undefined ? `featured: ${payload.featured}` : null,
      ]
        .filter(Boolean)
        .join(", ")})`,
    },
  });

  revalidatePublicSite([`/stays/${existing.slug}`]);
  return { ok: true };
}

export async function deleteListingPermanentAction(
  id: string,
): Promise<ActionResult> {
  try {
    await requireAdminForMutation();
  } catch {
    return { ok: false, error: "Unauthorized" };
  }

  const existing = await prisma.accommodationListing.findUnique({ where: { id } });
  if (!existing) return { ok: false, error: "Listing not found." };

  await prisma.accommodationListing.delete({ where: { id } });
  await prisma.adminAuditLog.create({
    data: {
      action: "delete",
      entityType: "listing",
      entityId: id,
      summary: `Permanently deleted listing "${existing.title}"`,
    },
  });

  revalidatePublicSite([`/stays/${existing.slug}`]);
  return { ok: true };
}

export async function saveFoodItemAction(payload: {
  id?: string;
  data: unknown;
}): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdminForMutation();
  } catch {
    return { ok: false, error: "Session expired. Please sign in again." };
  }

  const parsed = foodItemInputSchema.safeParse(payload.data);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted validation errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const input = parsed.data;
  const existing = payload.id
    ? await prisma.foodItem.findUnique({ where: { id: payload.id } })
    : null;

  const slug = await ensureUniqueFoodSlug(input.slug || input.name, existing?.id);

  const data = {
    slug,
    name: input.name,
    status: input.status,
    availability: input.availability,
    featured: input.featured,
    category: input.category,
    description: input.description,
    priceAmount: input.priceAmount,
    priceCurrency: input.priceCurrency,
    portionSize: input.portionSize,
    imageMediaId: input.imageMediaId,
    sortOrder: input.sortOrder,
  };

  let savedId: string;
  if (existing) {
    await prisma.foodItem.update({ where: { id: existing.id }, data });
    savedId = existing.id;
  } else {
    const created = await prisma.foodItem.create({ data });
    savedId = created.id;
  }

  await prisma.adminAuditLog.create({
    data: {
      action: existing ? "update" : "create",
      entityType: "food",
      entityId: savedId,
      summary: `${existing ? "Updated" : "Created"} food item "${input.name}" (${input.status} / ${input.availability})`,
    },
  });

  revalidatePublicSite();
  return { ok: true, data: { id: savedId } };
}

export async function updateFoodQuickAction(payload: {
  id: string;
  status?: "draft" | "published" | "archived";
  availability?: "available" | "limited" | "unavailable";
  featured?: boolean;
}): Promise<ActionResult> {
  try {
    await requireAdminForMutation();
  } catch {
    return { ok: false, error: "Unauthorized" };
  }

  const existing = await prisma.foodItem.findUnique({ where: { id: payload.id } });
  if (!existing) return { ok: false, error: "Food item not found." };

  await prisma.foodItem.update({
    where: { id: existing.id },
    data: {
      ...(payload.status !== undefined ? { status: payload.status } : {}),
      ...(payload.availability !== undefined
        ? { availability: payload.availability }
        : {}),
      ...(payload.featured !== undefined ? { featured: payload.featured } : {}),
    },
  });

  await prisma.adminAuditLog.create({
    data: {
      action: payload.status === "archived" ? "archive" : "update",
      entityType: "food",
      entityId: existing.id,
      summary: `Updated food item "${existing.name}"`,
    },
  });

  revalidatePublicSite();
  return { ok: true };
}

export async function deleteFoodPermanentAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminForMutation();
  } catch {
    return { ok: false, error: "Unauthorized" };
  }

  const existing = await prisma.foodItem.findUnique({ where: { id } });
  if (!existing) return { ok: false, error: "Food item not found." };

  await prisma.foodItem.delete({ where: { id } });
  await prisma.adminAuditLog.create({
    data: {
      action: "delete",
      entityType: "food",
      entityId: id,
      summary: `Deleted food item "${existing.name}"`,
    },
  });

  revalidatePublicSite();
  return { ok: true };
}

export async function updateMediaAltTextAction(
  id: string,
  altText: string,
): Promise<ActionResult> {
  try {
    await requireAdminForMutation();
  } catch {
    return { ok: false, error: "Unauthorized" };
  }

  const cleanAlt = sanitizePlainText(altText).slice(0, 200);
  await prisma.mediaAsset.update({
    where: { id },
    data: { altText: cleanAlt },
  });

  revalidatePublicSite();
  return { ok: true };
}

export async function deleteMediaAssetAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminForMutation();
  } catch {
    return { ok: false, error: "Unauthorized" };
  }

  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) return { ok: false, error: "Media asset not found." };

  // Never delete bundled fixture files from disk; only delete uploaded files via adapter
  if (
    !asset.storageKey.startsWith("fixtures/") &&
    !asset.storageKey.startsWith("images/")
  ) {
    const adapter = getStorageAdapter();
    await adapter.deleteFile(asset.storageKey);
  }

  await prisma.mediaAsset.delete({ where: { id } });
  await prisma.adminAuditLog.create({
    data: {
      action: "delete",
      entityType: "media",
      entityId: id,
      summary: `Removed media asset "${asset.storageKey}"`,
    },
  });

  revalidatePublicSite();
  return { ok: true };
}

export async function saveSiteSettingsAction(
  rawData: unknown,
): Promise<ActionResult> {
  try {
    await requireAdminForMutation();
  } catch {
    return { ok: false, error: "Session expired. Please sign in again." };
  }

  const parsed = siteSettingsInputSchema.safeParse(rawData);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted settings errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const input = parsed.data;
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {
      businessName: input.businessName,
      tagline: input.tagline,
      logoMediaId: input.logoMediaId || null,
      whatsappNumber: input.whatsappNumber,
      phone: input.phone,
      email: input.email,
      serviceAreasJson: JSON.stringify(input.serviceAreas),
      currency: input.currency,
      locale: input.locale,
      timezone: input.timezone,
      businessHours: input.businessHours,
      socialLinksJson: JSON.stringify(input.socialLinks),
      heroHeadline: input.heroHeadline,
      heroSubheadline: input.heroSubheadline,
      heroCtaLabel: input.heroCtaLabel,
      heroPosterMediaId: input.heroPosterMediaId || null,
      heroVideoUrl: input.heroVideoUrl,
      trustHighlightsJson: JSON.stringify(input.trustHighlights),
      howItWorksStepsJson: JSON.stringify(input.howItWorksSteps),
      aboutCopy: input.aboutCopy,
      feesPolicyCopy: input.feesPolicyCopy,
      privacyNoticeCopy: input.privacyNoticeCopy,
      foodFulfillmentOptionsJson: JSON.stringify(input.foodFulfillmentOptions),
      showUnavailableListings: input.showUnavailableListings,
      testimonialsEnabled: input.testimonialsEnabled,
      analyticsEnabled: input.analyticsEnabled,
      seoTitle: input.seoTitle,
      seoDescription: input.seoDescription,
      ogImageMediaId: input.ogImageMediaId || null,
    },
    create: {
      id: "default",
      businessName: input.businessName,
      tagline: input.tagline,
      logoMediaId: input.logoMediaId || null,
      whatsappNumber: input.whatsappNumber,
      phone: input.phone,
      email: input.email,
      serviceAreasJson: JSON.stringify(input.serviceAreas),
      currency: input.currency,
      locale: input.locale,
      timezone: input.timezone,
      businessHours: input.businessHours,
      socialLinksJson: JSON.stringify(input.socialLinks),
      heroHeadline: input.heroHeadline,
      heroSubheadline: input.heroSubheadline,
      heroCtaLabel: input.heroCtaLabel,
      heroPosterMediaId: input.heroPosterMediaId || null,
      heroVideoUrl: input.heroVideoUrl,
      trustHighlightsJson: JSON.stringify(input.trustHighlights),
      howItWorksStepsJson: JSON.stringify(input.howItWorksSteps),
      aboutCopy: input.aboutCopy,
      feesPolicyCopy: input.feesPolicyCopy,
      privacyNoticeCopy: input.privacyNoticeCopy,
      foodFulfillmentOptionsJson: JSON.stringify(input.foodFulfillmentOptions),
      showUnavailableListings: input.showUnavailableListings,
      testimonialsEnabled: input.testimonialsEnabled,
      analyticsEnabled: input.analyticsEnabled,
      seoTitle: input.seoTitle,
      seoDescription: input.seoDescription,
      ogImageMediaId: input.ogImageMediaId || null,
    },
  });

  await prisma.adminAuditLog.create({
    data: {
      action: "update",
      entityType: "settings",
      entityId: "default",
      summary: `Updated site settings (${input.businessName}, WhatsApp: +${input.whatsappNumber})`,
    },
  });

  revalidatePublicSite();
  return { ok: true };
}

export async function saveTestimonialAction(payload: {
  id?: string;
  data: unknown;
}): Promise<ActionResult> {
  try {
    await requireAdminForMutation();
  } catch {
    return { ok: false, error: "Unauthorized" };
  }

  const parsed = testimonialInputSchema.safeParse(payload.data);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = {
    quote: parsed.data.quote,
    displayName: parsed.data.displayName,
    avatarMediaId: parsed.data.avatarMediaId || null,
    approved: parsed.data.approved,
    sortOrder: parsed.data.sortOrder,
  };

  if (payload.id) {
    await prisma.testimonial.update({ where: { id: payload.id }, data });
  } else {
    await prisma.testimonial.create({ data });
  }

  revalidatePublicSite();
  return { ok: true };
}

export async function toggleTestimonialApprovalAction(
  id: string,
  approved: boolean,
): Promise<ActionResult> {
  try {
    await requireAdminForMutation();
  } catch {
    return { ok: false, error: "Unauthorized" };
  }
  await prisma.testimonial.update({ where: { id }, data: { approved } });
  revalidatePublicSite();
  return { ok: true };
}

export async function deleteTestimonialAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminForMutation();
  } catch {
    return { ok: false, error: "Unauthorized" };
  }
  await prisma.testimonial.delete({ where: { id } });
  revalidatePublicSite();
  return { ok: true };
}
