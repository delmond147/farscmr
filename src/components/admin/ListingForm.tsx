"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  ImagePlus,
  Loader2,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { saveListingAction } from "@/app/admin/actions";
import {
  LISTING_AVAILABILITIES,
  LISTING_AVAILABILITY_LABELS,
  PRICE_UNITS,
  PRICE_UNIT_LABELS,
  PROPERTY_TYPES,
  PROPERTY_TYPE_LABELS,
  PUBLISH_STATUSES,
  type ListingAvailability,
  type PriceUnit,
  type PropertyType,
  type PublishStatus,
} from "@/lib/types";

export interface MediaOption {
  id: string;
  url: string;
  altText: string;
  width: number | null;
  height: number | null;
}

export interface ListingImageDraft {
  mediaId: string;
  url: string;
  altTextOverride: string;
}

export interface ListingFormInitialData {
  id?: string;
  title: string;
  slug: string;
  propertyType: PropertyType;
  status: PublishStatus;
  availability: ListingAvailability;
  featured: boolean;
  sortOrder: number;
  locationName: string;
  privateAddress: string;
  exposeExactAddress: boolean;
  priceAmount: string;
  priceCurrency: string;
  priceUnit: PriceUnit;
  feesNote: string;
  description: string;
  guestCapacity: string;
  bedrooms: string;
  bathrooms: string;
  amenitiesText: string;
  houseNotesText: string;
  images: ListingImageDraft[];
}

export function ListingForm({
  initial,
  mediaLibrary,
}: {
  initial: ListingFormInitialData;
  mediaLibrary: MediaOption[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState<ListingFormInitialData>(initial);
  const [library, setLibrary] = useState<MediaOption[]>(mediaLibrary);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const updateField = <K extends keyof ListingFormInitialData>(
    key: K,
    value: ListingFormInitialData[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("altText", form.title ? `${form.title} photo` : "");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Upload failed");
      }
      const media: MediaOption = json.media;
      setLibrary((prev) => [media, ...prev]);
      setForm((prev) => ({
        ...prev,
        images: [
          ...prev.images,
          {
            mediaId: media.id,
            url: media.url,
            altTextOverride: media.altText || "",
          },
        ],
      }));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= form.images.length) return;
    const next = [...form.images];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    updateField("images", next);
  };

  const removeImage = (index: number) => {
    updateField(
      "images",
      form.images.filter((_, idx) => idx !== index),
    );
  };

  const handleSubmit = (overrideStatus?: PublishStatus) => {
    setError(null);
    setFieldErrors({});
    setSavedBanner(null);

    const statusToSave = overrideStatus ?? form.status;

    const payload = {
      title: form.title,
      slug: form.slug,
      propertyType: form.propertyType,
      status: statusToSave,
      availability: form.availability,
      featured: form.featured,
      sortOrder: form.sortOrder,
      locationName: form.locationName,
      privateAddress: form.privateAddress || null,
      exposeExactAddress: form.exposeExactAddress,
      priceAmount:
        form.priceUnit === "call_for_price" || !form.priceAmount.trim()
          ? null
          : Number(form.priceAmount),
      priceCurrency: form.priceCurrency || "XAF",
      priceUnit: form.priceUnit,
      feesNote: form.feesNote || null,
      description: form.description,
      guestCapacity: form.guestCapacity.trim()
        ? Number(form.guestCapacity)
        : null,
      bedrooms: form.bedrooms.trim() ? Number(form.bedrooms) : null,
      bathrooms: form.bathrooms.trim() ? Number(form.bathrooms) : null,
      amenities: form.amenitiesText
        .split(/\r?\n|,/)
        .map((s) => s.trim())
        .filter(Boolean),
      houseNotes: form.houseNotesText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      images: form.images.map((img, idx) => ({
        mediaId: img.mediaId,
        altTextOverride: img.altTextOverride || null,
        sortOrder: idx,
      })),
    };

    startTransition(async () => {
      const result = await saveListingAction({ id: form.id, data: payload });
      if (!result.ok) {
        setError(result.error || "Unable to save listing.");
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
        return;
      }

      if (result.data) {
        updateField("status", statusToSave);
        updateField("slug", result.data.slug);
        if (!form.id) {
          router.push(`/admin/listings/${result.data.id}`);
          router.refresh();
          return;
        }
      }

      setSavedBanner(
        statusToSave === "published"
          ? "Listing saved and published to the public site."
          : "Listing draft saved.",
      );
      router.refresh();
    });
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit();
      }}
      className="space-y-8"
    >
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
        {/* Left main fields */}
        <div className="space-y-6 lg:col-span-8">
          <section className="shadow-card space-y-4 rounded-[24px] border border-border-subtle bg-surface p-6">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Core Details
            </h2>

            <div>
              <label htmlFor="title" className="block text-sm font-medium text-ink">
                Listing title <span className="text-red-700">*</span>
              </label>
              <input
                id="title"
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                required
                placeholder="e.g., Sunlit Two-Bedroom Apartment near Harbor"
                className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
              />
              {fieldErrors.title && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.title[0]}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="propertyType"
                  className="block text-sm font-medium text-ink"
                >
                  Property type
                </label>
                <select
                  id="propertyType"
                  value={form.propertyType}
                  onChange={(e) =>
                    updateField("propertyType", e.target.value as PropertyType)
                  }
                  className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
                >
                  {PROPERTY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {PROPERTY_TYPE_LABELS[type]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="locationName"
                  className="block text-sm font-medium text-ink"
                >
                  Location / Area (public){" "}
                  <span className="text-xs font-normal text-muted">
                    (required to publish)
                  </span>
                </label>
                <input
                  id="locationName"
                  value={form.locationName}
                  onChange={(e) => updateField("locationName", e.target.value)}
                  placeholder="e.g., Central District"
                  className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
                />
                {fieldErrors.locationName && (
                  <p className="mt-1 text-xs text-red-700">
                    {fieldErrors.locationName[0]}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="slug"
                  className="block text-sm font-medium text-ink"
                >
                  URL slug{" "}
                  <span className="text-xs font-normal text-muted">
                    (auto-generated if blank)
                  </span>
                </label>
                <input
                  id="slug"
                  value={form.slug}
                  onChange={(e) => updateField("slug", e.target.value)}
                  placeholder="sunlit-two-bedroom-apartment"
                  className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 font-mono text-xs"
                />
              </div>
              <div>
                <label
                  htmlFor="privateAddress"
                  className="block text-sm font-medium text-ink"
                >
                  Private exact address{" "}
                  <span className="text-xs font-normal text-muted">
                    (hidden by default)
                  </span>
                </label>
                <input
                  id="privateAddress"
                  value={form.privateAddress}
                  onChange={(e) => updateField("privateAddress", e.target.value)}
                  placeholder="Internal reference only"
                  className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
                />
                <label className="mt-2 inline-flex items-center gap-2 text-xs text-muted">
                  <input
                    type="checkbox"
                    checked={form.exposeExactAddress}
                    onChange={(e) =>
                      updateField("exposeExactAddress", e.target.checked)
                    }
                    className="rounded border-border-subtle"
                  />
                  Explicitly display exact address publicly (only if owner approved)
                </label>
              </div>
            </div>

            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-ink"
              >
                Description
              </label>
              <textarea
                id="description"
                rows={5}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Describe the space, neighborhood, access, and what makes it comfortable..."
                className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
              />
            </div>
          </section>

          <section className="shadow-card space-y-4 rounded-[24px] border border-border-subtle bg-surface p-6">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Pricing & Capacity
            </h2>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="priceUnit"
                  className="block text-sm font-medium text-ink"
                >
                  Billing basis
                </label>
                <select
                  id="priceUnit"
                  value={form.priceUnit}
                  onChange={(e) =>
                    updateField("priceUnit", e.target.value as PriceUnit)
                  }
                  className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
                >
                  {PRICE_UNITS.map((unit) => (
                    <option key={unit} value={unit}>
                      {PRICE_UNIT_LABELS[unit]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="priceAmount"
                  className="block text-sm font-medium text-ink"
                >
                  Indicative price
                </label>
                <input
                  id="priceAmount"
                  type="number"
                  step="any"
                  min={0}
                  disabled={form.priceUnit === "call_for_price"}
                  value={form.priceUnit === "call_for_price" ? "" : form.priceAmount}
                  onChange={(e) => updateField("priceAmount", e.target.value)}
                  placeholder={
                    form.priceUnit === "call_for_price"
                      ? "Contact for price"
                      : "e.g., 120"
                  }
                  className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm disabled:opacity-50"
                />
                {fieldErrors.priceAmount && (
                  <p className="mt-1 text-xs text-red-700">
                    {fieldErrors.priceAmount[0]}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="priceCurrency"
                  className="block text-sm font-medium text-ink"
                >
                  Currency code
                </label>
                <input
                  id="priceCurrency"
                  value={form.priceCurrency}
                  onChange={(e) => updateField("priceCurrency", e.target.value)}
                  placeholder="XAF"
                  maxLength={6}
                  className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm uppercase"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="feesNote"
                className="block text-sm font-medium text-ink"
              >
                Optional fees / deposit note
              </label>
              <input
                id="feesNote"
                value={form.feesNote}
                onChange={(e) => updateField("feesNote", e.target.value)}
                placeholder="e.g., Refundable caution deposit or agent sourcing fee confirmed on WhatsApp"
                className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="guestCapacity"
                  className="block text-sm font-medium text-ink"
                >
                  Guest capacity
                </label>
                <input
                  id="guestCapacity"
                  type="number"
                  min={0}
                  max={100}
                  value={form.guestCapacity}
                  onChange={(e) => updateField("guestCapacity", e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="bedrooms"
                  className="block text-sm font-medium text-ink"
                >
                  Bedrooms
                </label>
                <input
                  id="bedrooms"
                  type="number"
                  min={0}
                  max={50}
                  value={form.bedrooms}
                  onChange={(e) => updateField("bedrooms", e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="bathrooms"
                  className="block text-sm font-medium text-ink"
                >
                  Bathrooms
                </label>
                <input
                  id="bathrooms"
                  type="number"
                  min={0}
                  max={50}
                  value={form.bathrooms}
                  onChange={(e) => updateField("bathrooms", e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="amenitiesText"
                  className="block text-sm font-medium text-ink"
                >
                  Amenities{" "}
                  <span className="text-xs font-normal text-muted">
                    (comma or newline separated)
                  </span>
                </label>
                <textarea
                  id="amenitiesText"
                  rows={4}
                  value={form.amenitiesText}
                  onChange={(e) => updateField("amenitiesText", e.target.value)}
                  placeholder={"Wi-Fi\nAir Conditioning\nFull Kitchen\nParking"}
                  className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="houseNotesText"
                  className="block text-sm font-medium text-ink"
                >
                  House notes / rules{" "}
                  <span className="text-xs font-normal text-muted">
                    (one per line)
                  </span>
                </label>
                <textarea
                  id="houseNotesText"
                  rows={4}
                  value={form.houseNotesText}
                  onChange={(e) => updateField("houseNotesText", e.target.value)}
                  placeholder={"No smoking indoors\nCheck-in confirmed via WhatsApp"}
                  className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          </section>

          {/* Media gallery manager */}
          <section className="shadow-card space-y-4 rounded-[24px] border border-border-subtle bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-ink">
                  Photos & Alt Text
                </h2>
                <p className="text-xs text-muted">
                  JPEG, PNG, WebP, or GIF up to 5 MB. Landscape 3:2 or 16:10
                  recommended. First image is the cover photo.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="btn-indigo-luxury inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white">
                  {uploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  {uploading ? "Uploading..." : "Upload photo"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleUpload}
                    disabled={uploading}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setPickerOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle bg-canvas px-3.5 py-2 text-xs font-semibold text-ink hover:bg-stone-200/70"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  {pickerOpen ? "Hide library" : "Choose from library"}
                </button>
              </div>
            </div>

            {uploadError && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {uploadError}
              </p>
            )}

            {pickerOpen && (
              <div className="rounded-xl border border-border-subtle bg-canvas p-4">
                <p className="mb-3 text-xs font-semibold text-ink">
                  Click an image to attach it to this listing:
                </p>
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                  {library.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setForm((prev) => ({
                          ...prev,
                          images: [
                            ...prev.images,
                            {
                              mediaId: item.id,
                              url: item.url,
                              altTextOverride: item.altText || "",
                            },
                          ],
                        }));
                      }}
                      className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-border-subtle bg-surface hover:border-accent"
                    >
                      <img
                        src={item.url}
                        alt={item.altText}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {form.images.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border-subtle p-6 text-center text-sm text-muted">
                No photos attached yet. Upload an image or pick one from the
                media library.
              </p>
            ) : (
              <ul className="space-y-3">
                {form.images.map((img, idx) => (
                  <li
                    key={`${img.mediaId}-${idx}`}
                    className="flex flex-col gap-3 rounded-xl border border-border-subtle bg-canvas p-3 sm:flex-row sm:items-center"
                  >
                    <img
                      src={img.url}
                      alt={img.altTextOverride || `Image ${idx + 1}`}
                      className="h-16 w-24 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <label
                        htmlFor={`alt-${idx}`}
                        className="block text-xs font-medium text-muted"
                      >
                        {idx === 0 ? "Cover photo alt text" : `Photo ${idx + 1} alt text`}
                      </label>
                      <input
                        id={`alt-${idx}`}
                        value={img.altTextOverride}
                        onChange={(e) => {
                          const next = [...form.images];
                          next[idx] = {
                            ...next[idx],
                            altTextOverride: e.target.value,
                          };
                          updateField("images", next);
                        }}
                        placeholder="Describe what is visible in the photo"
                        className="mt-1 w-full rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveImage(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move image up"
                        className="rounded-lg border border-border-subtle bg-surface p-1.5 text-ink hover:bg-accent-soft disabled:opacity-40"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveImage(idx, 1)}
                        disabled={idx === form.images.length - 1}
                        aria-label="Move image down"
                        className="rounded-lg border border-border-subtle bg-surface p-1.5 text-ink hover:bg-accent-soft disabled:opacity-40"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        aria-label="Remove image from listing"
                        className="rounded-lg border border-red-200 bg-surface p-1.5 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Right publishing sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="shadow-card sticky top-6 space-y-5 rounded-[24px] border border-border-subtle bg-surface p-6">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Publishing & Status
            </h2>

            <div>
              <label
                htmlFor="status"
                className="block text-sm font-medium text-ink"
              >
                Publication status
              </label>
              <select
                id="status"
                value={form.status}
                onChange={(e) =>
                  updateField("status", e.target.value as PublishStatus)
                }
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
                htmlFor="availability"
                className="block text-sm font-medium text-ink"
              >
                Availability
              </label>
              <select
                id="availability"
                value={form.availability}
                onChange={(e) =>
                  updateField(
                    "availability",
                    e.target.value as ListingAvailability,
                  )
                }
                className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
              >
                {LISTING_AVAILABILITIES.map((av) => (
                  <option key={av} value={av}>
                    {LISTING_AVAILABILITY_LABELS[av]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => updateField("featured", e.target.checked)}
                  className="rounded border-border-subtle"
                />
                Featured on home page
              </label>
            </div>

            <div>
              <label
                htmlFor="sortOrder"
                className="block text-sm font-medium text-ink"
              >
                Display order (lower appears first)
              </label>
              <input
                id="sortOrder"
                type="number"
                min={0}
                max={9999}
                value={form.sortOrder}
                onChange={(e) =>
                  updateField("sortOrder", Number(e.target.value) || 0)
                }
                className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="space-y-2.5 border-t border-border-subtle pt-4">
              <button
                type="submit"
                disabled={pending}
                className="btn-indigo-luxury flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                {pending ? "Saving..." : "Save changes"}
              </button>

              {form.status !== "published" && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => handleSubmit("published")}
                  className="w-full rounded-full bg-whatsapp px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-whatsapp-hover disabled:opacity-60"
                >
                  Save &amp; Publish
                </button>
              )}

              {form.status !== "draft" && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => handleSubmit("draft")}
                  className="w-full rounded-full border border-border-subtle bg-canvas px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-canvas-warm disabled:opacity-60"
                >
                  Save as Draft
                </button>
              )}

              {form.id && (
                <Link
                  href={`/admin/listings/${form.id}/preview`}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-border-subtle bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-accent-soft"
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  Preview listing
                </Link>
              )}
            </div>
          </div>
        </aside>
      </div>
    </form>
  );
}
