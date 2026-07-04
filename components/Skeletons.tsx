/**
 * Lightweight loading skeletons used as <Suspense> fallbacks so pages stream:
 * the static shell renders instantly and each data section fills in when ready.
 * Server components (no client JS) — just animated gray placeholders.
 */

function Block({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-gray-100 ${className}`} />;
}

export function MetricsSkeleton() {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <Block className="h-4 w-24" />
          <Block className="mt-4 h-8 w-12" />
        </div>
      ))}
    </section>
  );
}

export function TableSkeleton() {
  return (
    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm xl:col-span-2">
      <div className="border-b border-gray-200 px-5 py-4">
        <Block className="h-4 w-32" />
      </div>
      <div className="divide-y divide-gray-100">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-5 py-4">
            <Block className="h-4 w-40" />
            <Block className="h-4 flex-1" />
            <Block className="h-6 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function ActivitySkeleton() {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <Block className="h-4 w-28" />
      <div className="mt-4 space-y-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex gap-3">
            <Block className="mt-1.5 h-2 w-2 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1">
              <Block className="h-3.5 w-full" />
              <Block className="mt-1.5 h-3 w-24" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function MattersSkeleton() {
  return (
    <section>
      <Block className="mb-3 h-4 w-40" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <Block className="h-4 w-32" />
                <Block className="mt-2 h-3 w-40" />
                <Block className="mt-3 h-6 w-24 rounded-full" />
              </div>
              <Block className="h-9 w-36 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ChecklistSkeleton() {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-2">
        <Block className="h-6 w-20 rounded-full" />
        <Block className="h-6 w-24 rounded-full" />
        <Block className="h-6 w-20 rounded-full" />
      </div>
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <Block className="h-7 w-48" />
        <Block className="mt-2 h-4 w-64" />
        <Block className="mt-5 h-2 w-full rounded-full" />
      </div>
      {Array.from({ length: 2 }).map((_, s) => (
        <section key={s}>
          <Block className="mb-3 h-3 w-24" />
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex-1">
                  <Block className="h-4 w-56" />
                  <Block className="mt-2 h-3 w-72" />
                </div>
                <Block className="h-9 w-24 rounded-lg" />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
