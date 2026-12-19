import { PRICE_UNIT_LABELS, type PriceUnit } from "./types";

export function formatMoney(
  amount: number | null | undefined,
  currency = "XAF",
  locale = "en-CM",
): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return "Contact for price";
  }
  const normalizedCurrency = (currency || "XAF").toUpperCase();
  if (normalizedCurrency === "XAF") {
    try {
      const num = new Intl.NumberFormat(locale || "en-CM", {
        maximumFractionDigits: 0,
      }).format(Math.round(amount));
      return `${num} XAF`;
    } catch {
      return `${Math.round(amount).toLocaleString("en-US")} XAF`;
    }
  }
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: normalizedCurrency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${normalizedCurrency} ${amount.toLocaleString("en-US")}`;
  }
}

export function formatListingPrice(
  amount: number | null | undefined,
  currency: string,
  unit: PriceUnit,
  locale = "en-CM",
): { primary: string; secondary: string | null } {
  if (unit === "call_for_price" || amount === null || amount === undefined) {
    return { primary: "Contact for price", secondary: null };
  }
  return {
    primary: formatMoney(amount, currency, locale),
    secondary: PRICE_UNIT_LABELS[unit] ?? null,
  };
}

export function formatShortDate(iso: string | Date, locale = "en-US"): string {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(date.getTime())) return "";
  try {
    return new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function getPublicSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
    /\/+$/,
    "",
  );
}
