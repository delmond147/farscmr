"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { saveSiteSettingsAction } from "@/app/admin/actions";
import {
  formatWhatsAppDisplay,
  isValidWhatsAppNumber,
  normalizeWhatsAppNumber,
} from "@/lib/whatsapp";
import type {
  HowItWorksStep,
  PublicSiteSettings,
  TrustHighlight,
} from "@/lib/types";
import type { MediaOption } from "./ListingForm";

export function SettingsForm({
  initial,
  mediaLibrary,
}: {
  initial: PublicSiteSettings;
  mediaLibrary: MediaOption[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [businessName, setBusinessName] = useState(initial.businessName);
  const [tagline, setTagline] = useState(initial.tagline);
  const [logoMediaId, setLogoMediaId] = useState(initial.logo?.id ?? "");
  const [whatsappNumber, setWhatsappNumber] = useState(initial.whatsappNumber);
  const [phone, setPhone] = useState(initial.phone ?? "");
  const [email, setEmail] = useState(initial.email ?? "");
  const [serviceAreasText, setServiceAreasText] = useState(
    initial.serviceAreas.join("\n"),
  );
  const [currency, setCurrency] = useState(initial.currency);
  const [locale, setLocale] = useState(initial.locale);
  const [timezone, setTimezone] = useState(initial.timezone);
  const [businessHours, setBusinessHours] = useState(initial.businessHours ?? "");
  const [instagram, setInstagram] = useState(initial.socialLinks.instagram ?? "");
  const [facebook, setFacebook] = useState(initial.socialLinks.facebook ?? "");
  const [tiktok, setTiktok] = useState(initial.socialLinks.tiktok ?? "");
  const [xLink, setXLink] = useState(initial.socialLinks.x ?? "");

  const [heroHeadline, setHeroHeadline] = useState(initial.heroHeadline);
  const [heroSubheadline, setHeroSubheadline] = useState(initial.heroSubheadline);
  const [heroCtaLabel, setHeroCtaLabel] = useState(initial.heroCtaLabel);
  const [heroPosterMediaId, setHeroPosterMediaId] = useState(
    initial.heroPoster?.id === "default-hero" ? "" : initial.heroPoster?.id ?? "",
  );
  const [heroVideoUrl, setHeroVideoUrl] = useState(initial.heroVideoUrl ?? "");

  const [trustHighlights, setTrustHighlights] = useState<TrustHighlight[]>(
    initial.trustHighlights,
  );
  const [howItWorksSteps, setHowItWorksSteps] = useState<HowItWorksStep[]>(
    initial.howItWorksSteps,
  );

  const [aboutCopy, setAboutCopy] = useState(initial.aboutCopy);
  const [feesPolicyCopy, setFeesPolicyCopy] = useState(initial.feesPolicyCopy);
  const [privacyNoticeCopy, setPrivacyNoticeCopy] = useState(
    initial.privacyNoticeCopy,
  );

  const [pickupEnabled, setPickupEnabled] = useState(
    initial.foodFulfillmentOptions.pickup,
  );
  const [deliveryEnabled, setDeliveryEnabled] = useState(
    initial.foodFulfillmentOptions.delivery,
  );
  const [showUnavailableListings, setShowUnavailableListings] = useState(
    initial.showUnavailableListings,
  );
  const [testimonialsEnabled, setTestimonialsEnabled] = useState(
    initial.testimonialsEnabled,
  );
  const [analyticsEnabled, setAnalyticsEnabled] = useState(
    initial.analyticsEnabled,
  );
  const [seoTitle, setSeoTitle] = useState(initial.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(
    initial.seoDescription ?? "",
  );

  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const normalizedPreview = normalizeWhatsAppNumber(whatsappNumber);
  const whatsappPreviewValid = isValidWhatsAppNumber(normalizedPreview);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSavedBanner(null);

    startTransition(async () => {
      const res = await saveSiteSettingsAction({
        businessName,
        tagline,
        logoMediaId: logoMediaId || null,
        whatsappNumber,
        phone: phone || null,
        email: email || null,
        serviceAreas: serviceAreasText
          .split(/\r?\n|,/)
          .map((s) => s.trim())
          .filter(Boolean),
        currency,
        locale,
        timezone,
        businessHours: businessHours || null,
        socialLinks: {
          instagram,
          facebook,
          tiktok,
          x: xLink,
        },
        heroHeadline,
        heroSubheadline,
        heroCtaLabel,
        heroPosterMediaId: heroPosterMediaId || null,
        heroVideoUrl: heroVideoUrl || null,
        trustHighlights,
        howItWorksSteps,
        aboutCopy,
        feesPolicyCopy,
        privacyNoticeCopy,
        foodFulfillmentOptions: {
          pickup: pickupEnabled,
          delivery: deliveryEnabled,
        },
        showUnavailableListings,
        testimonialsEnabled,
        analyticsEnabled,
        seoTitle: seoTitle || null,
        seoDescription: seoDescription || null,
      });

      if (!res.ok) {
        setError(res.error || "Unable to save settings.");
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
        return;
      }

      setSavedBanner("Site settings saved and published immediately.");
      router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          {error}
        </div>
      )}
      {savedBanner && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          {savedBanner}
        </div>
      )}

      {/* Business & Contact */}
      <section className="shadow-card space-y-4 rounded-[24px] border border-border-subtle bg-surface p-6">
        <h2 className="font-serif text-2xl font-semibold text-ink">
          Brand, WhatsApp &amp; Region
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="s-name" className="block text-sm font-medium text-ink">
              Business / Brand name <span className="text-red-700">*</span>
            </label>
            <input
              id="s-name"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="s-logo" className="block text-sm font-medium text-ink">
              Logo image (from Media Library)
            </label>
            <select
              id="s-logo"
              value={logoMediaId}
              onChange={(e) => setLogoMediaId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
            >
              <option value="">Text-only wordmark</option>
              {mediaLibrary.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.altText || m.url}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="s-tagline" className="block text-sm font-medium text-ink">
            Tagline
          </label>
          <input
            id="s-tagline"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="s-wa" className="block text-sm font-medium text-ink">
              WhatsApp number (with country code){" "}
              <span className="text-red-700">*</span>
            </label>
            <input
              id="s-wa"
              required
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="e.g., 237673428508"
              className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 font-mono text-sm"
            />
            <p
              className={`mt-1 text-xs ${
                whatsappPreviewValid ? "text-emerald-800" : "text-red-700"
              }`}
            >
              {whatsappPreviewValid
                ? `Valid wa.me target: https://wa.me/${normalizedPreview} (${formatWhatsAppDisplay(normalizedPreview)})`
                : "Enter 7–15 international digits (no leading 0)."}
            </p>
            {fieldErrors.whatsappNumber && (
              <p className="mt-1 text-xs text-red-700">
                {fieldErrors.whatsappNumber[0]}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="s-phone" className="block text-sm font-medium text-ink">
              Fallback phone (optional)
            </label>
            <input
              id="s-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="s-email" className="block text-sm font-medium text-ink">
              Fallback email (optional)
            </label>
            <input
              id="s-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label htmlFor="s-curr" className="block text-sm font-medium text-ink">
              Currency (ISO)
            </label>
            <input
              id="s-curr"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              placeholder="XAF"
              maxLength={6}
              className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm uppercase"
            />
          </div>
          <div>
            <label htmlFor="s-locale" className="block text-sm font-medium text-ink">
              Locale
            </label>
            <input
              id="s-locale"
              value={locale}
              onChange={(e) => setLocale(e.target.value)}
              placeholder="en-US"
              className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="s-tz" className="block text-sm font-medium text-ink">
              Timezone
            </label>
            <input
              id="s-tz"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              placeholder="UTC"
              className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="s-hours" className="block text-sm font-medium text-ink">
              Business hours
            </label>
            <input
              id="s-hours"
              value={businessHours}
              onChange={(e) => setBusinessHours(e.target.value)}
              placeholder="Daily, 08:00–20:00"
              className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="s-areas" className="block text-sm font-medium text-ink">
            Service areas (one per line)
          </label>
          <textarea
            id="s-areas"
            rows={3}
            value={serviceAreasText}
            onChange={(e) => setServiceAreasText(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
          />
        </div>
      </section>

      {/* Hero Media & Copy */}
      <section className="shadow-card space-y-4 rounded-[24px] border border-border-subtle bg-surface p-6">
        <h2 className="font-serif text-2xl font-semibold text-ink">
          Hero Section &amp; Replaceable Media
        </h2>
        <p className="text-xs text-muted">
          The hero always uses the static poster image as its primary fallback.
          When your licensed animated video clip is ready, paste its URL below to
          enable reduced-motion-safe ambient playback and subtle scroll motion.
        </p>

        <div>
          <label htmlFor="s-hero-h" className="block text-sm font-medium text-ink">
            Hero headline
          </label>
          <input
            id="s-hero-h"
            required
            value={heroHeadline}
            onChange={(e) => setHeroHeadline(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label htmlFor="s-hero-s" className="block text-sm font-medium text-ink">
            Hero supporting copy
          </label>
          <textarea
            id="s-hero-s"
            rows={2}
            value={heroSubheadline}
            onChange={(e) => setHeroSubheadline(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="s-cta" className="block text-sm font-medium text-ink">
              Primary CTA label
            </label>
            <input
              id="s-cta"
              value={heroCtaLabel}
              onChange={(e) => setHeroCtaLabel(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="s-poster" className="block text-sm font-medium text-ink">
              Hero static poster image
            </label>
            <select
              id="s-poster"
              value={heroPosterMediaId}
              onChange={(e) => setHeroPosterMediaId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
            >
              <option value="">Default architectural fixture</option>
              {mediaLibrary.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.altText || m.url}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="s-video" className="block text-sm font-medium text-ink">
              Optional hero video URL (MP4/WebM)
            </label>
            <input
              id="s-video"
              value={heroVideoUrl}
              onChange={(e) => setHeroVideoUrl(e.target.value)}
              placeholder="Leave empty for static poster"
              className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Feature Flags & Food Fulfillment */}
      <section className="shadow-card space-y-4 rounded-[24px] border border-border-subtle bg-surface p-6">
        <h2 className="font-serif text-2xl font-semibold text-ink">
          Display Options, Fulfillment &amp; Privacy
        </h2>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-canvas p-3.5 text-sm">
            <input
              type="checkbox"
              checked={pickupEnabled}
              onChange={(e) => setPickupEnabled(e.target.checked)}
              className="mt-1"
            />
            <span>
              <strong className="block text-ink">Food pickup supported</strong>
              <span className="text-xs text-muted">
                Include pickup option in food WhatsApp inquiry messages.
              </span>
            </span>
          </label>

          <label className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-canvas p-3.5 text-sm">
            <input
              type="checkbox"
              checked={deliveryEnabled}
              onChange={(e) => setDeliveryEnabled(e.target.checked)}
              className="mt-1"
            />
            <span>
              <strong className="block text-ink">Food delivery supported</strong>
              <span className="text-xs text-muted">
                Include delivery option in food WhatsApp inquiry messages.
              </span>
            </span>
          </label>

          <label className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-canvas p-3.5 text-sm">
            <input
              type="checkbox"
              checked={showUnavailableListings}
              onChange={(e) => setShowUnavailableListings(e.target.checked)}
              className="mt-1"
            />
            <span>
              <strong className="block text-ink">
                Show unavailable listings in default search
              </strong>
              <span className="text-xs text-muted">
                Off by default. When enabled, unavailable stays remain clearly
                badged.
              </span>
            </span>
          </label>

          <label className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-canvas p-3.5 text-sm">
            <input
              type="checkbox"
              checked={testimonialsEnabled}
              onChange={(e) => setTestimonialsEnabled(e.target.checked)}
              className="mt-1"
            />
            <span>
              <strong className="block text-ink">Enable Testimonials section</strong>
              <span className="text-xs text-muted">
                Only enable once genuine, customer-approved testimonials are
                entered.
              </span>
            </span>
          </label>

          <label className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-canvas p-3.5 text-sm sm:col-span-2">
            <input
              type="checkbox"
              checked={analyticsEnabled}
              onChange={(e) => setAnalyticsEnabled(e.target.checked)}
              className="mt-1"
            />
            <span>
              <strong className="block text-ink">
                Enable optional privacy-conscious analytics (with visitor consent)
              </strong>
              <span className="text-xs text-muted">
                Shows consent banner and records aggregate search, view, and
                WhatsApp click counts (never message contents or PII).
              </span>
            </span>
          </label>
        </div>
      </section>

      {/* Editorial & Legal Copy */}
      <section className="shadow-card space-y-4 rounded-[24px] border border-border-subtle bg-surface p-6">
        <h2 className="font-serif text-2xl font-semibold text-ink">
          Service Highlights, Process &amp; Policies
        </h2>

        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Trust / Service Highlights (verifiable facts only)
          </p>
          {trustHighlights.map((item, idx) => (
            <div key={idx} className="grid gap-2 sm:grid-cols-3">
              <input
                aria-label={`Highlight ${idx + 1} title`}
                value={item.title}
                onChange={(e) => {
                  const next = [...trustHighlights];
                  next[idx] = { ...next[idx], title: e.target.value };
                  setTrustHighlights(next);
                }}
                className="rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-xs font-medium"
              />
              <input
                aria-label={`Highlight ${idx + 1} description`}
                value={item.description}
                onChange={(e) => {
                  const next = [...trustHighlights];
                  next[idx] = { ...next[idx], description: e.target.value };
                  setTrustHighlights(next);
                }}
                className="rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-xs sm:col-span-2"
              />
            </div>
          ))}
        </div>

        <div className="space-y-3 pt-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            How It Works Steps
          </p>
          {howItWorksSteps.map((step, idx) => (
            <div key={idx} className="grid gap-2 sm:grid-cols-3">
              <input
                aria-label={`Step ${idx + 1} title`}
                value={step.title}
                onChange={(e) => {
                  const next = [...howItWorksSteps];
                  next[idx] = { ...next[idx], title: e.target.value };
                  setHowItWorksSteps(next);
                }}
                className="rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-xs font-medium"
              />
              <input
                aria-label={`Step ${idx + 1} description`}
                value={step.description}
                onChange={(e) => {
                  const next = [...howItWorksSteps];
                  next[idx] = { ...next[idx], description: e.target.value };
                  setHowItWorksSteps(next);
                }}
                className="rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-xs sm:col-span-2"
              />
            </div>
          ))}
        </div>

        <div>
          <label htmlFor="s-about" className="block text-sm font-medium text-ink">
            About &amp; agent role explanation
          </label>
          <textarea
            id="s-about"
            rows={4}
            value={aboutCopy}
            onChange={(e) => setAboutCopy(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label htmlFor="s-fees" className="block text-sm font-medium text-ink">
            Fees &amp; pricing transparency policy
          </label>
          <textarea
            id="s-fees"
            rows={3}
            value={feesPolicyCopy}
            onChange={(e) => setFeesPolicyCopy(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label htmlFor="s-privacy" className="block text-sm font-medium text-ink">
            Privacy notice copy
          </label>
          <textarea
            id="s-privacy"
            rows={4}
            value={privacyNoticeCopy}
            onChange={(e) => setPrivacyNoticeCopy(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
          />
        </div>
      </section>

      {/* Social & SEO */}
      <section className="shadow-card space-y-4 rounded-[24px] border border-border-subtle bg-surface p-6">
        <h2 className="font-serif text-2xl font-semibold text-ink">
          Social Links &amp; SEO Defaults
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            aria-label="Instagram URL"
            placeholder="Instagram URL (https://...)"
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
            className="rounded-xl border border-border-subtle bg-canvas px-3.5 py-2 text-sm"
          />
          <input
            aria-label="Facebook URL"
            placeholder="Facebook URL (https://...)"
            value={facebook}
            onChange={(e) => setFacebook(e.target.value)}
            className="rounded-xl border border-border-subtle bg-canvas px-3.5 py-2 text-sm"
          />
          <input
            aria-label="TikTok URL"
            placeholder="TikTok URL (https://...)"
            value={tiktok}
            onChange={(e) => setTiktok(e.target.value)}
            className="rounded-xl border border-border-subtle bg-canvas px-3.5 py-2 text-sm"
          />
          <input
            aria-label="X / Twitter URL"
            placeholder="X / Twitter URL (https://...)"
            value={xLink}
            onChange={(e) => setXLink(e.target.value)}
            className="rounded-xl border border-border-subtle bg-canvas px-3.5 py-2 text-sm"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="s-seot" className="block text-sm font-medium text-ink">
              Default SEO Title
            </label>
            <input
              id="s-seot"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="s-seod" className="block text-sm font-medium text-ink">
              Default SEO Description
            </label>
            <input
              id="s-seod"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="btn-indigo-luxury inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {pending ? "Saving settings..." : "Save site settings"}
        </button>
      </div>
    </form>
  );
}
