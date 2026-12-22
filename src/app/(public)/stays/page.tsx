import type { Metadata } from "next";
import {
  getPublicSiteSettings,
  searchPublicListings,
  type ListingSearchParams,
} from "@/lib/data/public";
import { buildAccommodationSearchMessage } from "@/lib/whatsapp";
import { ListingCard } from "@/components/listings/ListingCard";
import {
  StaysFilterBar,
  type StaysFilterState,
} from "@/components/listings/StaysFilterBar";
import { WhatsAppAction } from "@/components/whatsapp/WhatsAppAction";
import {
  Reveal,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Accommodation Listings",
  description:
    "Search and filter available rooms, studios, apartments, hotels, and guest houses and inquire directly via WhatsApp.",
  alternates: { canonical: "/stays" },
};

function parseNum(v: string | string[] | undefined): number | undefined {
  if (typeof v !== "string" || !v.trim()) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

function firstStr(v: string | string[] | undefined, fallback = ""): string {
  return typeof v === "string" ? v : fallback;
}

export default async function StaysPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const sortRaw = firstStr(sp.sort, "featured");
  const sort: ListingSearchParams["sort"] =
    sortRaw === "price_asc" ||
    sortRaw === "price_desc" ||
    sortRaw === "recent"
      ? sortRaw
      : "featured";

  const filterState: StaysFilterState = {
    q: firstStr(sp.q),
    type: firstStr(sp.type, "all"),
    minPrice: firstStr(sp.minPrice),
    maxPrice: firstStr(sp.maxPrice),
    guests: firstStr(sp.guests),
    bedrooms: firstStr(sp.bedrooms),
    amenity: firstStr(sp.amenity),
    availability: firstStr(sp.availability, "all"),
    sort,
  };

  const [settings, { listings, availableAmenities }] = await Promise.all([
    getPublicSiteSettings(),
    searchPublicListings({
      q: filterState.q || undefined,
      type: filterState.type,
      minPrice: parseNum(sp.minPrice),
      maxPrice: parseNum(sp.maxPrice),
      guests: parseNum(sp.guests),
      bedrooms: parseNum(sp.bedrooms),
      amenity: filterState.amenity || undefined,
      availability: filterState.availability,
      sort,
    }),
  ]);

  const customInquiryMessage = buildAccommodationSearchMessage({
    area: filterState.q,
    propertyType: filterState.type === "all" ? undefined : filterState.type,
    budget: filterState.maxPrice
      ? `up to ${settings.currency} ${filterState.maxPrice}`
      : undefined,
    guests: filterState.guests,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Reveal trigger="mount" className="max-w-3xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-violet">
          Stays Catalogue
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          Accommodation Listings
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
          Browse rooms, studios, apartments, hotels, and guest houses. Final
          availability, viewings, and rates are confirmed directly with the agent on
          WhatsApp.
        </p>
      </Reveal>

      <Reveal trigger="mount" delay={0.1} className="mt-8">
        <StaysFilterBar
          initial={filterState}
          availableAmenities={availableAmenities}
          currency={settings.currency}
          analyticsEnabled={settings.analyticsEnabled}
          resultCount={listings.length}
        />
      </Reveal>

      {listings.length === 0 ? (
        <div className="shadow-card mt-8 rounded-[26px] border border-border-subtle bg-surface p-10 text-center">
          <h2 className="font-serif text-3xl font-semibold text-ink">
            No listings matched your exact filters
          </h2>
          <p className="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-muted">
            We frequently source off-catalogue rooms, apartments, and guest houses
            on request. Send your search criteria directly on WhatsApp and we will
            check current availability for you.
          </p>
          <div className="mt-6 flex justify-center">
            <WhatsAppAction
              whatsappNumber={settings.whatsappNumber}
              message={customInquiryMessage}
              label="Send Search Request on WhatsApp"
              inquiryType="accommodation"
              analyticsEnabled={settings.analyticsEnabled}
              phone={settings.phone}
              email={settings.email}
            />
          </div>
        </div>
      ) : (
        <StaggerGroup className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => (
            <StaggerItem key={listing.id} className="h-full">
              <ListingCard listing={listing} settings={settings} />
            </StaggerItem>
          ))}
        </StaggerGroup>
      )}
    </div>
  );
}
