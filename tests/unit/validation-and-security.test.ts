import { describe, expect, it } from "vitest";
import { sanitizeAnalyticsPayload } from "@/lib/analytics";
import { checkRateLimit, clearRateLimit, hashPassword, verifyPassword } from "@/lib/auth";
import { inspectImageBuffer } from "@/lib/storage/image-utils";
import { isSafeStorageKey } from "@/lib/storage";
import {
  listingInputSchema,
  sanitizePlainText,
  siteSettingsInputSchema,
} from "@/lib/validation/schemas";

describe("Validation schemas & sanitization", () => {
  it("allows saving a draft listing without location or price", () => {
    const result = listingInputSchema.safeParse({
      title: "Draft Studio",
      status: "draft",
      locationName: "",
      priceAmount: null,
      priceUnit: "night",
    });
    expect(result.success).toBe(true);
  });

  it("blocks publishing a listing without location or positive price unless call_for_price", () => {
    const missingBoth = listingInputSchema.safeParse({
      title: "Incomplete Apartment",
      status: "published",
      locationName: "",
      priceAmount: null,
      priceUnit: "night",
    });
    expect(missingBoth.success).toBe(false);

    const callForPriceOk = listingInputSchema.safeParse({
      title: "Executive Suite",
      status: "published",
      locationName: "Central District",
      priceAmount: null,
      priceUnit: "call_for_price",
    });
    expect(callForPriceOk.success).toBe(true);

    const negativePrice = listingInputSchema.safeParse({
      title: "Bad Price Stay",
      status: "published",
      locationName: "Central District",
      priceAmount: -50,
      priceUnit: "night",
    });
    expect(negativePrice.success).toBe(false);
  });

  it("strips HTML tags from plain text fields", () => {
    expect(sanitizePlainText("<script>alert(1)</script>Clean <b>Title</b>")).toBe(
      "alert(1)Clean Title",
    );
  });

  it("validates site settings WhatsApp number strictly", () => {
    const bad = siteSettingsInputSchema.safeParse({
      businessName: "Test Brand",
      whatsappNumber: "000",
      heroHeadline: "Find your stay",
    });
    expect(bad.success).toBe(false);

    const good = siteSettingsInputSchema.safeParse({
      businessName: "Test Brand",
      whatsappNumber: "+234 801 234 5678",
      heroHeadline: "Find your stay",
    });
    expect(good.success).toBe(true);
    if (good.success) {
      expect(good.data.whatsappNumber).toBe("2348012345678");
    }
  });
});

describe("Storage, image inspection & analytics privacy guardrails", () => {
  it("blocks path traversal storage keys", () => {
    expect(isSafeStorageKey("cms/1234-abcd.png")).toBe(true);
    expect(isSafeStorageKey("../.env")).toBe(false);
    expect(isSafeStorageKey("/etc/passwd")).toBe(false);
    expect(isSafeStorageKey("cms/../../secret.txt")).toBe(false);
    expect(isSafeStorageKey("C:\\Windows\\win.ini")).toBe(false);
  });

  it("detects PNG magic bytes and extracts width/height, rejecting non-images", () => {
    // Minimal 24-byte PNG header with width=320, height=240
    const pngHeader = Buffer.alloc(24);
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(pngHeader, 0);
    pngHeader.writeUInt32BE(320, 16);
    pngHeader.writeUInt32BE(240, 20);

    const detected = inspectImageBuffer(pngHeader);
    expect(detected).toEqual({
      mimeType: "image/png",
      extension: "png",
      width: 320,
      height: 240,
    });

    expect(inspectImageBuffer(Buffer.from("<html>not an image</html>"))).toBeNull();
  });

  it("strips message contents, phone numbers, and PII from analytics payloads", () => {
    const clean = sanitizeAnalyticsPayload({
      inquiryType: "listing",
      targetId: "listing-123",
      messageText: "Hi my phone is 555-1234 and I live at 10 Main St",
      email: "visitor@example.com",
      preciseLocation: { lat: 6.5, lng: 3.3 },
    });
    expect(clean).toEqual({
      inquiryType: "listing",
      targetId: "listing-123",
    });
    expect("messageText" in clean).toBe(false);
    expect("email" in clean).toBe(false);
  });

  it("hashes and verifies admin passwords and enforces rate limiting", () => {
    const hash = hashPassword("StrongPass123!");
    expect(verifyPassword("StrongPass123!", hash)).toBe(true);
    expect(verifyPassword("WrongPass", hash)).toBe(false);

    const key = "test-rate-limit";
    clearRateLimit(key);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(false);
    clearRateLimit(key);
  });
});
