"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import {
  LISTING_AVAILABILITIES,
  LISTING_AVAILABILITY_LABELS,
  PROPERTY_TYPES,
  PROPERTY_TYPE_LABELS,
} from "@/lib/types";

export interface StaysFilterState {
  q: string;
  type: string;
  minPrice: string;
  maxPrice: string;
  guests: string;
  bedrooms: string;
  amenity: string;
  availability: string;
  sort: string;
}

const inputClass =
  "mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-sm text-ink transition-colors focus:border-violet/45 focus:bg-surface focus:outline-none";

export function StaysFilterBar({
  initial,
  availableAmenities,
  currency,
  analyticsEnabled,
  resultCount,
}: {
  initial: StaysFilterState;
  availableAmenities: string[];
  currency: string;
  analyticsEnabled: boolean;
  resultCount: number;
}) {
  const router = useRouter();
  const [filters, setFilters] = useState<StaysFilterState>(initial);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setFilters(initial);
  }, [initial]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const applyFilters = (next: StaysFilterState) => {
    const qs = new URLSearchParams();
    if (next.q.trim()) qs.set("q", next.q.trim());
    if (next.type && next.type !== "all") qs.set("type", next.type);
    if (next.minPrice.trim()) qs.set("minPrice", next.minPrice.trim());
    if (next.maxPrice.trim()) qs.set("maxPrice", next.maxPrice.trim());
    if (next.guests.trim()) qs.set("guests", next.guests.trim());
    if (next.bedrooms.trim()) qs.set("bedrooms", next.bedrooms.trim());
    if (next.amenity.trim()) qs.set("amenity", next.amenity.trim());
    if (next.availability && next.availability !== "all") {
      qs.set("availability", next.availability);
    }
    if (next.sort && next.sort !== "featured") qs.set("sort", next.sort);

    trackEvent(
      "search_submitted",
      {
        propertyType: next.type !== "all" ? next.type : undefined,
        resultCount,
      },
      { analyticsEnabled },
    );

    setDrawerOpen(false);
    const query = qs.toString();
    router.push(query ? `/stays?${query}` : "/stays");
  };

  const resetFilters = () => {
    const empty: StaysFilterState = {
      q: "",
      type: "all",
      minPrice: "",
      maxPrice: "",
      guests: "",
      bedrooms: "",
      amenity: "",
      availability: "all",
      sort: "featured",
    };
    setFilters(empty);
    setDrawerOpen(false);
    router.push("/stays");
  };

  const activeChips: { label: string; clear: () => void }[] = [];
  if (filters.q)
    activeChips.push({
      label: `Area: "${filters.q}"`,
      clear: () => applyFilters({ ...filters, q: "" }),
    });
  if (filters.type !== "all")
    activeChips.push({
      label: `Type: ${PROPERTY_TYPE_LABELS[filters.type as keyof typeof PROPERTY_TYPE_LABELS] ?? filters.type}`,
      clear: () => applyFilters({ ...filters, type: "all" }),
    });
  if (filters.minPrice)
    activeChips.push({
      label: `Min ${currency} ${filters.minPrice}`,
      clear: () => applyFilters({ ...filters, minPrice: "" }),
    });
  if (filters.maxPrice)
    activeChips.push({
      label: `Max ${currency} ${filters.maxPrice}`,
      clear: () => applyFilters({ ...filters, maxPrice: "" }),
    });
  if (filters.guests)
    activeChips.push({
      label: `${filters.guests}+ guests`,
      clear: () => applyFilters({ ...filters, guests: "" }),
    });
  if (filters.bedrooms)
    activeChips.push({
      label: `${filters.bedrooms}+ bedrooms`,
      clear: () => applyFilters({ ...filters, bedrooms: "" }),
    });
  if (filters.amenity)
    activeChips.push({
      label: filters.amenity,
      clear: () => applyFilters({ ...filters, amenity: "" }),
    });
  if (filters.availability !== "all")
    activeChips.push({
      label:
        LISTING_AVAILABILITY_LABELS[
          filters.availability as keyof typeof LISTING_AVAILABILITY_LABELS
        ] ?? filters.availability,
      clear: () => applyFilters({ ...filters, availability: "all" }),
    });

  const filterFields = (
    <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
      <div>
        <label htmlFor="f-type" className="block text-xs font-semibold text-ink">
          Accommodation type
        </label>
        <select
          id="f-type"
          value={filters.type}
          onChange={(e) => setFilters({ ...filters, type: e.target.value })}
          className={inputClass}
        >
          <option value="all">All property types</option>
          {PROPERTY_TYPES.map((t) => (
            <option key={t} value={t}>
              {PROPERTY_TYPE_LABELS[t]}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor="f-min" className="block text-xs font-semibold text-ink">
            Min ({currency})
          </label>
          <input
            id="f-min"
            type="number"
            min={0}
            value={filters.minPrice}
            onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
            placeholder="0"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="f-max" className="block text-xs font-semibold text-ink">
            Max ({currency})
          </label>
          <input
            id="f-max"
            type="number"
            min={0}
            value={filters.maxPrice}
            onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
            placeholder="Any"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label
            htmlFor="f-guests"
            className="block text-xs font-semibold text-ink"
          >
            Min guests
          </label>
          <input
            id="f-guests"
            type="number"
            min={1}
            max={50}
            value={filters.guests}
            onChange={(e) => setFilters({ ...filters, guests: e.target.value })}
            placeholder="Any"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="f-beds" className="block text-xs font-semibold text-ink">
            Min bedrooms
          </label>
          <input
            id="f-beds"
            type="number"
            min={1}
            max={20}
            value={filters.bedrooms}
            onChange={(e) => setFilters({ ...filters, bedrooms: e.target.value })}
            placeholder="Any"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label
            htmlFor="f-amenity"
            className="block text-xs font-semibold text-ink"
          >
            Amenity
          </label>
          <select
            id="f-amenity"
            value={filters.amenity}
            onChange={(e) => setFilters({ ...filters, amenity: e.target.value })}
            className={inputClass}
          >
            <option value="">Any amenity</option>
            {availableAmenities.map((am) => (
              <option key={am} value={am}>
                {am}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="f-av" className="block text-xs font-semibold text-ink">
            Availability
          </label>
          <select
            id="f-av"
            value={filters.availability}
            onChange={(e) =>
              setFilters({ ...filters, availability: e.target.value })
            }
            className={inputClass}
          >
            <option value="all">Default</option>
            {LISTING_AVAILABILITIES.map((av) => (
              <option key={av} value={av}>
                {LISTING_AVAILABILITY_LABELS[av]}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          applyFilters(filters);
        }}
        className="shadow-card rounded-[24px] border border-border-subtle bg-surface p-4 sm:p-5"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <label htmlFor="stays-search-q" className="sr-only">
              Search by location, area, or keyword
            </label>
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-violet"
              aria-hidden="true"
            />
            <input
              id="stays-search-q"
              value={filters.q}
              onChange={(e) => setFilters({ ...filters, q: e.target.value })}
              placeholder="Search area, neighborhood, or stay name..."
              className="w-full rounded-full border border-border-subtle bg-canvas py-2.5 pl-11 pr-4 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-violet/45 focus:bg-surface focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="stays-sort" className="sr-only">
              Sort listings
            </label>
            <select
              id="stays-sort"
              value={filters.sort}
              onChange={(e) => {
                const next = { ...filters, sort: e.target.value };
                setFilters(next);
                applyFilters(next);
              }}
              className="rounded-full border border-border-subtle bg-canvas px-4 py-2.5 text-sm font-medium text-ink transition-colors focus:border-violet/45 focus:bg-surface focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="recent">Recently Added</option>
            </select>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-canvas px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-accent-soft lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Filters
              {activeChips.length > 0 && (
                <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] text-white">
                  {activeChips.length}
                </span>
              )}
            </button>

            <button
              type="submit"
              className="btn-indigo-luxury rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-all"
            >
              Search
            </button>
          </div>
        </div>

        {/* Desktop expanded filter row */}
        <div className="mt-4 hidden border-t border-border-subtle pt-4 lg:block">
          {filterFields}
          <div className="mt-4 flex items-center justify-end gap-3">
            {activeChips.length > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition-colors hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset all filters
              </button>
            )}
            <button
              type="submit"
              className="rounded-full border border-violet/30 bg-accent-soft px-5 py-2 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-white"
            >
              Apply filters
            </button>
          </div>
        </div>
      </form>

      {/* Active filter summary & result count */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="font-semibold text-ink" role="status" aria-live="polite">
          Showing <span className="tabular-nums text-violet">{resultCount}</span>{" "}
          {resultCount === 1 ? "stay" : "stays"}
        </p>

        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={chip.clear}
                className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-3.5 py-1 text-xs font-medium text-ink shadow-xs transition-colors hover:border-violet/30 hover:bg-accent-soft"
              >
                <span>{chip.label}</span>
                <X className="h-3 w-3 text-muted" aria-hidden="true" />
              </button>
            ))}
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-violet underline underline-offset-2 hover:text-violet-dark"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Mobile filter drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-[#0e0c26]/65 backdrop-blur-md lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter accommodation listings"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="max-h-[85vh] w-full overflow-y-auto rounded-t-[28px] border-t border-border-subtle bg-surface p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-ink">
                Filter Stays
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
                className="rounded-full border border-border-subtle p-1.5 text-muted hover:bg-canvas"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {filterFields}

            <div className="mt-6 flex items-center gap-3 border-t border-border-subtle pt-4">
              <button
                type="button"
                onClick={resetFilters}
                className="flex-1 rounded-full border border-border-subtle bg-canvas px-4 py-3 text-sm font-semibold text-ink"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => applyFilters(filters)}
                className="btn-indigo-luxury flex-1 rounded-full px-4 py-3 text-sm font-semibold text-white"
              >
                Apply filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
