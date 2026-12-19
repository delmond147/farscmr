"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowLeft, Compass, Lock } from "lucide-react";
import { loginAction } from "@/app/admin/actions";

export default function AdminLoginPage() {
  const [state, formAction, pending] = useActionState(loginAction, null);

  return (
    <main
      id="main-content"
      className="bg-noir-indigo-mesh relative flex min-h-screen items-center justify-center px-4 py-12"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-champagne/60 to-transparent"
      />

      <div className="w-full max-w-md overflow-hidden rounded-[28px] border border-white/15 bg-surface/98 shadow-2xl backdrop-blur-xl">
        <div className="p-8 sm:p-9">
          <div
            aria-hidden="true"
            className="mb-6 h-[2px] w-16 rounded-full bg-gradient-to-r from-violet via-champagne to-transparent"
          />
          <div className="flex items-center gap-3.5">
            <div className="bg-noir-indigo-mesh flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-champagne shadow-md ring-1 ring-champagne/40">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet">
                FARScmr Concierge Studio
              </p>
              <h1 className="mt-0.5 font-serif text-3xl font-semibold text-ink">
                Admin Sign In
              </h1>
            </div>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-muted">
            Manage accommodation listings, culinary menu, media library, and site
            concierge settings.
          </p>

          <form action={formAction} className="mt-6 space-y-4">
            {state?.error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-900"
              >
                {state.error}
              </div>
            )}

            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold uppercase tracking-wider text-ink"
              >
                Email address
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="mt-1.5 w-full rounded-xl border border-border-subtle bg-canvas px-4 py-2.5 text-sm text-ink transition-colors focus:border-violet/45 focus:bg-surface focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold uppercase tracking-wider text-ink"
              >
                Password
              </label>
              <input
                id="admin-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="mt-1.5 w-full rounded-xl border border-border-subtle bg-canvas px-4 py-2.5 text-sm text-ink transition-colors focus:border-violet/45 focus:bg-surface focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={pending}
              className="btn-indigo-luxury mt-2 flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white transition-all disabled:opacity-60"
            >
              <Lock className="h-4 w-4 text-champagne" aria-hidden="true" />
              {pending ? "Signing in..." : "Sign in to Studio"}
            </button>
          </form>

          <div className="mt-6 space-y-2.5 border-t border-border-subtle pt-4 text-xs text-muted">
            <p>
              Need to reset administrator access? Run{" "}
              <code className="rounded bg-canvas px-1.5 py-0.5 font-mono text-[11px] text-ink">
                npm run admin:reset-password
              </code>{" "}
              on the server host (see{" "}
              <span className="font-medium">docs/OPERATIONS.md</span>).
            </p>
            <p>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 font-semibold text-violet hover:text-violet-dark"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Return to public website
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
