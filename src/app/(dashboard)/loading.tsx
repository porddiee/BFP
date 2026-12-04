export default function DashboardRouteLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading page content">
      {/* Header Banner Skeleton */}
      <div className="p-5 sm:p-6 rounded-lg bg-red-700/90 border border-red-800 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2.5 flex-1">
            <div className="h-3 w-44 rounded bg-white/25" />
            <div className="h-6 w-64 sm:w-80 rounded bg-white/30" />
            <div className="h-3.5 w-full max-w-xl rounded bg-white/20" />
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/20" />
            <div className="h-12 w-24 rounded-md bg-white/15" />
          </div>
        </div>
      </div>

      {/* Content Panel Skeleton */}
      <div className="rounded-lg bg-white border border-zinc-200 shadow-xs p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
          <div className="space-y-1.5">
            <div className="h-4 w-40 rounded bg-zinc-200" />
            <div className="h-3 w-64 rounded bg-zinc-100" />
          </div>
          <div className="h-8 w-28 rounded-md bg-zinc-100" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="p-4 rounded-lg border border-zinc-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 rounded-md bg-zinc-200" />
                <div className="h-4 w-16 rounded bg-zinc-100" />
              </div>
              <div className="h-4 w-3/4 rounded bg-zinc-200" />
              <div className="h-3 w-full rounded bg-zinc-100" />
              <div className="h-3 w-2/3 rounded bg-zinc-100" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
