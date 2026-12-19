"use client";

import { useEffect, useId, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp, ExternalLink, MessageCircle, Send, X } from "lucide-react";
import { trackEvent, type WhatsAppInquiryType } from "@/lib/analytics";
import type { PublicSiteSettings } from "@/lib/types";
import {
  buildAccommodationSearchMessage,
  buildGeneralInquiryMessage,
  buildWhatsAppUrl,
  formatWhatsAppDisplay,
} from "@/lib/whatsapp";

type QuickTopic = "accommodation" | "food" | "general";

export function FloatingConciergeDock({
  settings,
}: {
  settings: PublicSiteSettings;
}) {
  const pathname = usePathname();
  const dialogTitleId = useId();

  const [showBackToTop, setShowBackToTop] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [topic, setTopic] = useState<QuickTopic>(() =>
    pathname.startsWith("/food") ? "food" : "accommodation",
  );
  const [note, setNote] = useState("");

  useEffect(() => {
    setTopic(pathname.startsWith("/food") ? "food" : "accommodation");
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 340);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!chatOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setChatOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [chatOpen]);

  const scrollToTop = () => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  const trimmedNote = note.trim();
  const message =
    topic === "accommodation"
      ? buildAccommodationSearchMessage(
          trimmedNote ? { notes: trimmedNote } : undefined,
        )
      : topic === "food"
        ? buildGeneralInquiryMessage(
            trimmedNote || "today's food menu and ordering",
          )
        : buildGeneralInquiryMessage(trimmedNote || undefined);

  const waHref = buildWhatsAppUrl(settings.whatsappNumber, message);
  const displayNumber = formatWhatsAppDisplay(settings.whatsappNumber);
  const inquiryType: WhatsAppInquiryType = topic;

  // Lift above the mobile sticky CTA bar on stay detail pages
  const isStayDetail =
    pathname.startsWith("/stays/") && pathname !== "/stays";
  const dockPositionClass = isStayDetail
    ? "bottom-24 right-4 lg:bottom-6 lg:right-6"
    : "bottom-5 right-4 sm:bottom-6 sm:right-6";

  return (
    <div
      className={`fixed z-[35] flex flex-col items-end gap-2.5 ${dockPositionClass}`}
    >
      {/* Live WhatsApp Concierge Popover */}
      {chatOpen && (
        <section
          role="dialog"
          aria-modal="false"
          aria-labelledby={dialogTitleId}
          className="shadow-card-hover w-[340px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-[24px] border border-border-subtle bg-surface"
        >
          <div className="bg-noir-indigo-mesh relative px-5 py-4 text-white">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-champagne/45 to-transparent"
            />
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-champagne">
                    Live WhatsApp Concierge
                  </span>
                </div>
                <h2
                  id={dialogTitleId}
                  className="mt-1 font-serif text-xl font-semibold tracking-tight text-white"
                >
                  FARScmr Direct Help
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label="Close live WhatsApp chat"
                className="rounded-full border border-white/15 bg-white/10 p-1.5 text-white transition-colors hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="space-y-4 p-4">
            <div className="rounded-2xl border border-border-subtle bg-canvas p-3.5 text-xs leading-relaxed text-ink">
              Hello! Looking for a stay in Cameroon or today&apos;s freshly
              prepared dishes? Choose a topic below and start chatting directly on
              WhatsApp.
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-muted">
                How can we help?
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "accommodation", label: "Find a Stay" },
                    { id: "food", label: "Order Food" },
                    { id: "general", label: "General Help" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTopic(item.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      topic === item.id
                        ? "btn-indigo-luxury text-white"
                        : "border border-border-subtle bg-canvas text-ink hover:bg-accent-soft"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor={`${dialogTitleId}-note`}
                className="block text-[11px] font-bold uppercase tracking-[0.15em] text-muted"
              >
                Quick note <span className="font-normal lowercase">(optional)</span>
              </label>
              <textarea
                id={`${dialogTitleId}-note`}
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  topic === "accommodation"
                    ? "City, dates, or budget (e.g., Bonapriso, 2 nights)..."
                    : topic === "food"
                      ? "Dish name, quantity, or delivery area..."
                      : "Write your question here..."
                }
                className="mt-1.5 w-full resize-none rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-xs text-ink placeholder:text-muted/70 transition-colors focus:border-violet/45 focus:bg-surface focus:outline-none"
              />
            </div>

            {waHref ? (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent(
                    "whatsapp_clicked",
                    { inquiryType },
                    { analyticsEnabled: settings.analyticsEnabled },
                  )
                }
                className="flex w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-5 py-3 text-xs font-semibold tracking-wide text-white shadow-[0_12px_26px_-10px_rgba(18,140,126,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-whatsapp-hover"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Start Chat on WhatsApp</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
              </a>
            ) : (
              <div className="rounded-xl border border-border-subtle bg-canvas p-3 text-xs text-muted">
                {displayNumber ? (
                  <>
                    WhatsApp: <strong className="font-mono text-ink">{displayNumber}</strong>
                  </>
                ) : (
                  "WhatsApp number can be configured in Admin Settings."
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Back to Top Button */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Back to top"
        title="Back to top"
        className={`flex h-11 w-11 items-center justify-center rounded-full border border-border-subtle bg-surface/92 text-ink shadow-card backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-violet/40 hover:bg-accent-soft hover:text-violet ${
          showBackToTop
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-3 opacity-0"
        }`}
      >
        <ArrowUp className="h-4 w-4" aria-hidden="true" />
      </button>

      {/* Live WhatsApp Chat Launcher Button */}
      <button
        type="button"
        onClick={() => setChatOpen((prev) => !prev)}
        aria-expanded={chatOpen}
        aria-label={chatOpen ? "Close live WhatsApp chat" : "Open live WhatsApp chat"}
        className="group flex items-center gap-2.5 rounded-full border border-white/25 bg-whatsapp px-4 py-3 text-xs font-semibold tracking-wide text-white shadow-[0_18px_40px_-10px_rgba(18,140,126,0.65)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-whatsapp-hover sm:px-5"
      >
        <span className="relative flex h-2 w-2 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-200 opacity-80" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
        </span>
        <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">Live WhatsApp Chat</span>
        <span className="sm:hidden">WhatsApp</span>
      </button>
    </div>
  );
}
