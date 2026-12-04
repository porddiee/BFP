export default function DashboardHomeLoading() {
  return (
    <div className="space-y-5 animate-pulse" aria-busy="true" aria-label="Loading dashboard">
      {/* Hero Banner Skeleton */}
      <div className="px-5 py-4 sm:px-6 sm:py-5 rounded-lg bg-red-700/90 border border-red-800 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/20 shrink-0" />
          <div className="space-y-2 flex-1">
            <div className="h-3 w-48 rounded bg-white/25" />
            <div className="h-5 w-60 rounded bg-white/30" />
            <div className="h-3.5 w-full max-w-xl rounded bg-white/20" />
          </div>
        </div>
      </div>

      {/* Operational Summary Strip Skeleton */}
      <div className="rounded-lg bg-white border border-zinc-200 shadow-xs overflow-hidden">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200/80">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="px-4 py-3.5 flex items-start justify-between gap-3">
              <div className="space-y-2 flex-1">
                <div className="h-2.5 w-20 rounded bg-zinc-200" />
                <div className="h-6 w-12 rounded bg-zinc-200" />
                <div className="h-2.5 w-24 rounded bg-zinc-100" />
              </div>
              <div className="w-8 h-8 rounded-md bg-zinc-100 shrink-0" />
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions Floating Button Skeleton */}
      <div className="fixed bottom-6 right-6 z-50">
        <div className="w-24 h-10 rounded-full bg-zinc-200 animate-pulse" />
      </div>

      {/* Command Center Modules Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2].map((i) => (
          <div key={i} className="p-5 rounded-lg bg-white border border-zinc-200 shadow-xs space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-md bg-zinc-200" />
              <div className="h-4 w-36 rounded bg-zinc-200" />
            </div>
            <div className="h-3 w-full rounded bg-zinc-100" />
            <div className="h-3 w-4/5 rounded bg-zinc-100" />
          </div>
        ))}
      </div>

      {/* Activity Feed & Performance Metrics Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2].map((col) => (
          <div key={col} className="rounded-lg bg-white border border-zinc-200 shadow-xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-zinc-200/80 space-y-1.5">
              <div className="h-4 w-44 rounded bg-zinc-200" />
              <div className="h-3 w-64 rounded bg-zinc-100" />
            </div>
            <div className="divide-y divide-zinc-100">
              {[1, 2, 3, 4].map((row) => (
                <div key={row} className="px-4 sm:px-5 py-3.5 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-md bg-zinc-200 shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-3.5 w-48 rounded bg-zinc-200" />
                    <div className="h-3 w-64 rounded bg-zinc-100" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
