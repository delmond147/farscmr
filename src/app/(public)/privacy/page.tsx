import type { Metadata } from "next";
import { getPublicSiteSettings } from "@/lib/data/public";
import { PrivacyConsentControl } from "@/components/analytics/ConsentBanner";
import { Reveal } from "@/components/motion/MotionPrimitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Notice",
  description:
    "How inquiry data and optional privacy-conscious analytics are handled on this website.",
  alternates: { canonical: "/privacy" },
};

export default async function PrivacyPage() {
  const settings = await getPublicSiteSettings();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <Reveal trigger="mount">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-violet">
          Privacy &amp; Data
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          Privacy Notice
        </h1>
      </Reveal>

      <div className="mt-8 space-y-6">
        <Reveal delay={0.05}>
          <section className="shadow-card rounded-[26px] border border-border-subtle bg-surface p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-semibold text-ink">
            How Your Information Is Handled
          </h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted sm:text-base">
            {settings.privacyNoticeCopy}
          </p>
          </section>
        </Reveal>

        <Reveal delay={0.1}>
          <section className="shadow-card rounded-[26px] border border-border-subtle bg-surface p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-semibold text-ink">
            WhatsApp Communication
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            When you tap a WhatsApp button on this website, your browser opens
            WhatsApp with a suggested message. Nothing is sent automatically until
            you review and press send inside WhatsApp. Messages sent via WhatsApp
            are also subject to WhatsApp&apos;s own privacy policy.
          </p>
          </section>
        </Reveal>

        <Reveal delay={0.15}>
          <section className="space-y-3">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Analytics Preferences
            </h2>
            <PrivacyConsentControl analyticsEnabled={settings.analyticsEnabled} />
          </section>
        </Reveal>
      </div>
    </div>
  );
}
