export default function BfpOperationsLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading BFP operations">
      {/* Header Banner Skeleton */}
      <div className="p-5 sm:p-6 rounded-lg bg-red-700/90 border border-red-800 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2 flex-1">
            <div className="h-3 w-52 rounded bg-white/25" />
            <div className="h-6 w-64 rounded bg-white/30" />
            <div className="h-3.5 w-full max-w-2xl rounded bg-white/20" />
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/20" />
            <div className="h-12 w-28 rounded-md bg-white/15" />
          </div>
        </div>
      </div>

      {/* Pillar Header Skeleton */}
      <div className="flex items-center justify-between pb-2 border-b border-zinc-200/80">
        <div className="space-y-1.5">
          <div className="h-4 w-44 rounded bg-zinc-200" />
          <div className="h-3 w-72 rounded bg-zinc-100" />
        </div>
        <div className="h-8 w-28 rounded-md bg-zinc-100" />
      </div>

      {/* 3 Operational Pillar Cards Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="p-5 rounded-lg bg-white border border-zinc-200 shadow-xs space-y-3 min-h-[210px]">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-lg bg-zinc-200" />
              <div className="h-4 w-4 rounded bg-zinc-100" />
            </div>
            <div className="h-4 w-28 rounded bg-zinc-100" />
            <div className="h-5 w-40 rounded bg-zinc-200" />
            <div className="h-3 w-full rounded bg-zinc-100" />
            <div className="h-3 w-4/5 rounded bg-zinc-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
