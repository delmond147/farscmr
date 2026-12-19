"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Plus, Trash2 } from "lucide-react";
import {
  deleteTestimonialAction,
  saveTestimonialAction,
  toggleTestimonialApprovalAction,
} from "@/app/admin/actions";

export interface TestimonialRow {
  id: string;
  quote: string;
  displayName: string;
  approved: boolean;
  sortOrder: number;
}

export function TestimonialsManager({
  items,
  testimonialsEnabled,
}: {
  items: TestimonialRow[];
  testimonialsEnabled: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [quote, setQuote] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [approved, setApproved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await saveTestimonialAction({
        data: { quote, displayName, approved, sortOrder: items.length },
      });
      if (!res.ok) {
        setError(res.error || "Unable to add testimonial.");
        return;
      }
      setQuote("");
      setDisplayName("");
      setApproved(false);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div
        className={`rounded-2xl border p-4 text-sm ${
          testimonialsEnabled
            ? "border-emerald-200 bg-emerald-50 text-emerald-950"
            : "border-border-subtle bg-surface text-muted"
        }`}
      >
        Testimonials are currently{" "}
        <strong>{testimonialsEnabled ? "enabled" : "disabled"}</strong> in Site
        Settings. Only add genuine customer quotes with explicit permission to
        publish.
      </div>

      <form
        onSubmit={handleAdd}
        className="shadow-card space-y-4 rounded-[24px] border border-border-subtle bg-surface p-6"
      >
        <h2 className="font-serif text-2xl font-semibold text-ink">
          Add Approved Testimonial
        </h2>
        {error && (
          <p role="alert" className="text-xs font-medium text-red-700">
            {error}
          </p>
        )}
        <div>
          <label htmlFor="t-quote" className="block text-sm font-medium text-ink">
            Customer quote
          </label>
          <textarea
            id="t-quote"
            rows={3}
            required
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            placeholder="Exact quote supplied by a genuine customer..."
            className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
          <div>
            <label
              htmlFor="t-name"
              className="block text-sm font-medium text-ink"
            >
              Display name
            </label>
            <input
              id="t-name"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g., A. Mensah"
              className="mt-1 w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={approved}
              onChange={(e) => setApproved(e.target.checked)}
            />
            Customer permission confirmed (approved for public display)
          </label>
        </div>
        <button
          type="submit"
          disabled={pending}
          className="btn-indigo-luxury inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          Add testimonial
        </button>
      </form>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-border-subtle bg-surface p-8 text-center text-sm text-muted">
          No testimonials recorded yet.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="shadow-card flex flex-col gap-3 rounded-[22px] border border-border-subtle bg-surface p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-sm italic text-ink">&ldquo;{item.quote}&rdquo;</p>
                <p className="mt-1 text-xs font-semibold text-muted">
                  — {item.displayName}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    startTransition(async () => {
                      await toggleTestimonialApprovalAction(
                        item.id,
                        !item.approved,
                      );
                      router.refresh();
                    })
                  }
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                    item.approved
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-border-subtle bg-canvas text-muted"
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {item.approved ? "Approved" : "Pending approval"}
                </button>
                <button
                  type="button"
                  disabled={pending}
                  aria-label="Delete testimonial"
                  onClick={() => {
                    if (window.confirm("Remove this testimonial?")) {
                      startTransition(async () => {
                        await deleteTestimonialAction(item.id);
                        router.refresh();
                      });
                    }
                  }}
                  className="rounded-xl border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
