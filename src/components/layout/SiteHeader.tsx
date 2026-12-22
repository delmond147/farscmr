"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Compass, Menu, MessageCircle, X } from "lucide-react";
import type { PublicSiteSettings } from "@/lib/types";
import { buildGeneralInquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { trackEvent } from "@/lib/analytics";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/stays", label: "Stays" },
  { href: "/food", label: "Food" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ settings }: { settings: PublicSiteSettings }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const waHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildGeneralInquiryMessage(),
  );

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle/80 bg-surface/85 backdrop-blur-xl">
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-gradient-to-r from-accent via-violet to-champagne/80"
      />
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Luxury Brand Lockup */}
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-3 text-ink transition-opacity hover:opacity-90"
        >
          {settings.logo ? (
            <img
              src={settings.logo.url}
              alt={settings.logo.altText || settings.businessName}
              className="h-10 w-auto max-w-[150px] shrink-0 object-contain"
            />
          ) : (
            <span className="bg-noir-indigo-mesh relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-sm ring-1 ring-champagne/40 transition-transform duration-300 group-hover:scale-[1.03]">
              <Compass className="h-5 w-5 text-champagne" aria-hidden="true" />
            </span>
          )}
          <span className="min-w-0 leading-tight">
            <span className="flex items-center gap-1.5">
              <span className="truncate font-serif text-xl font-semibold tracking-tight text-ink sm:text-[22px]">
                FARScmr
              </span>
              <span className="hidden rounded-full border border-champagne/35 bg-champagne-soft px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#8a652d] sm:inline-block">
                Concierge
              </span>
            </span>
            <span className="hidden truncate text-[11px] font-medium tracking-wide text-muted sm:block">
              Fast And Reliable Service Cameroon
            </span>
          </span>
        </Link>

        {/* Centered Editorial Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : item.href !== "/#how-it-works" && pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-1.5 text-[13px] tracking-wide transition-colors ${
                  active
                    ? "font-semibold text-ink"
                    : "font-medium text-muted hover:text-ink"
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-active-indicator"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-1 h-[2px] rounded-full bg-gradient-to-r from-violet to-champagne"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Luxury Concierge CTA */}
        <div className="flex items-center gap-2.5">
          {waHref ? (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent(
                  "whatsapp_clicked",
                  { inquiryType: "general" },
                  { analyticsEnabled: settings.analyticsEnabled },
                )
              }
              className="btn-indigo-luxury hidden items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold tracking-wide text-white transition-all duration-300 hover:-translate-y-0.5 sm:inline-flex"
            >
              <span
                className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]"
                aria-hidden="true"
              />
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>WhatsApp Us</span>
            </a>
          ) : (
            <Link
              href="/contact"
              className="btn-indigo-luxury hidden rounded-full px-5 py-2.5 text-xs font-semibold tracking-wide text-white transition-all duration-300 hover:-translate-y-0.5 sm:inline-flex"
            >
              Get Started
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex items-center justify-center rounded-full border border-border-subtle bg-surface p-2 text-ink shadow-xs transition-colors hover:bg-accent-soft lg:hidden"
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-border-subtle bg-surface/98 px-4 pb-6 pt-3 backdrop-blur-xl lg:hidden"
          >
          <ul className="space-y-1">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : item.href !== "/#how-it-works" && pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-sm transition-colors ${
                      active
                        ? "bg-accent-soft font-semibold text-accent"
                        : "font-medium text-ink hover:bg-canvas"
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-violet"
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 border-t border-border-subtle pt-4">
            {waHref ? (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent(
                    "whatsapp_clicked",
                    { inquiryType: "general" },
                    { analyticsEnabled: settings.analyticsEnabled },
                  )
                }
                className="btn-indigo-luxury flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Chat on WhatsApp
              </a>
            ) : (
              <Link
                href="/contact"
                className="btn-indigo-luxury flex w-full items-center justify-center rounded-full px-5 py-3 text-sm font-semibold text-white"
              >
                Get Started
              </Link>
            )}
          </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
