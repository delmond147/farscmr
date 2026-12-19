import Link from "next/link";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="flex min-h-[75vh] flex-col items-center justify-center px-4 py-16 text-center"
    >
      <p className="rounded-full border border-violet/20 bg-accent-soft px-4 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-violet">
        404 · Not Found
      </p>
      <h1 className="mt-4 font-serif text-4xl font-semibold text-ink sm:text-5xl">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
        The listing or page you requested may have been moved, archived, or does
        not exist.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="btn-indigo-luxury rounded-full px-6 py-2.5 text-sm font-semibold text-white"
        >
          Back to Home
        </Link>
        <Link
          href="/stays"
          className="rounded-full border border-border-subtle bg-surface px-6 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-accent-soft"
        >
          Browse Stays
        </Link>
      </div>
    </main>
  );
}
