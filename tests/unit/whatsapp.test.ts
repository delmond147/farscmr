import { describe, expect, it } from "vitest";
import { formatMoney } from "@/lib/format";
import {
  buildAccommodationSearchMessage,
  buildFoodInquiryMessage,
  buildListingInquiryMessage,
  buildWhatsAppUrl,
  formatWhatsAppDisplay,
  isValidWhatsAppNumber,
  normalizeWhatsAppNumber,
} from "@/lib/whatsapp";

describe("WhatsApp number validation & URL building", () => {
  it("normalizes formatted international numbers to digits only", () => {
    expect(normalizeWhatsAppNumber("+237673428508")).toBe("237673428508");
    expect(isValidWhatsAppNumber("+237673428508")).toBe(true);
    expect(formatWhatsAppDisplay("237673428508")).toBe("+237673428508");
    expect(formatMoney(45000, "XAF", "en-CM")).toBe("45,000 XAF");
  });

  it("rejects empty, leading-zero, too-short, or non-numeric numbers", () => {
    expect(isValidWhatsAppNumber("")).toBe(false);
    expect(isValidWhatsAppNumber("07700900123")).toBe(false);
    expect(isValidWhatsAppNumber("12345")).toBe(false);
    expect(isValidWhatsAppNumber("not-a-number")).toBe(false);
    expect(buildWhatsAppUrl("invalid", "Hello")).toBeNull();
  });

  it("safely URL-encodes message content including special characters", () => {
    const url = buildWhatsAppUrl(
      "+1 555-010-0000",
      'Hello & welcome! Interested in "Suite #2" (100% clean)?',
    );
    expect(url).toBe(
      "https://wa.me/15550100000?text=Hello%20%26%20welcome!%20Interested%20in%20%22Suite%20%232%22%20(100%25%20clean)%3F",
    );
  });

  it("builds accommodation search messages with or without form fields", () => {
    const empty = buildAccommodationSearchMessage();
    expect(empty).toContain("looking for accommodation");

    const detailed = buildAccommodationSearchMessage({
      propertyType: "studio",
      area: "Harbor Quarter",
      dates: "10-14 May",
      budget: "USD 90",
      guests: 2,
    });
    expect(detailed).toContain("studio");
    expect(detailed).toContain("Harbor Quarter");
    expect(detailed).toContain("Dates: 10-14 May");
    expect(detailed).toContain("Budget: USD 90");
    expect(detailed).toContain("Guests: 2");
  });

  it("adapts listing inquiry copy when a listing is unavailable", () => {
    const availableMsg = buildListingInquiryMessage({
      title: "Sunlit Residence",
      url: "https://example.com/stays/sunlit",
      availability: "available",
      dates: "May 1-5",
      guests: 2,
    });
    expect(availableMsg).toContain("Sunlit Residence");
    expect(availableMsg).toContain("https://example.com/stays/sunlit");
    expect(availableMsg).toContain("confirm current availability");

    const unavailableMsg = buildListingInquiryMessage({
      title: "Penthouse Suite",
      url: "https://example.com/stays/penthouse",
      availability: "unavailable",
    });
    expect(unavailableMsg).toContain("currently marked unavailable");
    expect(unavailableMsg).toContain("similar available options");
  });

  it("respects configured food fulfillment options", () => {
    const pickupOnly = buildFoodInquiryMessage({
      itemName: "Spiced Rice",
      quantity: 2,
      fulfillment: "delivery", // unsupported when delivery is false
      fulfillmentOptions: { pickup: true, delivery: false },
    });
    expect(pickupOnly).toContain("Pickup preferred.");
    expect(pickupOnly).not.toContain("Delivery");

    const neither = buildFoodInquiryMessage({
      itemName: "Spiced Rice",
      quantity: 1,
      fulfillmentOptions: { pickup: false, delivery: false },
    });
    expect(neither).not.toContain("Pickup");
    expect(neither).not.toContain("Delivery");

    const unavailableFood = buildFoodInquiryMessage({
      itemName: "Weekend Tray",
      availability: "unavailable",
    });
    expect(unavailableFood).toContain("currently marked unavailable");
  });
});
