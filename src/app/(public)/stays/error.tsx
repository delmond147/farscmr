"use client";

import Link from "next/link";

export default function StaysError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-violet">
        Temporary Interrupt
      </p>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-ink">
        Unable to load listings right now
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Please try again in a moment, or reach us directly on our Contact page
        for immediate accommodation assistance.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="btn-indigo-luxury rounded-full px-6 py-2.5 text-sm font-semibold text-white"
        >
          Try again
        </button>
        <Link
          href="/contact"
          className="rounded-full border border-border-subtle bg-surface px-6 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-accent-soft"
        >
          Go to Contact
        </Link>
      </div>
    </div>
  );
}
