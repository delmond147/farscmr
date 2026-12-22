import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Check,
  Headphones,
  Home,
  KeyRound,
  MessageCircle,
  Search,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import {
  getFeaturedListings,
  getPublicFoodItems,
  getPublicSiteSettings,
  getPublicTestimonials,
} from "@/lib/data/public";
import {
  buildAccommodationSearchMessage,
  buildGeneralInquiryMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";
import { HeroMedia } from "@/components/hero/HeroMedia";
import { HeroSearchPanel } from "@/components/hero/HeroSearchPanel";
import { ListingCard } from "@/components/listings/ListingCard";
import { FoodMenuGrid } from "@/components/food/FoodMenuGrid";
import { WhatsAppAction } from "@/components/whatsapp/WhatsAppAction";
import {
  ParallaxFrame,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

export const dynamic = "force-dynamic";

function renderHeroHeadline(headline: string) {
  const words = headline.trim().split(/\s+/);
  if (words.length < 2) return headline;
  const lastWord = words.pop()!;
  return (
    <>
      {words.join(" ")}{" "}
      <span className="relative inline-block font-serif italic text-[#e5cb9b]">
        {lastWord}
        <svg
          aria-hidden="true"
          viewBox="0 0 180 18"
          fill="none"
          className="absolute -bottom-2 left-0 w-full text-champagne/80"
        >
          <path
            d="M4 13.5C45 4.5 128 3 176 11.5"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      </span>
    </>
  );
}

const HIGHLIGHT_STYLES = [
  {
    icon: Home,
    bg: "bg-accent-soft",
    text: "text-violet",
    ring: "ring-violet/15",
  },
  {
    icon: Building2,
    bg: "bg-[#f3efff]",
    text: "text-[#6d28d9]",
    ring: "ring-[#6d28d9]/15",
  },
  {
    icon: Headphones,
    bg: "bg-[#eef5ff]",
    text: "text-[#2563eb]",
    ring: "ring-[#2563eb]/15",
  },
  {
    icon: Sparkles,
    bg: "bg-champagne-soft",
    text: "text-[#9c7232]",
    ring: "ring-champagne/25",
  },
];

const STEP_ICONS = [Search, Home, KeyRound];

export default async function HomePage() {
  const [settings, featuredStays, foodResult, testimonials] = await Promise.all([
    getPublicSiteSettings(),
    getFeaturedListings(6),
    getPublicFoodItems({ featuredOnly: true, limit: 3 }),
    getPublicTestimonials(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: settings.businessName,
    description: settings.tagline,
    ...(settings.email ? { email: settings.email } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    ...(settings.serviceAreas.length > 0
      ? { areaServed: settings.serviceAreas }
      : {}),
  };

  const highlightCards =
    settings.trustHighlights.length >= 4
      ? settings.trustHighlights.slice(0, 4)
      : [
          ...settings.trustHighlights,
          {
            title: "Fresh Food Menu",
            description:
              "Order freshly prepared dishes and platters directly through WhatsApp.",
          },
        ].slice(0, 4);

  const directStayWaHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildAccommodationSearchMessage(),
  );

  return (
    <div className="bg-canvas pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. Framed Architectural Boutique Hero */}
      <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
        <div className="shadow-card relative flex min-h-[580px] flex-col justify-between overflow-hidden rounded-[32px] border border-border-subtle p-5 ring-1 ring-inset ring-white/15 sm:min-h-[640px] sm:p-9 lg:p-12">
          <HeroMedia
            posterUrl={settings.heroPoster?.url || "/images/hero-villa.jpg"}
            posterAlt={
              settings.heroPoster?.altText ||
              "Modern glass residence at golden-hour twilight"
            }
            videoUrl={settings.heroVideoUrl}
          />

          {/* Top Row: Welcome eyebrow pill + Live Concierge status */}
          <Reveal
            trigger="mount"
            direction="down"
            distance={14}
            duration={0.55}
            className="relative z-10 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white shadow-xs backdrop-blur-md">
              <Home className="h-3.5 w-3.5 text-champagne" aria-hidden="true" />
              <span>Welcome to Fast and Reliable Service Cameroon</span>
            </div>

            <div className="hidden items-center gap-2 rounded-full border border-white/20 bg-[#0b0920]/45 px-4 py-1.5 text-xs font-medium text-indigo-50 shadow-xs backdrop-blur-md sm:inline-flex">
              <span
                className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]"
                aria-hidden="true"
              />
              <span>Stays &amp; Fresh Food · Direct WhatsApp Concierge</span>
            </div>
          </Reveal>

          {/* Center-Left Editorial Headline Block */}
          <Reveal
            trigger="mount"
            delay={0.12}
            duration={0.65}
            className="relative z-10 my-8 max-w-2xl lg:my-10"
          >
            <h1 className="font-serif text-4xl font-semibold leading-[1.03] tracking-[-0.02em] text-white drop-shadow-xs sm:text-6xl lg:text-[64px]">
              {renderHeroHeadline(settings.heroHeadline)}
            </h1>

            <p className="mt-5 max-w-lg text-sm font-normal leading-relaxed text-indigo-50/90 sm:text-base">
              {settings.heroSubheadline}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/stays"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-bold tracking-wide text-ink shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-champagne-soft sm:text-sm"
              >
                Explore Stays
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/food"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/12 px-6 py-3 text-xs font-semibold tracking-wide text-white shadow-xs backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/22 sm:text-sm"
              >
                <UtensilsCrossed className="h-4 w-4 text-champagne" aria-hidden="true" />
                Food Menu
              </Link>
            </div>
          </Reveal>

          {/* Bottom Floating Concierge Search Panel */}
          <Reveal
            trigger="mount"
            delay={0.24}
            duration={0.65}
            className="relative z-10 mt-4"
          >
            <HeroSearchPanel settings={settings} />
          </Reveal>
        </div>
      </section>

      {/* 2. 4-Card Editorial Service Highlights Row */}
      <section
        aria-label="Service highlights"
        className="mx-auto max-w-7xl px-4 pt-9 sm:px-6 lg:px-8"
      >
        <StaggerGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {highlightCards.map((item, idx) => {
            const style = HIGHLIGHT_STYLES[idx % HIGHLIGHT_STYLES.length];
            const Icon = style.icon;
            return (
              <StaggerItem key={item.title} liftOnHover className="h-full">
                <div className="shadow-card group relative flex h-full items-start gap-4 rounded-[22px] border border-border-subtle bg-surface p-5 transition-colors duration-300 hover:border-violet/25 hover:shadow-card-hover">
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 ${style.bg} ${style.text} ${style.ring}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-semibold text-muted/65">
                        0{idx + 1}
                      </span>
                      <h2 className="text-sm font-bold tracking-tight text-ink">
                        {item.title}
                      </h2>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">
                      {item.description}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </section>

      {/* 3. "Why Choose FARScmr" Asymmetric Editorial Split Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal direction="left" className="lg:col-span-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-violet">
              Why Choose FARScmr
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl">
              More Than Just <span className="italic text-violet">a Stay</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              We simplify finding reliable accommodation across Cameroon while
              offering freshly prepared meals—all coordinated directly with a
              real person on WhatsApp.
            </p>

            <ul className="mt-7 space-y-3.5">
              {[
                "Rooms, studios, apartments, hotels & guest houses",
                "Nightly, weekly, or monthly options in XAF",
                "Personalized sourcing matched to your area & budget",
                "Freshly prepared meals available to order via WhatsApp",
              ].map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-3 text-sm font-medium text-ink"
                >
                  <span className="btn-violet-gradient flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white">
                    <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/about"
                className="btn-indigo-luxury inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5"
              >
                Learn More
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              {directStayWaHref && (
                <a
                  href={directStayWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface px-5 py-3.5 text-sm font-semibold text-ink shadow-xs transition-all duration-300 hover:border-violet/30 hover:bg-accent-soft hover:text-violet"
                >
                  <MessageCircle className="h-4 w-4 text-whatsapp" aria-hidden="true" />
                  Ask on WhatsApp
                </a>
              )}
            </div>
          </Reveal>

          <Reveal direction="right" delay={0.1} className="lg:col-span-7">
            <div className="shadow-card relative overflow-hidden rounded-[30px] border border-border-subtle bg-surface p-3">
              <div className="relative overflow-hidden rounded-[22px] aspect-[16/10] bg-canvas-warm">
                <ParallaxFrame strength={26} className="h-full w-full">
                  <img
                    src="/images/why-choose-living.jpg"
                    alt="Bright sunlit contemporary living room interior"
                    width={1600}
                    height={1000}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </ParallaxFrame>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0e0c26]/60 to-transparent"
                />
                <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/25 bg-[#0e0c26]/65 px-4 py-3 text-white backdrop-blur-md sm:right-auto sm:max-w-md">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-champagne">
                      Personal Hospitality
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-indigo-50">
                      Direct local coordination across{" "}
                      {settings.serviceAreas.slice(0, 3).join(", ") || "Cameroon"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. Featured Stays 3-Column Gallery Grid */}
      <section
        className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12"
        aria-labelledby="featured-stays-heading"
      >
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-violet">
              Curated Portfolio
            </p>
            <h2
              id="featured-stays-heading"
              className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
            >
              Featured Stays
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Curated rooms, studios, apartments, hotels, and guest houses in{" "}
              {settings.currency}.
            </p>
          </div>

          <Link
            href="/stays"
            className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface px-5 py-2.5 text-xs font-semibold tracking-wide text-ink shadow-xs transition-all duration-300 hover:border-violet/30 hover:bg-accent-soft hover:text-violet"
          >
            View All Stays
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Reveal>

        {featuredStays.length === 0 ? (
          <div className="shadow-card mt-8 rounded-3xl border border-border-subtle bg-surface p-10 text-center">
            <p className="font-serif text-2xl font-semibold text-ink">
              New stays are being added
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              Share your area, dates, and budget on WhatsApp and we will send
              matching available options.
            </p>
            <div className="mt-6 flex justify-center">
              <WhatsAppAction
                whatsappNumber={settings.whatsappNumber}
                message={buildAccommodationSearchMessage()}
                label="Request Accommodation on WhatsApp"
                inquiryType="accommodation"
                analyticsEnabled={settings.analyticsEnabled}
                phone={settings.phone}
                email={settings.email}
              />
            </div>
          </div>
        ) : (
          <StaggerGroup className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredStays.map((listing) => (
              <StaggerItem key={listing.id} className="h-full">
                <ListingCard listing={listing} settings={settings} />
              </StaggerItem>
            ))}
          </StaggerGroup>
        )}
      </section>

      {/* 5. "How It Works" 3-Step Connected Architectural Flow */}
      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
      >
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-violet">
            How It Works
          </p>
          <h2
            id="how-it-works-heading"
            className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-5xl"
          >
            Find Your Ideal Stay in <span className="italic text-violet">3 Easy Steps</span>
          </h2>
        </Reveal>

        <ol className="relative mt-12 grid gap-6 md:grid-cols-3">
          {/* Connecting dashed line across desktop cards */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[18%] right-[18%] top-1/2 hidden -translate-y-1/2 border-t-2 border-dashed border-violet/20 md:block"
          />

          {settings.howItWorksSteps.slice(0, 3).map((step, idx) => {
            const StepIcon = STEP_ICONS[idx % STEP_ICONS.length];
            const numLabel = String(step.step).padStart(2, "0");
            return (
              <li key={step.step} className="relative z-10 flex">
                <Reveal
                  delay={idx * 0.1}
                  className="shadow-card flex h-full w-full flex-col justify-between overflow-hidden rounded-[24px] border border-border-subtle bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:border-violet/25 hover:shadow-card-hover"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-accent-soft p-1.5 ring-1 ring-violet/15">
                      <span className="btn-violet-gradient flex h-full w-full items-center justify-center rounded-full text-white">
                        <StepIcon className="h-5 w-5" aria-hidden="true" />
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className="font-serif text-4xl font-semibold leading-none text-border-subtle"
                    >
                      {numLabel}
                    </span>
                  </div>

                  <div className="mt-5">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet">
                      Step {numLabel}
                    </span>
                    <h3 className="mt-1 font-serif text-2xl font-semibold text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">
                      {step.description}
                    </p>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </section>

      {/* 6. Fresh Food & Menu Showcase */}
      <section
        className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12"
        aria-labelledby="food-highlight-heading"
      >
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-violet">
              FARScmr Kitchen
            </p>
            <h2
              id="food-highlight-heading"
              className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
            >
              Freshly Prepared Food
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Browse available plates and platters—order acceptance, final cost,
              and fulfillment are confirmed directly on WhatsApp.
            </p>
          </div>

          <Link
            href="/food"
            className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface px-5 py-2.5 text-xs font-semibold tracking-wide text-ink shadow-xs transition-all duration-300 hover:border-violet/30 hover:bg-accent-soft hover:text-violet"
          >
            View Full Menu
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Reveal>

        <div className="mt-8">
          <FoodMenuGrid
            items={foodResult.items}
            categories={foodResult.categories}
            settings={settings}
            compact
          />
        </div>
      </section>

      {/* 7. Optional CMS-Managed Testimonials (hidden until enabled + real approved quotes exist) */}
      {testimonials.length > 0 && (
        <section
          aria-labelledby="testimonials-heading"
          className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
        >
          <Reveal className="text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-violet">
              Client Stories
            </p>
            <h2
              id="testimonials-heading"
              className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
            >
              What Our Clients Say
            </h2>
          </Reveal>
          <StaggerGroup className="mt-8 grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <StaggerItem key={t.id} liftOnHover className="h-full">
                <blockquote className="shadow-card flex h-full flex-col justify-between rounded-[24px] border border-border-subtle bg-surface p-6">
                  <div>
                    <span
                      aria-hidden="true"
                      className="font-serif text-4xl leading-none text-champagne"
                    >
                      &ldquo;
                    </span>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {t.quote}
                    </p>
                  </div>
                  <footer className="mt-5 border-t border-border-subtle pt-4 text-sm font-bold text-ink">
                    {t.displayName}
                  </footer>
                </blockquote>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </section>
      )}

      {/* 8. Bottom Rounded Noir-Indigo Concierge CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <Reveal>
          <div className="bg-noir-indigo-mesh shadow-card relative overflow-hidden rounded-[32px] border border-white/10 px-6 py-11 text-white sm:px-10 sm:py-14">
            <ParallaxFrame
              strength={22}
              className="pointer-events-none !absolute inset-y-0 right-0 hidden h-full w-1/2 lg:block"
            >
              <img
                src="/images/hero-villa.jpg"
                alt=""
                aria-hidden="true"
                className="h-full w-full object-cover opacity-25 mix-blend-luminosity"
              />
            </ParallaxFrame>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0e0c26] via-[#1b174a]/85 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-champagne/50 to-transparent"
          />

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-champagne/40 bg-white/10 text-champagne backdrop-blur-xs sm:flex">
                <Home className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-champagne">
                  Direct WhatsApp Concierge
                </p>
                <h2 className="mt-1 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
                  Ready to Find Your Next Stay or Meal?
                </h2>
                <p className="mt-2 max-w-xl text-sm text-indigo-100/85">
                  Message {settings.businessName} directly on WhatsApp with your
                  preferred city, dates, budget, or food order.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <WhatsAppAction
                whatsappNumber={settings.whatsappNumber}
                message={buildAccommodationSearchMessage()}
                label="Get Started on WhatsApp"
                inquiryType="accommodation"
                analyticsEnabled={settings.analyticsEnabled}
                phone={settings.phone}
                email={settings.email}
                variant="light"
                showDisclosure={false}
                showFallbackTrigger={false}
              />
              <WhatsAppAction
                whatsappNumber={settings.whatsappNumber}
                message={buildGeneralInquiryMessage("today's food menu")}
                label="Order Food"
                inquiryType="food"
                analyticsEnabled={settings.analyticsEnabled}
                phone={settings.phone}
                email={settings.email}
                variant="whatsapp"
                showDisclosure={false}
                showFallbackTrigger={false}
              />
            </div>
          </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
