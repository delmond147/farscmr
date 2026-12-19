"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export interface HeroMediaProps {
  posterUrl: string;
  posterAlt: string;
  videoUrl?: string | null;
}

/**
 * Replaceable hero media surface (PRD §7) styled to match the luminous
 * bright-left / architectural-right composition of the reference design.
 *
 * - Works out-of-the-box with a crisp static poster image.
 * - Supports a future client-supplied video clip via Site Settings with muted,
 *   inline playback and subtle scroll-linked visual motion.
 * - Respects `prefers-reduced-motion: reduce`, Save-Data, and playback errors.
 */
export function HeroMedia({ posterUrl, posterAlt, videoUrl }: HeroMediaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [saveData, setSaveData] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);

    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean };
    };
    if (nav.connection?.saveData) {
      setSaveData(true);
    }

    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (reducedMotion || !videoUrl || videoFailed || saveData) {
      setScrollProgress(0);
      return;
    }

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const el = containerRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const height = Math.max(rect.height, 1);
        const progress = Math.min(Math.max(-rect.top / height, 0), 1);
        setScrollProgress(progress);
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, videoUrl, videoFailed, saveData]);

  const showVideo = Boolean(videoUrl && !videoFailed && !reducedMotion && !saveData);

  const togglePlayback = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      void vid.play().catch(() => setVideoFailed(true));
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const transformStyle =
    !reducedMotion && scrollProgress > 0
      ? {
          transform: `scale(${(1 + scrollProgress * 0.05).toFixed(4)}) translateY(${(
            scrollProgress * 14
          ).toFixed(1)}px)`,
        }
      : undefined;

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden bg-[#eae7f9]"
      aria-hidden={!showVideo ? undefined : false}
    >
      <img
        src={posterUrl || "/images/hero-villa.jpg"}
        alt={posterAlt}
        width={1600}
        height={900}
        fetchPriority="high"
        className="h-full w-full object-cover object-right sm:object-center will-change-transform"
        style={transformStyle}
      />

      {showVideo && videoUrl && (
        <video
          ref={videoRef}
          src={videoUrl}
          poster={posterUrl || "/images/hero-villa.jpg"}
          autoPlay
          muted
          loop
          playsInline
          onError={() => setVideoFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center will-change-transform"
          style={transformStyle}
        />
      )}

      {/* Rich midnight-indigo editorial scrim so left-side typography commands focus while keeping the architecture luminous */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#0b0920]/88 via-[#120f38]/68 to-[#0b0920]/82 lg:bg-gradient-to-r lg:from-[#0b0920]/92 lg:via-[#14113d]/66 lg:to-[#0b0920]/25"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_22%,rgba(197,155,95,0.14),transparent_42%)]"
        aria-hidden="true"
      />

      {showVideo && (
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={isPlaying ? "Pause background video" : "Play background video"}
          className="absolute right-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-surface/85 px-3 py-1.5 text-xs font-semibold text-ink shadow-xs backdrop-blur-md hover:bg-surface"
        >
          {isPlaying ? (
            <>
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              Pause
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              Play
            </>
          )}
        </button>
      )}
    </div>
  );
}
