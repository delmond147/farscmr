import type { FoodFulfillmentOptions, ListingAvailability } from "./types";
import { PROPERTY_TYPE_LABELS, type PropertyType } from "./types";

/**
 * Strips spaces, +, hyphens, parentheses, and dots from a phone input
 * so the result contains only digits suitable for wa.me links.
 */
export function normalizeWhatsAppNumber(raw: string): string {
  return raw.replace(/[\s+\-().]/g, "").trim();
}

/**
 * Validates that a normalized WhatsApp number follows E.164 digit constraints:
 * 7 to 15 ASCII digits and does not begin with 0.
 */
export function isValidWhatsAppNumber(raw: string): boolean {
  const normalized = normalizeWhatsAppNumber(raw);
  return /^[1-9]\d{6,14}$/.test(normalized);
}

/**
 * Formats a digits-only international number for readable display in fallback dialogs.
 */
export function formatWhatsAppDisplay(raw: string): string {
  const normalized = normalizeWhatsAppNumber(raw);
  if (!normalized) return "";
  return `+${normalized}`;
}

/**
 * Builds a properly URL-encoded https://wa.me/<number>?text=<message> link.
 * Returns null if the configured business number is missing or invalid so callers
 * never render a broken wa.me link.
 */
export function buildWhatsAppUrl(rawNumber: string, message: string): string | null {
  const normalized = normalizeWhatsAppNumber(rawNumber);
  if (!isValidWhatsAppNumber(normalized)) {
    return null;
  }
  const trimmedMessage = message.trim();
  if (!trimmedMessage) {
    return `https://wa.me/${normalized}`;
  }
  return `https://wa.me/${normalized}?text=${encodeURIComponent(trimmedMessage)}`;
}

export interface AccommodationSearchInquiryInput {
  propertyType?: string;
  area?: string;
  dates?: string;
  budget?: string;
  guests?: string | number;
  notes?: string;
}

export function buildAccommodationSearchMessage(
  input: AccommodationSearchInquiryInput = {},
): string {
  const typeLabel =
    input.propertyType &&
    input.propertyType in PROPERTY_TYPE_LABELS
      ? PROPERTY_TYPE_LABELS[input.propertyType as PropertyType].toLowerCase()
      : input.propertyType?.trim() || "accommodation";

  const area = input.area?.trim();
  const dates = input.dates?.trim();
  const budget = input.budget?.trim();
  const guests =
    input.guests !== undefined && String(input.guests).trim() !== ""
      ? String(input.guests).trim()
      : "";
  const notes = input.notes?.trim();

  const parts: string[] = [];
  parts.push(
    area
      ? `Hello, I'm looking for a ${typeLabel} in ${area}.`
      : `Hello, I'm looking for ${typeLabel === "accommodation" ? "accommodation" : `a ${typeLabel}`}.`,
  );

  const details: string[] = [];
  if (dates) details.push(`Dates: ${dates}`);
  if (budget) details.push(`Budget: ${budget}`);
  if (guests) details.push(`Guests: ${guests}`);
  if (notes) details.push(`Notes: ${notes}`);

  if (details.length > 0) {
    parts.push(details.join(" | ") + ".");
  }

  parts.push("Can you help me find suitable available options?");
  return parts.join(" ");
}

export interface ListingInquiryInput {
  title: string;
  url: string;
  availability: ListingAvailability;
  dates?: string;
  guests?: string | number;
}

export function buildListingInquiryMessage(input: ListingInquiryInput): string {
  const title = input.title.trim();
  const url = input.url.trim();
  const dates = input.dates?.trim();
  const guests =
    input.guests !== undefined && String(input.guests).trim() !== ""
      ? String(input.guests).trim()
      : "";

  if (input.availability === "unavailable") {
    const base = `Hello, I saw "${title}" (${url}) is currently marked unavailable. Do you have similar available options`;
    const extras: string[] = [];
    if (dates) extras.push(`for ${dates}`);
    if (guests) extras.push(`for ${guests} guest(s)`);
    return extras.length > 0 ? `${base} ${extras.join(" ")}?` : `${base}?`;
  }

  const extras: string[] = [];
  if (dates) extras.push(`for ${dates}`);
  if (guests) extras.push(`for ${guests} guest(s)`);

  if (extras.length > 0) {
    return `Hello, I'm interested in "${title}" (${url}). Could you confirm current availability and details ${extras.join(" ")}?`;
  }

  return `Hello, I'm interested in "${title}" (${url}). Could you confirm current availability and details? Please let me know what dates and guest count info you need.`;
}

export interface FoodInquiryInput {
  itemName: string;
  availability?: "available" | "limited" | "unavailable";
  quantity?: string | number;
  fulfillment?: "pickup" | "delivery" | "";
  timing?: string;
  fulfillmentOptions?: FoodFulfillmentOptions;
}

export function buildFoodInquiryMessage(input: FoodInquiryInput): string {
  const itemName = input.itemName.trim();
  const qty =
    input.quantity !== undefined && String(input.quantity).trim() !== ""
      ? String(input.quantity).trim()
      : "";
  const timing = input.timing?.trim();
  const opts = input.fulfillmentOptions ?? { pickup: true, delivery: true };

  if (input.availability === "unavailable") {
    return `Hello, I noticed "${itemName}" is currently marked unavailable. When will it be available again, or what similar items do you have today?`;
  }

  const lines: string[] = [`Hello, I'm interested in ordering "${itemName}".`];
  if (qty) {
    lines.push(`Quantity: ${qty}.`);
  } else {
    lines.push("Please let me know available portions and pricing.");
  }

  const requestedFulfillment = input.fulfillment;
  if (requestedFulfillment === "pickup" && opts.pickup) {
    lines.push("Preferred fulfillment: Pickup.");
  } else if (requestedFulfillment === "delivery" && opts.delivery) {
    lines.push("Preferred fulfillment: Delivery.");
  } else if (opts.pickup && opts.delivery) {
    lines.push("Please let me know pickup or delivery options.");
  } else if (opts.pickup && !opts.delivery) {
    lines.push("Pickup preferred.");
  } else if (!opts.pickup && opts.delivery) {
    lines.push("Delivery preferred.");
  }

  if (timing) {
    lines.push(`Preferred timing: ${timing}.`);
  }

  lines.push("Please confirm availability and total cost.");
  return lines.join(" ");
}

export function buildGeneralInquiryMessage(topic?: string): string {
  if (topic?.trim()) {
    return `Hello, I have a question regarding ${topic.trim()}. Could you please assist?`;
  }
  return "Hello, I visited your website and would like assistance with accommodation or food inquiries.";
}
