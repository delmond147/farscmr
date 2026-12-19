export type AnalyticsEventName =
  | "search_submitted"
  | "listing_viewed"
  | "whatsapp_clicked"
  | "food_item_viewed";

export type WhatsAppInquiryType = "accommodation" | "listing" | "food" | "general";

export interface RawAnalyticsPayload {
  inquiryType?: WhatsAppInquiryType;
  targetId?: string;
  category?: string;
  propertyType?: string;
  resultCount?: number;
  // Explicitly disallowed fields are stripped by sanitizeAnalyticsPayload
  [key: string]: unknown;
}

export interface SanitizedAnalyticsPayload {
  inquiryType?: WhatsAppInquiryType;
  targetId?: string;
  category?: string;
  propertyType?: string;
  resultCount?: number;
}

const CONSENT_STORAGE_KEY = "fr_analytics_consent_v1";

/**
 * Strict allowlist sanitizer: ensures message contents, form notes, PII,
 * or precise location can never be emitted to analytics.
 */
export function sanitizeAnalyticsPayload(
  payload: RawAnalyticsPayload = {},
): SanitizedAnalyticsPayload {
  const clean: SanitizedAnalyticsPayload = {};

  if (
    payload.inquiryType === "accommodation" ||
    payload.inquiryType === "listing" ||
    payload.inquiryType === "food" ||
    payload.inquiryType === "general"
  ) {
    clean.inquiryType = payload.inquiryType;
  }

  if (typeof payload.targetId === "string" && payload.targetId.trim()) {
    clean.targetId = payload.targetId.trim().slice(0, 64);
  }

  if (typeof payload.category === "string" && payload.category.trim()) {
    clean.category = payload.category.trim().slice(0, 64);
  }

  if (typeof payload.propertyType === "string" && payload.propertyType.trim()) {
    clean.propertyType = payload.propertyType.trim().slice(0, 32);
  }

  if (
    typeof payload.resultCount === "number" &&
    Number.isFinite(payload.resultCount) &&
    payload.resultCount >= 0
  ) {
    clean.resultCount = Math.floor(payload.resultCount);
  }

  return clean;
}

export type ConsentState = "granted" | "denied" | "unset";

export function getAnalyticsConsent(): ConsentState {
  if (typeof window === "undefined") return "unset";
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === "granted" || val === "denied") return val;
    return "unset";
  } catch {
    return "unset";
  }
}

export function setAnalyticsConsent(state: "granted" | "denied"): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, state);
    window.dispatchEvent(
      new CustomEvent("fr-analytics-consent-changed", { detail: state }),
    );
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function trackEvent(
  event: AnalyticsEventName,
  payload: RawAnalyticsPayload = {},
  options: { analyticsEnabled: boolean },
): boolean {
  if (!options.analyticsEnabled) return false;
  if (getAnalyticsConsent() !== "granted") return false;

  const cleanPayload = sanitizeAnalyticsPayload(payload);
  const endpoint = process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT;

  if (typeof window !== "undefined") {
    const record = {
      event,
      payload: cleanPayload,
      path: window.location.pathname,
      ts: new Date().toISOString(),
    };

    if (endpoint) {
      try {
        const body = JSON.stringify(record);
        if (typeof navigator !== "undefined" && navigator.sendBeacon) {
          navigator.sendBeacon(endpoint, new Blob([body], { type: "application/json" }));
        } else {
          void fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body,
            keepalive: true,
          });
        }
      } catch {
        // Non-blocking analytics failure
      }
    }
  }

  return true;
}
