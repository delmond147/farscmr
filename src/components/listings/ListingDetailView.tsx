"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  CalendarClock,
  CheckCircle2,
  Info,
  MapPin,
  Users,
} from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { formatListingPrice, formatShortDate, getPublicSiteUrl } from "@/lib/format";
import {
  PROPERTY_TYPE_LABELS,
  type PublicListing,
  type PublicSiteSettings,
} from "@/lib/types";
import { buildListingInquiryMessage } from "@/lib/whatsapp";
import { AvailabilityBadge } from "./AvailabilityBadge";
import { ListingGallery } from "./ListingGallery";
import { WhatsAppAction } from "../whatsapp/WhatsAppAction";

export function ListingDetailView({
  listing,
  settings,
  isPreview = false,
}: {
  listing: PublicListing;
  settings: PublicSiteSettings;
  isPreview?: boolean;
}) {
  const [dates, setDates] = useState("");
  const [guests, setGuests] = useState("");

  useEffect(() => {
    if (isPreview) return;
    trackEvent(
      "listing_viewed",
      { targetId: listing.id, propertyType: listing.propertyType },
      { analyticsEnabled: settings.analyticsEnabled },
    );
  }, [isPreview, listing.id, listing.propertyType, settings.analyticsEnabled]);

  const price = formatListingPrice(
    listing.priceAmount,
    listing.priceCurrency || settings.currency,
    listing.priceUnit,
    settings.locale,
  );

  const canonicalUrl = `${getPublicSiteUrl()}/stays/${listing.slug}`;
  const inquiryMessage = buildListingInquiryMessage({
    title: listing.title,
    url: canonicalUrl,
    availability: listing.availability,
    dates,
    guests,
  });

  return (
    <div className="pb-24 lg:pb-12">
      {isPreview && (
        <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <strong>Admin Preview Mode:</strong> This listing is currently{" "}
          <span className="font-semibold uppercase">{listing.status}</span>.
          Visitors cannot see unpublished drafts.
        </div>
      )}

      <div className="mb-6">
        <Link
          href={isPreview ? `/admin/listings/${listing.id}` : "/stays"}
          className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface px-4 py-1.5 text-xs font-semibold text-muted shadow-xs transition-colors hover:border-violet/30 hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {isPreview ? "Back to listing editor" : "Back to all stays"}
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Main content column */}
        <div className="space-y-8 lg:col-span-8">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-violet/20 bg-accent-soft px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-violet">
                {PROPERTY_TYPE_LABELS[listing.propertyType]}
              </span>
              <AvailabilityBadge availability={listing.availability} />
            </div>

            <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
              {listing.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
              <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                <MapPin className="h-4 w-4 text-champagne" aria-hidden="true" />
                {listing.publicAddress
                  ? `${listing.publicAddress}, ${listing.locationName}`
                  : listing.locationName || "Location confirmed on inquiry"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="h-4 w-4 text-violet/80" aria-hidden="true" />
                Availability updated{" "}
                {formatShortDate(listing.availabilityUpdatedAt, settings.locale)}
              </span>
            </div>
          </div>

          <ListingGallery images={listing.images} title={listing.title} />

          {/* Key facts strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="shadow-card rounded-2xl border border-border-subtle bg-surface p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                Property Type
              </p>
              <p className="mt-1.5 font-semibold text-ink">
                {PROPERTY_TYPE_LABELS[listing.propertyType]}
              </p>
            </div>
            {listing.guestCapacity !== null && (
              <div className="shadow-card rounded-2xl border border-border-subtle bg-surface p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                  <Users className="h-3.5 w-3.5 text-violet" aria-hidden="true" /> Guests
                </p>
                <p className="mt-1.5 font-semibold text-ink">
                  Up to {listing.guestCapacity}
                </p>
              </div>
            )}
            {listing.bedrooms !== null && (
              <div className="shadow-card rounded-2xl border border-border-subtle bg-surface p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                  <BedDouble className="h-3.5 w-3.5 text-violet" aria-hidden="true" /> Bedrooms
                </p>
                <p className="mt-1.5 font-semibold text-ink">{listing.bedrooms}</p>
              </div>
            )}
            {listing.bathrooms !== null && (
              <div className="shadow-card rounded-2xl border border-border-subtle bg-surface p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                  <Bath className="h-3.5 w-3.5 text-violet" aria-hidden="true" /> Bathrooms
                </p>
                <p className="mt-1.5 font-semibold text-ink">{listing.bathrooms}</p>
              </div>
            )}
          </div>

          {/* Description */}
          <section
            aria-labelledby="about-stay-heading"
            className="shadow-card rounded-[24px] border border-border-subtle bg-surface p-6 sm:p-8"
          >
            <h2
              id="about-stay-heading"
              className="font-serif text-2xl font-semibold text-ink sm:text-3xl"
            >
              About this stay
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted sm:text-base">
              {listing.description ||
                "Contact the agent via WhatsApp for full details, photos, and viewing options."}
            </p>
          </section>

          {/* Amenities */}
          {listing.amenities.length > 0 && (
            <section aria-labelledby="amenities-heading">
              <h2
                id="amenities-heading"
                className="font-serif text-2xl font-semibold text-ink sm:text-3xl"
              >
                Amenities &amp; features
              </h2>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {listing.amenities.map((amenity) => (
                  <li
                    key={amenity}
                    className="shadow-card flex items-center gap-3 rounded-2xl border border-border-subtle bg-surface px-4 py-3.5 text-sm font-medium text-ink"
                  >
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-violet"
                      aria-hidden="true"
                    />
                    <span>{amenity}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* House notes */}
          {listing.houseNotes.length > 0 && (
            <section aria-labelledby="notes-heading">
              <h2
                id="notes-heading"
                className="font-serif text-2xl font-semibold text-ink sm:text-3xl"
              >
                House notes &amp; guidelines
              </h2>
              <ul className="shadow-card mt-4 space-y-2.5 rounded-[24px] border border-border-subtle bg-surface p-6 text-sm text-muted">
                {listing.houseNotes.map((note) => (
                  <li key={note} className="flex items-start gap-2.5">
                    <Info
                      className="mt-0.5 h-4 w-4 shrink-0 text-champagne"
                      aria-hidden="true"
                    />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Sticky WhatsApp Concierge Sidebar */}
        <aside className="lg:col-span-4">
          <div className="shadow-card sticky top-24 overflow-hidden rounded-[26px] border border-border-subtle bg-surface">
            <div
              aria-hidden="true"
              className="h-1 w-full bg-gradient-to-r from-accent via-violet to-champagne"
            />
            <div className="p-6">
              <div className="flex items-baseline justify-between gap-3">
                <div>
                  <p className="tabular-nums text-2xl font-extrabold text-ink">
                    {price.primary}
                  </p>
                  {price.secondary && (
                    <p className="text-sm font-medium text-muted">{price.secondary}</p>
                  )}
                </div>
                <AvailabilityBadge availability={listing.availability} />
              </div>

              {listing.feesNote && (
                <p className="mt-4 rounded-2xl border border-border-subtle bg-canvas p-3.5 text-xs leading-relaxed text-muted">
                  {listing.feesNote}
                </p>
              )}

              {listing.availability === "unavailable" && (
                <div className="mt-4 rounded-2xl border border-stone-300 bg-stone-100 p-3.5 text-xs leading-relaxed text-stone-800">
                  This listing is currently marked unavailable. You can still message
                  us on WhatsApp and we will share similar available options in{" "}
                  <strong>{listing.locationName || "this area"}</strong>.
                </div>
              )}

              <div className="mt-5 space-y-3.5">
                <div>
                  <label
                    htmlFor="detail-dates"
                    className="block text-xs font-semibold text-ink"
                  >
                    Preferred dates or duration{" "}
                    <span className="font-normal text-muted">(optional)</span>
                  </label>
                  <input
                    id="detail-dates"
                    type="text"
                    value={dates}
                    onChange={(e) => setDates(e.target.value)}
                    placeholder="e.g., 14–18 Jan or 1 month"
                    className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-violet/45 focus:bg-surface focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="detail-guests"
                    className="block text-xs font-semibold text-ink"
                  >
                    Number of guests{" "}
                    <span className="font-normal text-muted">(optional)</span>
                  </label>
                  <input
                    id="detail-guests"
                    type="number"
                    min={1}
                    max={50}
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    placeholder="e.g., 2"
                    className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-violet/45 focus:bg-surface focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-6">
                <WhatsAppAction
                  whatsappNumber={settings.whatsappNumber}
                  message={inquiryMessage}
                  label={
                    listing.availability === "unavailable"
                      ? "Ask for Similar Stays on WhatsApp"
                      : "Inquire About This Stay"
                  }
                  inquiryType="listing"
                  targetId={listing.id}
                  analyticsEnabled={settings.analyticsEnabled}
                  phone={settings.phone}
                  email={settings.email}
                  fullWidth
                />
              </div>

              <p className="mt-4 border-t border-border-subtle pt-4 text-xs leading-relaxed text-muted">
                Sending an inquiry does not reserve this property. Final availability,
                pricing, viewing, and booking details are confirmed directly with the
                agent on WhatsApp.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Persistent mobile sticky bottom CTA */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border-subtle bg-surface/92 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="tabular-nums truncate text-sm font-extrabold text-ink">
              {price.primary}
            </p>
            <p className="truncate text-xs text-muted">
              {price.secondary || listing.locationName}
            </p>
          </div>
          <WhatsAppAction
            whatsappNumber={settings.whatsappNumber}
            message={inquiryMessage}
            label={
              listing.availability === "unavailable" ? "Similar stays" : "Inquire"
            }
            inquiryType="listing"
            targetId={listing.id}
            analyticsEnabled={settings.analyticsEnabled}
            phone={settings.phone}
            email={settings.email}
            variant="compact"
            showDisclosure={false}
            showFallbackTrigger={false}
          />
        </div>
      </div>
    </div>
  );
}
