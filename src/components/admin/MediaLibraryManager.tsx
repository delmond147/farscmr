"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Trash2, Upload } from "lucide-react";
import {
  deleteMediaAssetAction,
  updateMediaAltTextAction,
} from "@/app/admin/actions";

export interface MediaLibraryRow {
  id: string;
  storageKey: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  altText: string;
}

export function MediaLibraryManager({ items }: { items: MediaLibraryRow[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [altTextInput, setAltTextInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [editingAlt, setEditingAlt] = useState<Record<string, string>>({});
  const [savedId, setSavedId] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("altText", altTextInput);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");
      setAltTextInput("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSaveAlt = (id: string, currentAlt: string) => {
    const nextAlt = editingAlt[id] ?? currentAlt;
    startTransition(async () => {
      await updateMediaAltTextAction(id, nextAlt);
      setSavedId(id);
      setTimeout(() => setSavedId(null), 1800);
      router.refresh();
    });
  };

  const handleDelete = (item: MediaLibraryRow) => {
    if (
      !window.confirm(
        `Remove "${item.storageKey}"? Any listing or food item referencing it will no longer display this image.`,
      )
    ) {
      return;
    }
    startTransition(async () => {
      await deleteMediaAssetAction(item.id);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="shadow-card rounded-[24px] border border-border-subtle bg-surface p-6">
        <h2 className="font-serif text-2xl font-semibold text-ink">
          Upload Image
        </h2>
        <p className="mt-1 text-xs text-muted">
          Supported formats: JPEG, PNG, WebP, GIF (max 5 MB). Provide meaningful
          alt text describing the photo for screen readers and SEO.
        </p>

        {error && (
          <p role="alert" className="mt-3 text-xs font-medium text-red-700">
            {error}
          </p>
        )}

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label
              htmlFor="new-media-alt"
              className="block text-xs font-medium text-ink"
            >
              Alt text for uploaded photo
            </label>
            <input
              id="new-media-alt"
              value={altTextInput}
              onChange={(e) => setAltTextInput(e.target.value)}
              placeholder="e.g., Bright bedroom with balcony view"
              className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2 text-sm"
            />
          </div>
          <label className="btn-indigo-luxury inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-all">
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {uploading ? "Uploading..." : "Select & upload"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleUpload}
              disabled={uploading}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const val = editingAlt[item.id] ?? item.altText;
          return (
            <div
              key={item.id}
              className="shadow-card flex flex-col overflow-hidden rounded-[22px] border border-border-subtle bg-surface transition-all duration-200 hover:border-violet/25"
            >
              <div className="aspect-[16/10] bg-stone-100">
                <img
                  src={item.url}
                  alt={item.altText || item.storageKey}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col space-y-3 p-4">
                <div className="flex items-center justify-between gap-2 text-[11px] text-muted">
                  <span className="truncate font-mono">{item.storageKey}</span>
                  <span className="shrink-0">
                    {item.width && item.height
                      ? `${item.width}×${item.height}`
                      : item.mimeType}
                  </span>
                </div>
                <div>
                  <label
                    htmlFor={`media-alt-${item.id}`}
                    className="block text-xs font-medium text-ink"
                  >
                    Alt text
                  </label>
                  <input
                    id={`media-alt-${item.id}`}
                    value={val}
                    onChange={(e) =>
                      setEditingAlt((prev) => ({
                        ...prev,
                        [item.id]: e.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-border-subtle bg-canvas px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => handleSaveAlt(item.id, item.altText)}
                    className="btn-indigo-luxury inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    {savedId === item.id ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Saved
                      </>
                    ) : (
                      "Save alt text"
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => handleDelete(item)}
                    aria-label={`Delete ${item.storageKey}`}
                    className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
