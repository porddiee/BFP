export default function AdministrativeUpdatesLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading administrative matrix">
      {/* Header Banner Skeleton */}
      <div className="p-5 sm:p-6 rounded-lg bg-red-700/90 border border-red-800 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2 flex-1">
            <div className="h-3 w-52 rounded bg-white/25" />
            <div className="h-6 w-60 rounded bg-white/30" />
            <div className="h-3.5 w-full max-w-2xl rounded bg-white/20" />
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/20" />
            <div className="h-12 w-28 rounded-md bg-white/15" />
          </div>
        </div>
      </div>

      {/* 4 Summary Metric Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="p-4 sm:p-5 rounded-lg bg-white border border-zinc-200 shadow-xs flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-2.5 w-24 rounded bg-zinc-200" />
              <div className="h-7 w-14 rounded bg-zinc-200" />
              <div className="h-2.5 w-28 rounded bg-zinc-100" />
            </div>
            <div className="w-10 h-10 rounded-lg bg-zinc-100 shrink-0" />
          </div>
        ))}
      </div>

      {/* Filter Bar Skeleton */}
      <div className="p-4 rounded-lg bg-white border border-zinc-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="h-9 w-full max-w-md rounded-md bg-zinc-100" />
        <div className="flex items-center gap-2">
          <div className="h-8 w-24 rounded-md bg-zinc-100" />
          <div className="h-8 w-36 rounded-md bg-zinc-100" />
          <div className="h-8 w-20 rounded-md bg-zinc-100" />
          <div className="h-8 w-32 rounded-md bg-zinc-200" />
        </div>
      </div>

      {/* Table Skeleton */}
      <div className="rounded-lg bg-white border border-zinc-200 shadow-xs overflow-hidden">
        <div className="h-14 bg-zinc-900/90" />
        <div className="divide-y divide-zinc-200">
          {[1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="p-4 grid grid-cols-5 gap-4 items-center">
              <div className="space-y-1.5">
                <div className="h-3.5 w-40 rounded bg-zinc-200" />
                <div className="h-2.5 w-28 rounded bg-zinc-100" />
              </div>
              <div className="space-y-1.5">
                <div className="h-3.5 w-36 rounded bg-zinc-200" />
                <div className="h-2.5 w-24 rounded bg-zinc-100" />
              </div>
              <div className="h-6 w-16 mx-auto rounded bg-zinc-100" />
              <div className="h-6 w-16 mx-auto rounded bg-zinc-100" />
              <div className="h-3 w-full rounded bg-zinc-100" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
