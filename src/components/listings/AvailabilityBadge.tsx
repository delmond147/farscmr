import {
  FOOD_AVAILABILITY_LABELS,
  LISTING_AVAILABILITY_LABELS,
  type FoodAvailability,
  type ListingAvailability,
} from "@/lib/types";

export function AvailabilityBadge({
  availability,
  kind = "listing",
}: {
  availability: ListingAvailability | FoodAvailability;
  kind?: "listing" | "food";
}) {
  const label =
    kind === "food"
      ? FOOD_AVAILABILITY_LABELS[availability as FoodAvailability] ?? availability
      : LISTING_AVAILABILITY_LABELS[availability as ListingAvailability] ?? availability;

  const tone =
    availability === "available"
      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
      : availability === "limited"
        ? "border-amber-200 bg-champagne-soft text-[#8a652d]"
        : availability === "unavailable"
          ? "border-stone-300 bg-stone-100 text-stone-700"
          : "border-violet/20 bg-accent-soft text-violet";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] ${tone}`}
    >
      {label}
    </span>
  );
}
