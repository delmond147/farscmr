"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, Search, UtensilsCrossed, X } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { formatMoney } from "@/lib/format";
import type { PublicFoodItem, PublicSiteSettings } from "@/lib/types";
import { buildFoodInquiryMessage } from "@/lib/whatsapp";
import { WhatsAppAction } from "../whatsapp/WhatsAppAction";

export function FoodMenuGrid({
  items,
  categories,
  settings,
  compact = false,
}: {
  items: PublicFoodItem[];
  categories: string[];
  settings: PublicSiteSettings;
  compact?: boolean;
}) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [activeItem, setActiveItem] = useState<PublicFoodItem | null>(null);
  const [quantity, setQuantity] = useState("1");
  const [fulfillment, setFulfillment] = useState<"pickup" | "delivery" | "">(() => {
    if (
      settings.foodFulfillmentOptions.delivery &&
      !settings.foodFulfillmentOptions.pickup
    ) {
      return "delivery";
    }
    if (
      settings.foodFulfillmentOptions.pickup &&
      !settings.foodFulfillmentOptions.delivery
    ) {
      return "pickup";
    }
    return "";
  });
  const [timing, setTiming] = useState("");

  const showControls = !compact && (items.length > 3 || categories.length > 1);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (selectedCategory !== "all" && item.category !== selectedCategory) {
        return false;
      }
      if (query.trim()) {
        const needle = query.trim().toLowerCase();
        return `${item.name} ${item.category} ${item.description}`
          .toLowerCase()
          .includes(needle);
      }
      return true;
    });
  }, [items, selectedCategory, query]);

  const openOrderSheet = (item: PublicFoodItem) => {
    setActiveItem(item);
    setQuantity("1");
    setTiming("");
    trackEvent(
      "food_item_viewed",
      { targetId: item.id, category: item.category },
      { analyticsEnabled: settings.analyticsEnabled },
    );
  };

  const supportsPickup = settings.foodFulfillmentOptions.pickup;
  const supportsDelivery = settings.foodFulfillmentOptions.delivery;

  return (
    <div className="space-y-6">
      {showControls && (
        <div className="shadow-card flex flex-col gap-3 rounded-2xl border border-border-subtle bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex flex-wrap gap-1.5"
            role="tablist"
            aria-label="Food categories"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "all"}
              onClick={() => setSelectedCategory("all")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                selectedCategory === "all"
                  ? "btn-indigo-luxury text-white"
                  : "bg-canvas text-ink hover:bg-accent-soft hover:text-violet"
              }`}
            >
              All ({items.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                  selectedCategory === cat
                    ? "btn-indigo-luxury text-white"
                    : "bg-canvas text-ink hover:bg-accent-soft hover:text-violet"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative sm:w-72">
            <label htmlFor="food-search" className="sr-only">
              Search menu items
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="food-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dishes..."
              className="w-full rounded-full border border-border-subtle bg-canvas py-2 pl-10 pr-4 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-violet/40 focus:bg-surface focus:outline-none"
            />
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="shadow-card rounded-3xl border border-border-subtle bg-surface p-10 text-center">
          <UtensilsCrossed
            className="mx-auto h-8 w-8 text-violet"
            aria-hidden="true"
          />
          <p className="mt-3 font-serif text-2xl font-semibold text-ink">
            No matching dishes found
          </p>
          <p className="mt-1.5 text-sm text-muted">
            Try clearing your filter or ask us directly on WhatsApp about today&apos;s
            available menu.
          </p>
        </div>
      ) : (
        <motion.div
          layout
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((item, idx) => {
              const img = item.image ?? {
                id: "food-fallback",
                url: "/images/food-rice-chicken.jpg",
                altText: item.name,
                width: 1000,
                height: 750,
              };

              const statusPill =
                item.availability === "unavailable"
                  ? "border-stone-300/60 bg-stone-900/75 text-stone-100"
                  : item.availability === "limited"
                    ? "border-rose-200/50 bg-[#4c1d33]/80 text-rose-50"
                    : "border-emerald-200/50 bg-[#0d3b2b]/80 text-emerald-50";

              return (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 20, scale: 0.98 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  viewport={{ once: true, amount: 0.12 }}
                  whileHover={{ y: -4 }}
                  transition={{
                    duration: 0.48,
                    delay: Math.min(idx * 0.06, 0.3),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="shadow-card group flex flex-col overflow-hidden rounded-[24px] border border-border-subtle bg-surface p-3 transition-colors duration-300 hover:border-violet/30 hover:shadow-card-hover"
                >
                <div className="relative overflow-hidden rounded-[18px] bg-canvas-warm aspect-[4/3]">
                  <img
                    src={img.url}
                    alt={img.altText || item.name}
                    width={img.width ?? 1000}
                    height={img.height ?? 750}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0e0c26]/35 to-transparent"
                  />
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <span className="rounded-full border border-white/50 bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-ink shadow-xs backdrop-blur-md">
                      {item.category}
                    </span>
                    <span
                      className={`rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] shadow-xs backdrop-blur-md ${statusPill}`}
                    >
                      {item.availability === "available"
                        ? "Available"
                        : item.availability === "limited"
                          ? "Limited"
                          : "Unavailable"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col px-2.5 pb-2 pt-4">
                  <h3 className="font-serif text-[22px] font-semibold leading-snug tracking-tight text-ink">
                    {item.name}
                  </h3>
                  {item.portionSize && (
                    <p className="mt-1 inline-flex w-fit rounded-full bg-champagne-soft px-2.5 py-0.5 text-[11px] font-semibold text-[#8a652d]">
                      {item.portionSize}
                    </p>
                  )}
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">
                    {item.description}
                  </p>

                  <div className="mt-auto pt-4">
                    <div className="flex items-center justify-between gap-3 border-t border-border-subtle pt-3.5">
                      <p className="tabular-nums text-base font-extrabold text-ink">
                        {item.priceAmount !== null
                          ? formatMoney(
                              item.priceAmount,
                              item.priceCurrency || settings.currency,
                              settings.locale,
                            )
                          : "Price on inquiry"}
                      </p>

                      <button
                        type="button"
                        onClick={() => openOrderSheet(item)}
                        className="btn-indigo-luxury inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold tracking-wide text-white transition-all duration-300"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        {item.availability === "unavailable"
                          ? "Ask Availability"
                          : "Order Now"}
                      </button>
                    </div>
                  </div>
                </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Per-item WhatsApp food inquiry modal */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e0c26]/65 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="food-order-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveItem(null);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className="w-full max-w-md rounded-3xl border border-border-subtle bg-surface p-6 shadow-2xl"
            >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-violet">
                  {activeItem.category}
                </p>
                <h2
                  id="food-order-title"
                  className="mt-1 font-serif text-2xl font-semibold text-ink"
                >
                  {activeItem.name}
                </h2>
                <p className="mt-1 tabular-nums text-xs font-semibold text-muted">
                  {activeItem.priceAmount !== null
                    ? formatMoney(
                        activeItem.priceAmount,
                        activeItem.priceCurrency || settings.currency,
                        settings.locale,
                      )
                    : "Price confirmed on WhatsApp"}
                  {activeItem.portionSize ? ` • ${activeItem.portionSize}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                aria-label="Close food inquiry dialog"
                className="rounded-full border border-border-subtle p-1.5 text-muted transition-colors hover:bg-canvas hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {activeItem.availability === "unavailable" ? (
              <p className="mt-4 rounded-2xl border border-border-subtle bg-canvas p-4 text-xs leading-relaxed text-ink">
                This item is currently marked unavailable. Message us on WhatsApp
                to ask when it will be ready next or see today&apos;s alternatives.
              </p>
            ) : (
              <div className="mt-5 space-y-3.5">
                <div>
                  <label
                    htmlFor="food-qty"
                    className="block text-xs font-semibold text-ink"
                  >
                    Quantity
                  </label>
                  <input
                    id="food-qty"
                    type="number"
                    min={1}
                    max={50}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink transition-colors focus:border-violet/40 focus:bg-surface focus:outline-none"
                  />
                </div>

                {(supportsPickup || supportsDelivery) && (
                  <fieldset>
                    <legend className="text-xs font-semibold text-ink">
                      Fulfillment preference{" "}
                      <span className="font-normal text-muted">(optional)</span>
                    </legend>
                    <div className="mt-1.5 flex gap-2">
                      {supportsPickup && (
                        <label
                          className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                            fulfillment === "pickup"
                              ? "border-violet bg-accent-soft text-accent"
                              : "border-border-subtle bg-canvas text-ink hover:bg-canvas-warm"
                          }`}
                        >
                          <input
                            type="radio"
                            name="fulfillment"
                            checked={fulfillment === "pickup"}
                            onChange={() => setFulfillment("pickup")}
                            className="accent-violet"
                          />
                          Pickup
                        </label>
                      )}
                      {supportsDelivery && (
                        <label
                          className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                            fulfillment === "delivery"
                              ? "border-violet bg-accent-soft text-accent"
                              : "border-border-subtle bg-canvas text-ink hover:bg-canvas-warm"
                          }`}
                        >
                          <input
                            type="radio"
                            name="fulfillment"
                            checked={fulfillment === "delivery"}
                            onChange={() => setFulfillment("delivery")}
                            className="accent-violet"
                          />
                          Delivery
                        </label>
                      )}
                    </div>
                  </fieldset>
                )}

                <div>
                  <label
                    htmlFor="food-timing"
                    className="block text-xs font-semibold text-ink"
                  >
                    Preferred time{" "}
                    <span className="font-normal text-muted">(optional)</span>
                  </label>
                  <input
                    id="food-timing"
                    value={timing}
                    onChange={(e) => setTiming(e.target.value)}
                    placeholder="e.g., Today around 18:30"
                    className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink transition-colors focus:border-violet/40 focus:bg-surface focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div className="mt-5">
              <WhatsAppAction
                whatsappNumber={settings.whatsappNumber}
                message={buildFoodInquiryMessage({
                  itemName: activeItem.name,
                  availability: activeItem.availability,
                  quantity,
                  fulfillment,
                  timing,
                  fulfillmentOptions: settings.foodFulfillmentOptions,
                })}
                label="Continue to WhatsApp"
                inquiryType="food"
                targetId={activeItem.id}
                analyticsEnabled={settings.analyticsEnabled}
                phone={settings.phone}
                email={settings.email}
                fullWidth
              />
            </div>

            <p className="mt-3 text-[11px] leading-relaxed text-muted">
              Order acceptance, final cost, and fulfillment timing are confirmed
              directly in WhatsApp.
            </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
