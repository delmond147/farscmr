"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Save, Upload } from "lucide-react";
import { saveFoodItemAction } from "@/app/admin/actions";
import {
  FOOD_AVAILABILITIES,
  FOOD_AVAILABILITY_LABELS,
  PUBLISH_STATUSES,
  type FoodAvailability,
  type PublishStatus,
} from "@/lib/types";
import type { MediaOption } from "./ListingForm";

export interface FoodFormInitial {
  id?: string;
  name: string;
  slug: string;
  status: PublishStatus;
  availability: FoodAvailability;
  featured: boolean;
  category: string;
  description: string;
  priceAmount: string;
  priceCurrency: string;
  portionSize: string;
  imageMediaId: string;
  imageUrl: string;
  sortOrder: number;
}

export function FoodForm({
  initial,
  mediaLibrary,
}: {
  initial: FoodFormInitial;
  mediaLibrary: MediaOption[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState<FoodFormInitial>(initial);
  const [library, setLibrary] = useState<MediaOption[]>(mediaLibrary);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const update = <K extends keyof FoodFormInitial>(
    key: K,
    val: FoodFormInitial[K],
  ) => setForm((prev) => ({ ...prev, [key]: val }));

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("altText", form.name || "Food item image");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");
      const media: MediaOption = json.media;
      setLibrary((prev) => [media, ...prev]);
      update("imageMediaId", media.id);
      update("imageUrl", media.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSavedBanner(null);

    startTransition(async () => {
      const res = await saveFoodItemAction({
        id: form.id,
        data: {
          name: form.name,
          slug: form.slug,
          status: form.status,
          availability: form.availability,
          featured: form.featured,
          category: form.category,
          description: form.description,
          priceAmount: form.priceAmount.trim() ? Number(form.priceAmount) : null,
          priceCurrency: form.priceCurrency || "XAF",
          portionSize: form.portionSize || null,
          imageMediaId: form.imageMediaId || null,
          sortOrder: form.sortOrder,
        },
      });

      if (!res.ok) {
        setError(res.error || "Unable to save food item.");
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
        return;
      }

      if (!form.id && res.data?.id) {
        router.push(`/admin/food/${res.data.id}`);
        router.refresh();
        return;
      }

      setSavedBanner("Food item saved.");
      router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          {error}
        </div>
      )}
      {savedBanner && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          {savedBanner}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="shadow-card space-y-5 rounded-[24px] border border-border-subtle bg-surface p-6 lg:col-span-8">
          <div>
            <label htmlFor="food-name" className="block text-sm font-medium text-ink">
              Item name <span className="text-red-700">*</span>
            </label>
            <input
              id="food-name"
              required
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
            />
            {fieldErrors.name && (
              <p className="mt-1 text-xs text-red-700">{fieldErrors.name[0]}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="food-category"
                className="block text-sm font-medium text-ink"
              >
                Category <span className="text-red-700">*</span>
              </label>
              <input
                id="food-category"
                required
                value={form.category}
                onChange={(e) => update("category", e.target.value)}
                placeholder="e.g., Main Dishes, Grill, Sides"
                className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="food-portion"
                className="block text-sm font-medium text-ink"
              >
                Portion / size <span className="text-xs text-muted">(optional)</span>
              </label>
              <input
                id="food-portion"
                value={form.portionSize}
                onChange={(e) => update("portionSize", e.target.value)}
                placeholder="e.g., Serves 1–2, 500g plate"
                className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="food-price"
                className="block text-sm font-medium text-ink"
              >
                Indicative price{" "}
                <span className="text-xs text-muted">(leave blank for inquiry)</span>
              </label>
              <input
                id="food-price"
                type="number"
                step="any"
                min={0}
                value={form.priceAmount}
                onChange={(e) => update("priceAmount", e.target.value)}
                className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
              />
              {fieldErrors.priceAmount && (
                <p className="mt-1 text-xs text-red-700">
                  {fieldErrors.priceAmount[0]}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="food-currency"
                className="block text-sm font-medium text-ink"
              >
                Currency
              </label>
              <input
                id="food-currency"
                value={form.priceCurrency}
                onChange={(e) => update("priceCurrency", e.target.value)}
                maxLength={6}
                className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm uppercase"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="food-desc"
              className="block text-sm font-medium text-ink"
            >
              Description
            </label>
            <textarea
              id="food-desc"
              rows={4}
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
            />
          </div>

          {/* Image picker */}
          <div className="space-y-3 border-t border-border-subtle pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-ink">Food photo</span>
              <div className="flex gap-2">
                <label className="btn-indigo-luxury inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white">
                  {uploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  Upload
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleUpload}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setPickerOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle bg-canvas px-3 py-1.5 text-xs font-semibold text-ink"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  Library
                </button>
              </div>
            </div>

            {form.imageUrl && (
              <div className="flex items-center gap-3">
                <img
                  src={form.imageUrl}
                  alt={form.name}
                  className="h-20 w-28 rounded-xl object-cover border border-border-subtle"
                />
                <button
                  type="button"
                  onClick={() => {
                    update("imageMediaId", "");
                    update("imageUrl", "");
                  }}
                  className="text-xs font-medium text-red-700 underline"
                >
                  Remove image
                </button>
              </div>
            )}

            {pickerOpen && (
              <div className="grid grid-cols-3 gap-2 rounded-xl border border-border-subtle bg-canvas p-3 sm:grid-cols-5">
                {library.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      update("imageMediaId", m.id);
                      update("imageUrl", m.url);
                      setPickerOpen(false);
                    }}
                    className="aspect-[4/3] overflow-hidden rounded-lg border border-border-subtle hover:border-accent"
                  >
                    <img
                      src={m.url}
                      alt={m.altText}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <aside className="shadow-card h-fit space-y-4 rounded-[24px] border border-border-subtle bg-surface p-6 lg:col-span-4">
          <div>
            <label htmlFor="food-status" className="block text-sm font-medium text-ink">
              Status
            </label>
            <select
              id="food-status"
              value={form.status}
              onChange={(e) => update("status", e.target.value as PublishStatus)}
              className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm capitalize"
            >
              {PUBLISH_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="food-availability"
              className="block text-sm font-medium text-ink"
            >
              Availability
            </label>
            <select
              id="food-availability"
              value={form.availability}
              onChange={(e) =>
                update("availability", e.target.value as FoodAvailability)
              }
              className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
            >
              {FOOD_AVAILABILITIES.map((av) => (
                <option key={av} value={av}>
                  {FOOD_AVAILABILITY_LABELS[av]}
                </option>
              ))}
            </select>
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => update("featured", e.target.checked)}
            />
            Highlight on Home page
          </label>

          <div>
            <label htmlFor="food-order" className="block text-sm font-medium text-ink">
              Sort order
            </label>
            <input
              id="food-order"
              type="number"
              min={0}
              value={form.sortOrder}
              onChange={(e) => update("sortOrder", Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={pending}
            className="btn-indigo-luxury flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {pending ? "Saving..." : "Save food item"}
          </button>
        </aside>
      </div>
    </form>
  );
}
