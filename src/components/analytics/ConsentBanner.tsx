"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import {
  getAnalyticsConsent,
  setAnalyticsConsent,
  type ConsentState,
} from "@/lib/analytics";

export function ConsentBanner({ analyticsEnabled }: { analyticsEnabled: boolean }) {
  const [consent, setConsent] = useState<ConsentState>("granted");

  useEffect(() => {
    if (!analyticsEnabled) return;
    setConsent(getAnalyticsConsent());
    const onChanged = () => setConsent(getAnalyticsConsent());
    window.addEventListener("fr-analytics-consent-changed", onChanged);
    return () =>
      window.removeEventListener("fr-analytics-consent-changed", onChanged);
  }, [analyticsEnabled]);

  if (!analyticsEnabled || consent !== "unset") {
    return null;
  }

  return (
    <aside
      aria-label="Analytics privacy consent"
      className="shadow-card-hover fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-2xl rounded-2xl border border-border-subtle bg-surface/95 p-4 backdrop-blur-xl sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 text-xs leading-relaxed text-muted">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-violet">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="font-semibold text-ink">Privacy-conscious analytics</p>
            <p className="mt-1">
              We optionally count page views and WhatsApp inquiry button clicks—never
              your message contents or personal details. You can change your choice
              anytime on our{" "}
              <Link href="/privacy" className="font-medium text-ink underline hover:text-violet">
                Privacy page
              </Link>
              .
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setAnalyticsConsent("denied")}
            className="rounded-full border border-border-subtle bg-canvas px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-canvas-warm"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => setAnalyticsConsent("granted")}
            className="btn-indigo-luxury rounded-full px-4 py-2 text-xs font-semibold text-white"
          >
            Allow analytics
          </button>
        </div>
      </div>
    </aside>
  );
}

export function PrivacyConsentControl({
  analyticsEnabled,
}: {
  analyticsEnabled: boolean;
}) {
  const [consent, setConsent] = useState<ConsentState>("unset");

  useEffect(() => {
    setConsent(getAnalyticsConsent());
    const onChanged = () => setConsent(getAnalyticsConsent());
    window.addEventListener("fr-analytics-consent-changed", onChanged);
    return () =>
      window.removeEventListener("fr-analytics-consent-changed", onChanged);
  }, []);

  if (!analyticsEnabled) {
    return (
      <div className="rounded-2xl border border-border-subtle bg-surface p-5 text-sm text-muted shadow-card">
        Optional analytics tracking is currently <strong className="text-ink">disabled</strong>{" "}
        in site settings. No analytics events are collected.
      </div>
    );
  }

  return (
    <div className="shadow-card rounded-2xl border border-border-subtle bg-surface p-6">
      <p className="text-sm font-semibold text-ink">
        Current analytics preference:{" "}
        <span className="text-violet">
          {consent === "granted"
            ? "Allowed"
            : consent === "denied"
              ? "Declined"
              : "Not yet chosen"}
        </span>
      </p>
      <p className="mt-1.5 text-xs leading-relaxed text-muted">
        Update or withdraw your consent at any time. Message contents and sensitive
        personal details are never sent to analytics.
      </p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => setAnalyticsConsent("granted")}
          className="btn-indigo-luxury rounded-full px-5 py-2 text-xs font-semibold text-white"
        >
          Allow aggregate analytics
        </button>
        <button
          type="button"
          onClick={() => setAnalyticsConsent("denied")}
          className="rounded-full border border-border-subtle bg-canvas px-5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-canvas-warm"
        >
          Decline / withdraw consent
        </button>
      </div>
    </div>
  );
}
