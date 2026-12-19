"use client";

import { useState } from "react";
import {
  PROPERTY_TYPES,
  PROPERTY_TYPE_LABELS,
  type PublicSiteSettings,
} from "@/lib/types";
import {
  buildAccommodationSearchMessage,
  buildGeneralInquiryMessage,
} from "@/lib/whatsapp";
import { WhatsAppAction } from "../whatsapp/WhatsAppAction";

const fieldClass =
  "mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink transition-colors focus:border-violet/45 focus:bg-surface focus:outline-none";

export function ContactInquiryBuilder({
  settings,
}: {
  settings: PublicSiteSettings;
}) {
  const [mode, setMode] = useState<"accommodation" | "general">("accommodation");
  const [propertyType, setPropertyType] = useState("all");
  const [area, setArea] = useState("");
  const [dates, setDates] = useState("");
  const [budget, setBudget] = useState("");
  const [guests, setGuests] = useState("");
  const [notes, setNotes] = useState("");

  const message =
    mode === "accommodation"
      ? buildAccommodationSearchMessage({
          propertyType: propertyType === "all" ? undefined : propertyType,
          area,
          dates,
          budget,
          guests,
          notes,
        })
      : buildGeneralInquiryMessage(notes || undefined);

  return (
    <div className="shadow-card overflow-hidden rounded-[26px] border border-border-subtle bg-surface">
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-accent via-violet to-champagne"
      />
      <div className="p-6 sm:p-8">
        <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-border-subtle bg-canvas p-1">
          <button
            type="button"
            onClick={() => setMode("accommodation")}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
              mode === "accommodation"
                ? "btn-indigo-luxury text-white"
                : "text-muted hover:text-ink"
            }`}
          >
            Accommodation Request
          </button>
          <button
            type="button"
            onClick={() => setMode("general")}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
              mode === "general"
                ? "btn-indigo-luxury text-white"
                : "text-muted hover:text-ink"
            }`}
          >
            Food / General Question
          </button>
        </div>

        <p className="mt-4 text-xs text-muted">
          All fields below are optional—you can leave them blank and open WhatsApp
          immediately.
        </p>

        {mode === "accommodation" ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="c-type"
                className="block text-xs font-semibold text-ink"
              >
                Property type <span className="font-normal text-muted">(optional)</span>
              </label>
              <select
                id="c-type"
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className={fieldClass}
              >
                <option value="all">Any type</option>
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {PROPERTY_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="c-area"
                className="block text-xs font-semibold text-ink"
              >
                Preferred area <span className="font-normal text-muted">(optional)</span>
              </label>
              <input
                id="c-area"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g., Bonapriso, Bastos, Molyko"
                className={fieldClass}
              />
            </div>

            <div>
              <label
                htmlFor="c-dates"
                className="block text-xs font-semibold text-ink"
              >
                Dates or duration{" "}
                <span className="font-normal text-muted">(optional)</span>
              </label>
              <input
                id="c-dates"
                value={dates}
                onChange={(e) => setDates(e.target.value)}
                placeholder="e.g., 5–9 Feb or 2 weeks"
                className={fieldClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="c-budget"
                  className="block text-xs font-semibold text-ink"
                >
                  Budget ({settings.currency})
                </label>
                <input
                  id="c-budget"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="e.g., 45,000/night"
                  className={fieldClass}
                />
              </div>
              <div>
                <label
                  htmlFor="c-guests"
                  className="block text-xs font-semibold text-ink"
                >
                  Guests
                </label>
                <input
                  id="c-guests"
                  type="number"
                  min={1}
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  placeholder="e.g., 2"
                  className={fieldClass}
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="c-notes"
                className="block text-xs font-semibold text-ink"
              >
                Additional preferences{" "}
                <span className="font-normal text-muted">(optional)</span>
              </label>
              <textarea
                id="c-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Ground floor, workspace, parking..."
                className={fieldClass}
              />
            </div>
          </div>
        ) : (
          <div className="mt-5">
            <label
              htmlFor="c-topic"
              className="block text-xs font-semibold text-ink"
            >
              How can we help? <span className="font-normal text-muted">(optional)</span>
            </label>
            <textarea
              id="c-topic"
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ask about food availability, group orders, or general questions..."
              className={fieldClass}
            />
          </div>
        )}

        <div className="mt-6">
          <WhatsAppAction
            whatsappNumber={settings.whatsappNumber}
            message={message}
            label="Open Pre-filled Message in WhatsApp"
            inquiryType={mode === "accommodation" ? "accommodation" : "general"}
            analyticsEnabled={settings.analyticsEnabled}
            phone={settings.phone}
            email={settings.email}
            fullWidth
          />
        </div>
      </div>
    </div>
  );
}
