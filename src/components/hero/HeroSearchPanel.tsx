"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Banknote, Home, MapPin, MessageCircle, Search } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import {
  PROPERTY_TYPES,
  PROPERTY_TYPE_LABELS,
  type PublicSiteSettings,
} from "@/lib/types";
import { buildAccommodationSearchMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export function HeroSearchPanel({
  settings,
}: {
  settings: PublicSiteSettings;
}) {
  const router = useRouter();
  const [area, setArea] = useState("");
  const [propertyType, setPropertyType] = useState("all");
  const [maxPrice, setMaxPrice] = useState("");

  const handleBrowse = (e: React.FormEvent) => {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (area.trim()) qs.set("q", area.trim());
    if (propertyType !== "all") qs.set("type", propertyType);
    if (maxPrice.trim() && Number(maxPrice) > 0) qs.set("maxPrice", maxPrice.trim());

    trackEvent(
      "search_submitted",
      { propertyType: propertyType === "all" ? undefined : propertyType },
      { analyticsEnabled: settings.analyticsEnabled },
    );

    const query = qs.toString();
    router.push(query ? `/stays?${query}` : "/stays");
  };

  const whatsappMessage = buildAccommodationSearchMessage({
    propertyType: propertyType === "all" ? undefined : propertyType,
    area,
    budget: maxPrice ? `up to ${Number(maxPrice).toLocaleString()} ${settings.currency}` : "",
  });

  const waHref = buildWhatsAppUrl(settings.whatsappNumber, whatsappMessage);

  return (
    <div className="mx-auto w-full max-w-5xl">
      {/* Floating Boutique Concierge Search Bar */}
      <form
        onSubmit={handleBrowse}
        className="shadow-pill rounded-[26px] border border-white/85 bg-surface/96 p-3 backdrop-blur-xl lg:rounded-full lg:p-2"
      >
        <div className="grid gap-2 lg:grid-cols-12 lg:items-center lg:gap-0">
          {/* Location */}
          <div className="flex items-center gap-3 rounded-2xl px-3 py-2 transition-colors hover:bg-canvas/70 lg:col-span-4 lg:rounded-full lg:border-r lg:border-border-subtle lg:px-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-violet ring-1 ring-violet/15">
              <MapPin className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <label
                htmlFor="hero-area"
                className="block text-[10px] font-bold uppercase tracking-[0.16em] text-muted"
              >
                Location
              </label>
              <input
                id="hero-area"
                list="service-areas-datalist"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="Douala, Yaoundé, Buea..."
                className="mt-0.5 w-full bg-transparent text-sm font-semibold text-ink placeholder:font-normal placeholder:text-muted/65 focus:outline-none"
              />
              {settings.serviceAreas.length > 0 && (
                <datalist id="service-areas-datalist">
                  {settings.serviceAreas.map((a) => (
                    <option key={a} value={a} />
                  ))}
                </datalist>
              )}
            </div>
          </div>

          {/* Property Type */}
          <div className="flex items-center gap-3 rounded-2xl px-3 py-2 transition-colors hover:bg-canvas/70 lg:col-span-3 lg:rounded-full lg:border-r lg:border-border-subtle lg:px-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-violet ring-1 ring-violet/15">
              <Home className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <label
                htmlFor="hero-type"
                className="block text-[10px] font-bold uppercase tracking-[0.16em] text-muted"
              >
                Property Type
              </label>
              <select
                id="hero-type"
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="mt-0.5 w-full cursor-pointer bg-transparent text-sm font-semibold text-ink focus:outline-none"
              >
                <option value="all">Any Type</option>
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {PROPERTY_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Max Budget in XAF */}
          <div className="flex items-center gap-3 rounded-2xl px-3 py-2 transition-colors hover:bg-canvas/70 lg:col-span-3 lg:rounded-full lg:px-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-violet ring-1 ring-violet/15">
              <Banknote className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <label
                htmlFor="hero-budget"
                className="block text-[10px] font-bold uppercase tracking-[0.16em] text-muted"
              >
                Max Budget ({settings.currency})
              </label>
              <select
                id="hero-budget"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="mt-0.5 w-full cursor-pointer bg-transparent text-sm font-semibold text-ink focus:outline-none"
              >
                <option value="">Any Budget</option>
                <option value="30000">Up to 30,000 {settings.currency}</option>
                <option value="50000">Up to 50,000 {settings.currency}</option>
                <option value="100000">Up to 100,000 {settings.currency}</option>
                <option value="200000">Up to 200,000 {settings.currency}</option>
              </select>
            </div>
          </div>

          {/* Search Pill Button */}
          <div className="px-1 pb-1 pt-1 lg:col-span-2 lg:p-1">
            <button
              type="submit"
              className="btn-violet-gradient flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold tracking-wide text-white transition-all duration-300 hover:-translate-y-0.5"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Search</span>
            </button>
          </div>
        </div>
      </form>

      {/* Subtle direct WhatsApp request strip beneath the search bar */}
      {waHref && (
        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="rounded-full border border-white/30 bg-black/35 px-4 py-1.5 font-medium text-indigo-50 shadow-xs backdrop-blur-md">
            Prefer personal concierge help?{" "}
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent(
                  "whatsapp_clicked",
                  { inquiryType: "accommodation" },
                  { analyticsEnabled: settings.analyticsEnabled },
                )
              }
              className="inline-flex items-center gap-1 font-semibold text-champagne underline decoration-champagne/50 underline-offset-2 transition-colors hover:text-white"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Send this request on WhatsApp
            </a>
          </span>
        </div>
      )}
    </div>
  );
}
