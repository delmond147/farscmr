import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getPublicSiteSettings } from "@/lib/data/public";
import { formatWhatsAppDisplay } from "@/lib/whatsapp";
import { ContactInquiryBuilder } from "@/components/contact/ContactInquiryBuilder";
import { Reveal } from "@/components/motion/MotionPrimitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & Inquiries",
  description:
    "Send an accommodation sourcing request or food inquiry via WhatsApp, or use our direct phone and email contact details.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await getPublicSiteSettings();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <Reveal trigger="mount" className="max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-violet">
          Get in Touch
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          Contact &amp; Quick Inquiry
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
          Tell us what kind of stay or food order you are looking for and
          continue directly in WhatsApp.
        </p>
      </Reveal>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <Reveal trigger="mount" direction="left" delay={0.08} className="lg:col-span-7">
          <ContactInquiryBuilder settings={settings} />
        </Reveal>

        <Reveal trigger="mount" direction="right" delay={0.14} className="lg:col-span-5">
          <aside className="space-y-4">
          <div className="shadow-card overflow-hidden rounded-[26px] border border-border-subtle bg-surface">
            <div
              aria-hidden="true"
              className="h-1 w-full bg-gradient-to-r from-accent via-violet to-champagne"
            />
            <div className="p-6 sm:p-7">
              <h2 className="font-serif text-2xl font-semibold text-ink">
                Direct Contact Details
              </h2>
              <ul className="mt-5 space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-whatsapp">
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold text-ink">WhatsApp</p>
                    <p className="font-mono text-muted">
                      {formatWhatsAppDisplay(settings.whatsappNumber) ||
                        "Configured in Admin Settings"}
                    </p>
                  </div>
                </li>

                {settings.phone && (
                  <li className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-violet">
                      <Phone className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-semibold text-ink">Phone</p>
                      <a
                        href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}
                        className="text-muted transition-colors hover:text-ink"
                      >
                        {settings.phone}
                      </a>
                    </div>
                  </li>
                )}

                {settings.email && (
                  <li className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-violet">
                      <Mail className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-semibold text-ink">Email</p>
                      <a
                        href={`mailto:${settings.email}`}
                        className="text-muted transition-colors hover:text-ink"
                      >
                        {settings.email}
                      </a>
                    </div>
                  </li>
                )}

                {settings.businessHours && (
                  <li className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-champagne-soft text-[#9c7232]">
                      <Clock className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-semibold text-ink">Business Hours</p>
                      <p className="text-muted">{settings.businessHours}</p>
                    </div>
                  </li>
                )}

                {settings.serviceAreas.length > 0 && (
                  <li className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-champagne-soft text-[#9c7232]">
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-semibold text-ink">Service Areas</p>
                      <p className="text-muted">
                        {settings.serviceAreas.join(", ")}
                      </p>
                    </div>
                  </li>
                )}
              </ul>
            </div>
          </div>
          </aside>
        </Reveal>
      </div>
    </div>
  );
}
