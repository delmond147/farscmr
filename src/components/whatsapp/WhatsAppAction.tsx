"use client";

import { useEffect, useId, useState } from "react";
import { Check, Copy, ExternalLink, Mail, MessageCircle, Phone, X } from "lucide-react";
import { trackEvent, type WhatsAppInquiryType } from "@/lib/analytics";
import { buildWhatsAppUrl, formatWhatsAppDisplay } from "@/lib/whatsapp";

export interface WhatsAppActionProps {
  whatsappNumber: string;
  message: string;
  label: string;
  inquiryType: WhatsAppInquiryType;
  targetId?: string;
  analyticsEnabled: boolean;
  phone?: string | null;
  email?: string | null;
  variant?: "primary" | "whatsapp" | "outline" | "light" | "compact";
  fullWidth?: boolean;
  showDisclosure?: boolean;
  showFallbackTrigger?: boolean;
  className?: string;
}

export function WhatsAppAction({
  whatsappNumber,
  message,
  label,
  inquiryType,
  targetId,
  analyticsEnabled,
  phone,
  email,
  variant = "whatsapp",
  fullWidth = false,
  showDisclosure = true,
  showFallbackTrigger = true,
  className = "",
}: WhatsAppActionProps) {
  const [fallbackOpen, setFallbackOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const dialogTitleId = useId();

  const href = buildWhatsAppUrl(whatsappNumber, message);
  const displayNumber = formatWhatsAppDisplay(whatsappNumber);

  useEffect(() => {
    if (!fallbackOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFallbackOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fallbackOpen]);

  const handleTrack = () => {
    trackEvent(
      "whatsapp_clicked",
      { inquiryType, targetId },
      { analyticsEnabled },
    );
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback not supported
    }
  };

  const baseStyles =
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-wide transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2";
  const variantStyles = {
    whatsapp:
      "bg-whatsapp text-white hover:bg-whatsapp-hover px-6 py-3.5 text-sm shadow-[0_12px_28px_-10px_rgba(18,140,126,0.5)]",
    primary:
      "btn-indigo-luxury text-white px-6 py-3.5 text-sm",
    light:
      "bg-white text-ink hover:bg-champagne-soft px-6 py-3.5 text-sm shadow-lg",
    outline:
      "border border-border-subtle bg-surface text-ink hover:border-violet/35 hover:bg-accent-soft px-5 py-2.5 text-sm shadow-xs",
    compact:
      "bg-whatsapp text-white hover:bg-whatsapp-hover px-4 py-2.5 text-xs shadow-sm",
  }[variant];

  return (
    <div className={`${fullWidth ? "w-full" : "inline-flex flex-col"} ${className}`}>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleTrack}
          className={`${baseStyles} ${variantStyles} ${fullWidth ? "w-full" : ""}`}
        >
          <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{label}</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
        </a>
      ) : (
        <button
          type="button"
          onClick={() => setFallbackOpen(true)}
          className={`${baseStyles} ${variantStyles} ${fullWidth ? "w-full" : ""}`}
        >
          <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Contact Details &amp; Message</span>
        </button>
      )}

      {(showDisclosure || showFallbackTrigger) && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-muted">
          {showDisclosure && (
            <span>
              Opens WhatsApp—nothing is sent until you review and send it.
            </span>
          )}
          {showFallbackTrigger && (
            <button
              type="button"
              onClick={() => setFallbackOpen(true)}
              className="font-medium underline decoration-border-subtle underline-offset-2 transition-colors hover:text-ink"
            >
              Can&apos;t open WhatsApp?
            </button>
          )}
        </div>
      )}

      {fallbackOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e0c26]/65 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby={dialogTitleId}
          onClick={(e) => {
            if (e.target === e.currentTarget) setFallbackOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-3xl border border-border-subtle bg-surface p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-violet">
                  Direct Concierge
                </p>
                <h2
                  id={dialogTitleId}
                  className="mt-1 font-serif text-2xl font-semibold text-ink"
                >
                  Direct Contact &amp; Message
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Copy your prepared message and reach us directly if WhatsApp did
                  not open automatically.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFallbackOpen(false)}
                aria-label="Close contact fallback dialog"
                className="rounded-full border border-border-subtle p-1.5 text-muted transition-colors hover:bg-canvas hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {displayNumber && (
                <div className="rounded-2xl border border-border-subtle bg-canvas p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
                    WhatsApp Number
                  </p>
                  <p className="mt-1 font-mono text-base font-bold text-ink">
                    {displayNumber}
                  </p>
                </div>
              )}

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor={`${dialogTitleId}-msg`}
                    className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted"
                  >
                    Prepared Message
                  </label>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-3 py-1 text-xs font-semibold text-ink transition-colors hover:bg-accent-soft"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-whatsapp" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy message
                      </>
                    )}
                  </button>
                </div>
                <textarea
                  id={`${dialogTitleId}-msg`}
                  readOnly
                  rows={4}
                  value={message}
                  className="w-full rounded-2xl border border-border-subtle bg-canvas p-3.5 text-sm text-ink"
                />
              </div>

              {(phone || email) && (
                <div className="flex flex-wrap gap-2 border-t border-border-subtle pt-4">
                  {phone && (
                    <a
                      href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-canvas"
                    >
                      <Phone className="h-3.5 w-3.5 text-violet" />
                      {phone}
                    </a>
                  )}
                  {email && (
                    <a
                      href={`mailto:${email}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-canvas"
                    >
                      <Mail className="h-3.5 w-3.5 text-violet" />
                      {email}
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
