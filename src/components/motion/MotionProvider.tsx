"use client";

import { MotionConfig } from "framer-motion";

/**
 * Wraps the public experience in Framer Motion's global accessibility config so
 * all scroll, layout, and entrance animations respect `prefers-reduced-motion: reduce`.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
