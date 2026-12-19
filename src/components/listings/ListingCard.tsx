import Link from "next/link";
import { ArrowUpRight, Bath, BedDouble, MapPin, MessageCircle, Users } from "lucide-react";
import { formatListingPrice, getPublicSiteUrl } from "@/lib/format";
import {
  PROPERTY_TYPE_LABELS,
  type PublicListing,
  type PublicSiteSettings,
} from "@/lib/types";
import { buildListingInquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export function ListingCard({
  listing,
  settings,
}: {
  listing: PublicListing;
  settings: PublicSiteSettings;
}) {
  const cover = listing.images[0] ?? {
    id: "fallback",
    url: "/images/stay-apartment.jpg",
    altText: listing.title,
    width: 1200,
    height: 800,
  };

  const price = formatListingPrice(
    listing.priceAmount,
    listing.priceCurrency || settings.currency,
    listing.priceUnit,
    settings.locale,
  );

  const detailUrl = `${getPublicSiteUrl()}/stays/${listing.slug}`;
  const inquiryMessage = buildListingInquiryMessage({
    title: listing.title,
    url: detailUrl,
    availability: listing.availability,
  });
  const waHref = buildWhatsAppUrl(settings.whatsappNumber, inquiryMessage);

  const badgeTone =
    listing.availability === "unavailable"
      ? "border-stone-300/60 bg-stone-900/70 text-stone-100"
      : listing.availability === "limited"
        ? "border-rose-200/50 bg-[#4c1d33]/80 text-rose-50"
        : listing.featured
          ? "border-champagne/60 bg-[#141136]/85 text-[#f6e3ba]"
          : "border-white/40 bg-white/90 text-ink";

  const badgeLabel =
    listing.availability === "unavailable"
      ? "Unavailable"
      : listing.availability === "limited"
        ? "Limited"
        : listing.featured
          ? "Featured Residence"
          : PROPERTY_TYPE_LABELS[listing.propertyType];

  const shortUnit =
    listing.priceUnit === "night"
      ? "/night"
      : listing.priceUnit === "week"
        ? "/week"
        : listing.priceUnit === "month"
          ? "/month"
          : listing.priceUnit === "stay"
            ? "/stay"
            : "";

  return (
    <article className="shadow-card group flex flex-col overflow-hidden rounded-[24px] border border-border-subtle bg-surface p-3 transition-all duration-300 hover:-translate-y-1 hover:border-violet/30 hover:shadow-card-hover">
      {/* Framed Architectural Photo */}
      <div className="relative overflow-hidden rounded-[18px] bg-canvas-warm aspect-[4/3]">
        <Link href={`/stays/${listing.slug}`} className="block h-full w-full">
          <img
            src={cover.url}
            alt={cover.altText || listing.title}
            width={cover.width ?? 1200}
            height={cover.height ?? 900}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0e0c26]/45 to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-90"
          />
        </Link>

        {/* Frosted status / featured pill top-left */}
        <span
          className={`pointer-events-none absolute left-3 top-3 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] shadow-xs backdrop-blur-md ${badgeTone}`}
        >
          {badgeLabel}
        </span>

        {/* Top-right circular WhatsApp quick concierge button */}
        {waHref && (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Inquire about ${listing.title} on WhatsApp`}
            title="Inquire on WhatsApp"
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/60 bg-surface/95 text-whatsapp shadow-sm backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-whatsapp hover:bg-whatsapp hover:text-white"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col px-2.5 pb-2 pt-4">
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-violet">
          <span>{PROPERTY_TYPE_LABELS[listing.propertyType]}</span>
        </div>

        <h3 className="mt-1 line-clamp-1 font-serif text-[22px] font-semibold leading-snug tracking-tight text-ink">
          <Link
            href={`/stays/${listing.slug}`}
            className="transition-colors hover:text-violet"
          >
            {listing.title}
          </Link>
        </h3>

        <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-champagne" aria-hidden="true" />
          <span className="truncate">{listing.locationName || "Area on request"}</span>
        </div>

        {/* Clean single-row property specs */}
        <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-border-subtle pb-3.5 text-xs font-medium text-muted">
          {listing.bedrooms !== null && (
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="h-3.5 w-3.5 text-violet/75" aria-hidden="true" />
              {listing.bedrooms} {listing.bedrooms === 1 ? "Bed" : "Beds"}
            </span>
          )}
          {listing.bathrooms !== null && (
            <span className="inline-flex items-center gap-1.5">
              <Bath className="h-3.5 w-3.5 text-violet/75" aria-hidden="true" />
              {listing.bathrooms} {listing.bathrooms === 1 ? "Bath" : "Baths"}
            </span>
          )}
          {listing.guestCapacity !== null && (
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-violet/75" aria-hidden="true" />
              {listing.guestCapacity} {listing.guestCapacity === 1 ? "Guest" : "Guests"}
            </span>
          )}
        </div>

        {/* Bottom tabular price + dark-velvet indigo View Details CTA */}
        <div className="mt-auto flex items-center justify-between gap-2 pt-3.5">
          <div className="min-w-0 leading-tight">
            <p className="tabular-nums text-base font-extrabold text-ink whitespace-nowrap">
              {price.primary}
            </p>
            {shortUnit && (
              <p className="text-[11px] font-medium text-muted">{shortUnit}</p>
            )}
          </div>

          <Link
            href={`/stays/${listing.slug}`}
            className="btn-indigo-luxury inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold tracking-wide text-white transition-all duration-300 group-hover:gap-2"
          >
            <span>View Details</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-85" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
