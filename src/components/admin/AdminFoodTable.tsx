"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Archive, Edit, RotateCcw, Star, Trash2 } from "lucide-react";
import {
  deleteFoodPermanentAction,
  updateFoodQuickAction,
} from "@/app/admin/actions";
import { formatMoney } from "@/lib/format";
import {
  FOOD_AVAILABILITIES,
  FOOD_AVAILABILITY_LABELS,
  type FoodAvailability,
  type PublishStatus,
} from "@/lib/types";

export interface AdminFoodRow {
  id: string;
  name: string;
  category: string;
  status: PublishStatus;
  availability: FoodAvailability;
  featured: boolean;
  priceAmount: number | null;
  priceCurrency: string;
  portionSize: string | null;
  imageUrl: string | null;
}

export function AdminFoodTable({
  items,
  locale,
}: {
  items: AdminFoodRow[];
  locale: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const runQuick = (payload: Parameters<typeof updateFoodQuickAction>[0]) => {
    startTransition(async () => {
      await updateFoodQuickAction(payload);
      router.refresh();
    });
  };

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-border-subtle bg-surface p-8 text-center text-sm text-muted">
        No food items yet. Add your first menu item above.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div
          key={item.id}
          className="shadow-card flex flex-col gap-4 rounded-[22px] border border-border-subtle bg-surface p-4 transition-all duration-200 hover:border-violet/25 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3.5 min-w-0">
            <img
              src={item.imageUrl || "/images/food-rice-chicken.jpg"}
              alt=""
              className="h-16 w-20 shrink-0 rounded-xl object-cover bg-stone-100"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase ${
                    item.status === "published"
                      ? "bg-emerald-100 text-emerald-900"
                      : item.status === "draft"
                        ? "bg-amber-100 text-amber-900"
                        : "bg-stone-200 text-stone-700"
                  }`}
                >
                  {item.status}
                </span>
                <span className="text-xs text-muted">{item.category}</span>
              </div>
              <Link
                href={`/admin/food/${item.id}`}
                className="mt-1 block truncate font-serif text-xl font-semibold text-ink hover:text-violet hover:underline"
              >
                {item.name}
              </Link>
              <p className="tabular-nums text-xs text-muted">
                {item.priceAmount !== null
                  ? formatMoney(item.priceAmount, item.priceCurrency, locale)
                  : "Price on inquiry"}
                {item.portionSize ? ` • ${item.portionSize}` : ""}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label={`Availability for ${item.name}`}
              disabled={pending}
              value={item.availability}
              onChange={(e) =>
                runQuick({
                  id: item.id,
                  availability: e.target.value as FoodAvailability,
                })
              }
              className="rounded-lg border border-border-subtle bg-canvas px-2.5 py-1.5 text-xs font-medium"
            >
              {FOOD_AVAILABILITIES.map((av) => (
                <option key={av} value={av}>
                  {FOOD_AVAILABILITY_LABELS[av]}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={pending}
              onClick={() => runQuick({ id: item.id, featured: !item.featured })}
              aria-label={item.featured ? "Unfeature item" : "Feature item"}
              className={`rounded-lg border p-1.5 ${
                item.featured
                  ? "border-amber-300 bg-amber-50 text-amber-700"
                  : "border-border-subtle bg-surface text-muted"
              }`}
            >
              <Star
                className="h-4 w-4"
                fill={item.featured ? "currentColor" : "none"}
              />
            </button>

            <Link
              href={`/admin/food/${item.id}`}
              className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-canvas"
            >
              <Edit className="h-3.5 w-3.5" />
              Edit
            </Link>

            {item.status !== "archived" ? (
              <button
                type="button"
                disabled={pending}
                aria-label={`Archive ${item.name}`}
                onClick={() => {
                  if (window.confirm(`Archive "${item.name}"?`)) {
                    runQuick({ id: item.id, status: "archived" });
                  }
                }}
                className="rounded-lg border border-border-subtle bg-surface p-1.5 text-muted hover:text-ink"
              >
                <Archive className="h-4 w-4" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={pending}
                  aria-label={`Restore ${item.name}`}
                  onClick={() => runQuick({ id: item.id, status: "draft" })}
                  className="rounded-lg border border-border-subtle bg-surface p-1.5 text-accent"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={pending}
                  aria-label={`Delete ${item.name}`}
                  onClick={() => {
                    if (window.confirm(`Permanently delete "${item.name}"?`)) {
                      startTransition(async () => {
                        await deleteFoodPermanentAction(item.id);
                        router.refresh();
                      });
                    }
                  }}
                  className="rounded-lg border border-red-200 bg-surface p-1.5 text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
