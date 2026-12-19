export default function StaysLoading() {
  return (
    <div
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14"
      aria-busy="true"
      aria-label="Loading accommodation listings"
    >
      <div className="h-3 w-28 animate-pulse rounded-full bg-canvas-warm" />
      <div className="mt-3 h-10 w-72 animate-pulse rounded-xl bg-canvas-warm" />
      <div className="mt-3 h-4 w-96 max-w-full animate-pulse rounded-lg bg-canvas-warm" />
      <div className="mt-8 h-28 animate-pulse rounded-[24px] bg-surface shadow-card" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div
            key={n}
            className="shadow-card overflow-hidden rounded-[24px] border border-border-subtle bg-surface p-3"
          >
            <div className="aspect-[4/3] animate-pulse rounded-[18px] bg-canvas-warm" />
            <div className="space-y-3 px-2.5 pb-2 pt-4">
              <div className="h-3 w-24 animate-pulse rounded bg-canvas-warm" />
              <div className="h-6 w-3/4 animate-pulse rounded bg-canvas-warm" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-canvas-warm" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
