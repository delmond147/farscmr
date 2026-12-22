"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { Pause, Play } from "lucide-react";

export interface HeroMediaProps {
  posterUrl: string;
  posterAlt: string;
  videoUrl?: string | null;
}

/**
 * Replaceable hero media surface (PRD §7) with Framer Motion scroll-linked
 * parallax & cinematic depth on both the static hero image and optional video.
 *
 * - Works out-of-the-box with a crisp static poster image.
 * - Scroll parallax (`y`, `scale`, subtle scrim deepening) runs smoothly via
 *   `useScroll` + `useSpring` + `useTransform` on GPU-composited properties.
 * - Supports a future client-supplied video clip via Site Settings.
 * - Respects `prefers-reduced-motion: reduce`, Save-Data, and playback errors.
 */
export function HeroMedia({ posterUrl, posterAlt, videoUrl }: HeroMediaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [saveData, setSaveData] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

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

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.35,
  });

  // Smooth parallax drift + subtle cinematic zoom as user scrolls past the hero.
  const mediaY = useTransform(smoothProgress, [0, 1], ["0%", "18%"]);
  const mediaScale = useTransform(smoothProgress, [0, 1], [1.06, 1.18]);
  const scrimOpacity = useTransform(smoothProgress, [0, 1], [0, 0.32]);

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

  const motionStyle = reducedMotion
    ? undefined
    : {
        y: mediaY,
        scale: mediaScale,
      };

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden bg-[#eae7f9]"
      aria-hidden={!showVideo ? undefined : false}
    >
      <motion.div
        initial={reducedMotion ? false : { scale: 1.12, opacity: 0.92 }}
        animate={reducedMotion ? undefined : { scale: 1.06, opacity: 1 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        style={motionStyle}
        className="h-full w-full will-change-transform"
      >
        <img
          src={posterUrl || "/images/hero-villa.jpg"}
          alt={posterAlt}
          width={1600}
          height={900}
          fetchPriority="high"
          className="h-full w-full object-cover object-right sm:object-center"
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
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        )}
      </motion.div>

      {/* Rich midnight-indigo editorial scrim so left-side typography commands focus while keeping the architecture luminous */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#0b0920]/88 via-[#120f38]/68 to-[#0b0920]/82 lg:bg-gradient-to-r lg:from-[#0b0920]/92 lg:via-[#14113d]/66 lg:to-[#0b0920]/25"
        aria-hidden="true"
      />
      {/* Scroll-linked atmospheric deepening layer */}
      {!reducedMotion && (
        <motion.div
          style={{ opacity: scrimOpacity }}
          className="pointer-events-none absolute inset-0 bg-[#0b0920]"
          aria-hidden="true"
        />
      )}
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
