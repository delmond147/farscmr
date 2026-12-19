import Link from "next/link";
import { ArrowUpRight, Compass, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { PublicSiteSettings } from "@/lib/types";
import {
  buildGeneralInquiryMessage,
  buildWhatsAppUrl,
  formatWhatsAppDisplay,
} from "@/lib/whatsapp";

export function SiteFooter({ settings }: { settings: PublicSiteSettings }) {
  const socials = [
    { label: "Instagram", href: settings.socialLinks.instagram },
    { label: "Facebook", href: settings.socialLinks.facebook },
    { label: "TikTok", href: settings.socialLinks.tiktok },
    { label: "X", href: settings.socialLinks.x },
  ].filter((s) => Boolean(s.href));

  const waHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildGeneralInquiryMessage(),
  );

  return (
    <footer className="bg-noir-indigo-mesh relative overflow-hidden border-t border-white/10 text-white">
      <div
        aria-hidden="true"
        className="h-[1px] w-full bg-gradient-to-r from-transparent via-champagne/45 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              {settings.logo ? (
                <img
                  src={settings.logo.url}
                  alt={settings.logo.altText || settings.businessName}
                  className="h-10 w-auto max-w-[150px] rounded-lg bg-white/95 p-1 object-contain"
                />
              ) : (
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-champagne/40 bg-white/10 text-champagne backdrop-blur-xs">
                  <Compass className="h-5 w-5" aria-hidden="true" />
                </span>
              )}
              <div>
                <p className="font-serif text-xl font-semibold tracking-tight text-white sm:text-2xl">
                  {settings.businessName}
                </p>
              </div>
            </div>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-indigo-100/75">
              {settings.tagline}
            </p>

            {settings.serviceAreas.length > 0 && (
              <div className="mt-5">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-champagne">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  Service Areas
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {settings.serviceAreas.map((area) => (
                    <span
                      key={area}
                      className="rounded-full border border-white/12 bg-white/6 px-3 py-1 text-xs font-medium text-indigo-100/90"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="md:col-span-3">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-champagne">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-indigo-100/80">
              <li>
                <Link
                  href="/stays"
                  className="inline-flex items-center gap-1 transition-colors hover:text-white"
                >
                  Accommodation Listings
                </Link>
              </li>
              <li>
                <Link
                  href="/food"
                  className="inline-flex items-center gap-1 transition-colors hover:text-white"
                >
                  Food &amp; Menu
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1 transition-colors hover:text-white"
                >
                  About &amp; How It Works
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1 transition-colors hover:text-white"
                >
                  Contact &amp; Inquiries
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="inline-flex items-center gap-1 transition-colors hover:text-white"
                >
                  Privacy Notice
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-champagne">
              Direct Concierge
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-indigo-100/80">
              {settings.whatsappNumber && (
                <li className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/8 text-emerald-300">
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-indigo-200/65">
                      WhatsApp
                    </p>
                    {waHref ? (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-sm font-semibold text-white transition-colors hover:text-champagne"
                      >
                        {formatWhatsAppDisplay(settings.whatsappNumber)}
                      </a>
                    ) : (
                      <span className="font-mono text-sm font-semibold text-white">
                        {formatWhatsAppDisplay(settings.whatsappNumber)}
                      </span>
                    )}
                  </div>
                </li>
              )}

              {settings.phone && (
                <li className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/8 text-champagne">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <a
                    href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}
                    className="transition-colors hover:text-white"
                  >
                    {settings.phone}
                  </a>
                </li>
              )}

              {settings.email && (
                <li className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/8 text-champagne">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <a
                    href={`mailto:${settings.email}`}
                    className="truncate transition-colors hover:text-white"
                  >
                    {settings.email}
                  </a>
                </li>
              )}

              {settings.businessHours && (
                <li className="pt-1 text-xs text-indigo-200/70">
                  Hours: {settings.businessHours}
                </li>
              )}
            </ul>

            {socials.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:border-champagne/50 hover:bg-white/15"
                  >
                    {s.label}
                    <ArrowUpRight className="h-3 w-3 opacity-75" aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/12 pt-6 text-xs text-indigo-200/65 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {settings.businessName}. Availability,
            pricing, viewings, and food orders are confirmed directly via WhatsApp.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="transition-colors hover:text-white">
              Privacy &amp; Consent
            </Link>
            <Link href="/admin" className="transition-colors hover:text-white">
              Admin CMS
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
