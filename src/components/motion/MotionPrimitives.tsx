"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type HTMLMotionProps,
} from "framer-motion";

export const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.12 as const,
};

/**
 * Hairline scroll-progress indicator pinned along the top of the viewport.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] bg-gradient-to-r from-accent via-violet to-champagne"
    />
  );
}

type RevealDirection = "up" | "down" | "left" | "right" | "none";

const OFFSET_BY_DIRECTION: Record<RevealDirection, { x: number; y: number }> = {
  up: { x: 0, y: 24 },
  down: { x: 0, y: -24 },
  left: { x: -28, y: 0 },
  right: { x: 28, y: 0 },
  none: { x: 0, y: 0 },
};

export interface RevealProps extends Omit<HTMLMotionProps<"div">, "initial" | "whileInView"> {
  direction?: RevealDirection;
  delay?: number;
  duration?: number;
  distance?: number;
  /** Use `mount` for above-the-fold hero content so it animates immediately. */
  trigger?: "view" | "mount";
  children: React.ReactNode;
}

export function Reveal({
  direction = "up",
  delay = 0,
  duration = 0.6,
  distance,
  trigger = "view",
  className,
  children,
  ...rest
}: RevealProps) {
  const base = OFFSET_BY_DIRECTION[direction];
  const scale = distance !== undefined ? distance / 24 : 1;
  const hidden = {
    opacity: 0,
    x: base.x * scale,
    y: base.y * scale,
  };
  const visible = {
    opacity: 1,
    x: 0,
    y: 0,
  };

  if (trigger === "mount") {
    return (
      <motion.div
        initial={hidden}
        animate={visible}
        transition={{ duration, delay, ease: LUXURY_EASE }}
        className={className}
        {...rest}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={hidden}
      whileInView={visible}
      viewport={VIEWPORT_ONCE}
      transition={{ duration, delay, ease: LUXURY_EASE }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGroup({
  children,
  className,
  stagger = 0.08,
  delayChildren = 0.04,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
  liftOnHover = false,
}: {
  children: React.ReactNode;
  className?: string;
  liftOnHover?: boolean;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 22 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.55, ease: LUXURY_EASE },
        },
      }}
      whileHover={
        liftOnHover
          ? {
              y: -4,
              transition: { type: "spring", stiffness: 320, damping: 24 },
            }
          : undefined
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-linked parallax frame for editorial images and background accents.
 * Overscales the inner child slightly so vertical travel never reveals container edges.
 */
export function ParallaxFrame({
  children,
  className,
  strength = 28,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.35,
  });
  const y = useTransform(smoothProgress, [0, 1], [-strength, strength]);
  const scale = useTransform(smoothProgress, [0, 0.5, 1], [1.1, 1.06, 1.1]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className ?? ""}`}>
      <motion.div style={{ y, scale }} className="h-full w-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}
