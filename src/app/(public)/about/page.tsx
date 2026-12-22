import type { Metadata } from "next";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { getPublicSiteSettings } from "@/lib/data/public";
import { buildAccommodationSearchMessage } from "@/lib/whatsapp";
import { WhatsAppAction } from "@/components/whatsapp/WhatsAppAction";
import { Reveal } from "@/components/motion/MotionPrimitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About & How It Works",
  description:
    "Learn how our accommodation sourcing service works, our service areas, fee transparency, and how we connect you with suitable stays.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const settings = await getPublicSiteSettings();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <Reveal trigger="mount">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-violet">
          About Us
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          About {settings.businessName}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted">
          {settings.tagline}
        </p>
      </Reveal>

      <div className="mt-10 space-y-8">
        <Reveal>
          <section className="shadow-card rounded-[26px] border border-border-subtle bg-surface p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
              Our Role as Your Accommodation Agent
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted sm:text-base">
              {settings.aboutCopy}
            </p>
          </section>
        </Reveal>

        <Reveal delay={0.05}>
          <section className="shadow-card rounded-[26px] border border-border-subtle bg-surface p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
              How Sourcing Works
            </h2>
            <ol className="mt-5 space-y-4">
              {settings.howItWorksSteps.map((step, idx) => (
                <li key={step.step}>
                  <Reveal
                    delay={idx * 0.08}
                    className="flex items-start gap-4 rounded-2xl border border-border-subtle bg-canvas p-4 sm:p-5"
                  >
                    <span className="btn-violet-gradient flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-serif text-base font-semibold text-white">
                      {step.step}
                    </span>
                    <div>
                      <h3 className="font-semibold text-ink">{step.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted">
                        {step.description}
                      </p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </section>
        </Reveal>

        <Reveal delay={0.05}>
          <section className="shadow-card rounded-[26px] border border-border-subtle bg-surface p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
              Pricing &amp; Fee Transparency
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted sm:text-base">
              {settings.feesPolicyCopy}
            </p>
          </section>
        </Reveal>

        {settings.serviceAreas.length > 0 && (
          <Reveal delay={0.05}>
            <section className="shadow-card rounded-[26px] border border-border-subtle bg-surface p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
                Service Areas
              </h2>
              <ul className="mt-4 flex flex-wrap gap-2.5">
                {settings.serviceAreas.map((area) => (
                  <li
                    key={area}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-canvas px-4 py-1.5 text-sm font-medium text-ink"
                  >
                    <MapPin className="h-3.5 w-3.5 text-champagne" aria-hidden="true" />
                    {area}
                  </li>
                ))}
              </ul>
            </section>
          </Reveal>
        )}

        <Reveal delay={0.05}>
          <section className="bg-noir-indigo-mesh shadow-card relative overflow-hidden rounded-[30px] border border-white/10 p-7 text-white sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-champagne/50 to-transparent"
          />
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-champagne">
            Personal Concierge
          </p>
          <h2 className="mt-1.5 font-serif text-3xl font-semibold">
            Ready to start your search?
          </h2>
          <p className="mt-2 max-w-xl text-sm text-indigo-100/85">
            Browse our current stays catalogue or send your requirements directly
            on WhatsApp.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <WhatsAppAction
              whatsappNumber={settings.whatsappNumber}
              message={buildAccommodationSearchMessage()}
              label="Message Us on WhatsApp"
              inquiryType="accommodation"
              analyticsEnabled={settings.analyticsEnabled}
              phone={settings.phone}
              email={settings.email}
              variant="light"
              showDisclosure={false}
              showFallbackTrigger={false}
            />
            <Link
              href="/stays"
              className="rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            >
              Browse Stays
            </Link>
          </div>
          </section>
        </Reveal>
      </div>
    </div>
  );
}
