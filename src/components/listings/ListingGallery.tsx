"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { PublicMedia } from "@/lib/types";

export function ListingGallery({
  images,
  title,
}: {
  images: PublicMedia[];
  title: string;
}) {
  const safeImages: PublicMedia[] =
    images.length > 0
      ? images
      : [
          {
            id: "fallback",
            url: "/images/stay-apartment.jpg",
            altText: `Placeholder illustration for ${title}`,
            width: 1200,
            height: 800,
          },
        ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const count = safeImages.length;
  const current = safeImages[activeIndex] ?? safeImages[0];

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + count) % count);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % count);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft" && count > 1) {
        setActiveIndex((prev) => (prev - 1 + count) % count);
      }
      if (e.key === "ArrowRight" && count > 1) {
        setActiveIndex((prev) => (prev + 1) % count);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, count]);

  return (
    <div className="space-y-3">
      <div className="shadow-card relative overflow-hidden rounded-[26px] border border-border-subtle bg-canvas-warm aspect-[16/10] p-2">
        <div className="relative h-full w-full overflow-hidden rounded-[20px]">
          <img
            src={current.url}
            alt={current.altText || `${title} photo ${activeIndex + 1}`}
            width={current.width ?? 1200}
            height={current.height ?? 800}
            className="h-full w-full object-cover"
          />

          {count > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/50 bg-surface/90 p-2.5 text-ink shadow-md backdrop-blur-md transition-all hover:scale-105 hover:bg-surface"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next image"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/50 bg-surface/90 p-2.5 text-ink shadow-md backdrop-blur-md transition-all hover:scale-105 hover:bg-surface"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div className="absolute bottom-3 right-3 flex items-center gap-2">
            <span className="rounded-full border border-white/20 bg-[#0e0c26]/70 px-3 py-1 tabular-nums text-xs font-medium text-white backdrop-blur-md">
              {activeIndex + 1} / {count}
            </span>
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Open full-screen gallery"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/50 bg-surface/95 px-3.5 py-1 text-xs font-semibold text-ink shadow-sm backdrop-blur-md transition-colors hover:bg-surface"
            >
              <Expand className="h-3.5 w-3.5" aria-hidden="true" />
              View larger
            </button>
          </div>
        </div>
      </div>

      {count > 1 && (
        <div
          className="flex gap-2.5 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Listing images"
        >
          {safeImages.map((img, idx) => (
            <button
              key={`${img.id}-${idx}`}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              aria-label={`Show image ${idx + 1}: ${img.altText || title}`}
              onClick={() => setActiveIndex(idx)}
              className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                idx === activeIndex
                  ? "border-violet ring-2 ring-violet/20"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <img
                src={img.url}
                alt=""
                width={img.width ?? 240}
                height={img.height ?? 160}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#09081a]/94 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} image gallery`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxOpen(false);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close image viewer"
            className="absolute right-4 top-4 rounded-full border border-white/20 bg-white/10 p-2.5 text-white transition-colors hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="relative flex max-h-[82vh] w-full max-w-5xl items-center justify-center">
            {count > 1 && (
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous image"
                className="mr-3 rounded-full border border-white/20 bg-white/10 p-2.5 text-white transition-colors hover:bg-white/20"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}
            <img
              src={current.url}
              alt={current.altText || `${title} photo ${activeIndex + 1}`}
              className="max-h-[80vh] max-w-full rounded-2xl border border-white/10 object-contain shadow-2xl"
            />
            {count > 1 && (
              <button
                type="button"
                onClick={goNext}
                aria-label="Next image"
                className="ml-3 rounded-full border border-white/20 bg-white/10 p-2.5 text-white transition-colors hover:bg-white/20"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}
          </div>
          <p className="mt-3 text-center text-sm text-indigo-100/80">
            {current.altText || title} ({activeIndex + 1} of {count})
          </p>
        </div>
      )}
    </div>
  );
}
