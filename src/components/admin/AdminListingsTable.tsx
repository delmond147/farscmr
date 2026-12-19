"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Archive, Edit, Eye, RotateCcw, Star, Trash2 } from "lucide-react";
import {
  deleteListingPermanentAction,
  updateListingQuickAction,
} from "@/app/admin/actions";
import { formatListingPrice } from "@/lib/format";
import {
  LISTING_AVAILABILITIES,
  LISTING_AVAILABILITY_LABELS,
  PROPERTY_TYPE_LABELS,
  type ListingAvailability,
  type PriceUnit,
  type PropertyType,
  type PublishStatus,
} from "@/lib/types";

export interface AdminListingRow {
  id: string;
  slug: string;
  title: string;
  propertyType: PropertyType;
  status: PublishStatus;
  availability: ListingAvailability;
  featured: boolean;
  locationName: string;
  priceAmount: number | null;
  priceCurrency: string;
  priceUnit: PriceUnit;
  coverUrl: string | null;
}

export function AdminListingsTable({
  listings,
  locale,
}: {
  listings: AdminListingRow[];
  locale: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [feedback, setFeedback] = useState<string | null>(null);

  const visible = listings.filter((item) =>
    statusFilter === "all" ? true : item.status === statusFilter,
  );

  const runQuick = (
    payload: Parameters<typeof updateListingQuickAction>[0],
  ) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateListingQuickAction(payload);
      if (!res.ok) {
        setFeedback(res.error || "Update failed.");
        return;
      }
      router.refresh();
    });
  };

  const handleArchive = (row: AdminListingRow) => {
    if (
      !window.confirm(
        `Archive "${row.title}"? It will be hidden from the public site and can be restored anytime.`,
      )
    ) {
      return;
    }
    runQuick({ id: row.id, status: "archived" });
  };

  const handlePermanentDelete = (row: AdminListingRow) => {
    if (
      !window.confirm(
        `Permanently delete "${row.title}"? This action cannot be undone.`,
      )
    ) {
      return;
    }
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteListingPermanentAction(row.id);
      if (!res.ok) setFeedback(res.error || "Delete failed.");
      else router.refresh();
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-border-subtle bg-surface p-1 shadow-xs">
          {["all", "published", "draft", "archived"].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition-all ${
                statusFilter === tab
                  ? "btn-indigo-luxury text-white"
                  : "text-muted hover:text-ink"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <p className="tabular-nums text-xs font-semibold text-muted">
          {visible.length} listing(s)
        </p>
      </div>

      {feedback && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          {feedback}
        </div>
      )}

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-border-subtle bg-surface p-8 text-center text-sm text-muted">
          No listings match this filter.
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((row) => {
            const price = formatListingPrice(
              row.priceAmount,
              row.priceCurrency,
              row.priceUnit,
              locale,
            );
            return (
              <div
                key={row.id}
                className="shadow-card flex flex-col gap-4 rounded-[22px] border border-border-subtle bg-surface p-4 transition-all duration-200 hover:border-violet/25 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <img
                    src={row.coverUrl || "/images/stay-apartment.jpg"}
                    alt=""
                    className="h-16 w-24 shrink-0 rounded-xl object-cover bg-stone-100"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase ${
                          row.status === "published"
                            ? "bg-emerald-100 text-emerald-900"
                            : row.status === "draft"
                              ? "bg-amber-100 text-amber-900"
                              : "bg-stone-200 text-stone-700"
                        }`}
                      >
                        {row.status}
                      </span>
                      <span className="text-xs text-muted">
                        {PROPERTY_TYPE_LABELS[row.propertyType]}
                      </span>
                      {row.locationName && (
                        <span className="text-xs text-muted">
                          • {row.locationName}
                        </span>
                      )}
                    </div>
                    <Link
                      href={`/admin/listings/${row.id}`}
                      className="mt-1 block truncate font-serif text-xl font-semibold text-ink hover:text-violet hover:underline"
                    >
                      {row.title}
                    </Link>
                    <p className="tabular-nums text-xs font-medium text-muted">
                      {price.primary} {price.secondary ?? ""}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="sr-only" htmlFor={`av-${row.id}`}>
                    Availability for {row.title}
                  </label>
                  <select
                    id={`av-${row.id}`}
                    disabled={pending}
                    value={row.availability}
                    onChange={(e) =>
                      runQuick({
                        id: row.id,
                        availability: e.target.value as ListingAvailability,
                      })
                    }
                    className="rounded-lg border border-border-subtle bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink"
                  >
                    {LISTING_AVAILABILITIES.map((av) => (
                      <option key={av} value={av}>
                        {LISTING_AVAILABILITY_LABELS[av]}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    disabled={pending}
                    onClick={() =>
                      runQuick({ id: row.id, featured: !row.featured })
                    }
                    title={row.featured ? "Remove from featured" : "Feature on home"}
                    aria-label={
                      row.featured
                        ? `Unfeature ${row.title}`
                        : `Feature ${row.title}`
                    }
                    className={`rounded-lg border p-1.5 ${
                      row.featured
                        ? "border-amber-300 bg-amber-50 text-amber-700"
                        : "border-border-subtle bg-surface text-muted hover:text-ink"
                    }`}
                  >
                    <Star
                      className="h-4 w-4"
                      fill={row.featured ? "currentColor" : "none"}
                    />
                  </button>

                  <Link
                    href={`/admin/listings/${row.id}/preview`}
                    aria-label={`Preview ${row.title}`}
                    className="rounded-lg border border-border-subtle bg-surface p-1.5 text-ink hover:bg-canvas"
                  >
                    <Eye className="h-4 w-4" />
                  </Link>

                  <Link
                    href={`/admin/listings/${row.id}`}
                    aria-label={`Edit ${row.title}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-canvas"
                  >
                    <Edit className="h-3.5 w-3.5" />
                    Edit
                  </Link>

                  {row.status !== "archived" ? (
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => handleArchive(row)}
                      aria-label={`Archive ${row.title}`}
                      className="rounded-lg border border-border-subtle bg-surface p-1.5 text-muted hover:bg-stone-100 hover:text-ink"
                    >
                      <Archive className="h-4 w-4" />
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => runQuick({ id: row.id, status: "draft" })}
                        aria-label={`Restore ${row.title} to draft`}
                        className="rounded-lg border border-border-subtle bg-surface p-1.5 text-accent hover:bg-accent-soft"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => handlePermanentDelete(row)}
                        aria-label={`Permanently delete ${row.title}`}
                        className="rounded-lg border border-red-200 bg-surface p-1.5 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
