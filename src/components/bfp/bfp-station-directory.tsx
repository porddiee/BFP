"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, MapPin, ArrowRight, Search, X } from "lucide-react";
import { ViewToggle, type ViewMode } from "@/components/ui/view-toggle";
import type { Station } from "@/types";

interface BfpStationDirectoryProps {
  stations: Station[];
  basePath: string;
  statusLabel: string;
  actionPrefix: string;
  actionButtonLabel: string;
  emptyTitle?: string;
}

export default function BfpStationDirectory({
  stations,
  basePath,
  statusLabel,
  actionPrefix,
  actionButtonLabel,
  emptyTitle = "No Stations Available",
}: BfpStationDirectoryProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredStations = stations.filter((st) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      st.name?.toLowerCase().includes(q) ||
      st.district?.toLowerCase().includes(q) ||
      st.address?.toLowerCase().includes(q) ||
      st.contact_number?.toLowerCase().includes(q)
    );
  });

  if (stations.length === 0) {
    return (
      <div className="text-center py-14 bg-zinc-50 border border-zinc-200 rounded-lg">
        <Building2 className="w-10 h-10 text-zinc-300 mx-auto mb-3" />
        <h2 className="text-sm font-bold text-zinc-900">{emptyTitle}</h2>
        <p className="text-xs text-zinc-500 mt-1">
          Registered fire stations will appear here once active.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Toolbar: Search Bar + Grid/List Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-zinc-200/80">
        <p className="text-xs font-medium text-zinc-500">
          Showing{" "}
          <span className="font-semibold text-zinc-900 tabular-nums">
            {filteredStations.length}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-zinc-900 tabular-nums">
            {stations.length}
          </span>{" "}
          stations
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative w-full sm:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search station, district, address..."
              className="w-full pl-9 pr-8 py-1.5 rounded-md bg-white border border-zinc-200 text-xs font-medium text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 min-h-[36px]"
              aria-label="Search stations"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-zinc-400 hover:text-zinc-600"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between sm:justify-start gap-2 shrink-0">
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider hidden lg:inline">
              View:
            </span>
            <ViewToggle mode={viewMode} onChange={setViewMode} />
          </div>
        </div>
      </div>

      {/* Empty Search Result */}
      {filteredStations.length === 0 ? (
        <div className="text-center py-12 bg-zinc-50 border border-zinc-200 rounded-lg">
          <Search className="w-8 h-8 text-zinc-300 mx-auto mb-2.5" />
          <h3 className="text-sm font-bold text-zinc-900">No Matching Stations</h3>
          <p className="text-xs text-zinc-500 mt-1">
            No stations matched &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="mt-3 px-3.5 py-1.5 rounded-md bg-white border border-zinc-300 text-xs font-semibold text-zinc-700 hover:border-red-600 hover:text-red-700 transition-colors"
          >
            Clear Search
          </button>
        </div>
      ) : viewMode === "grid" ? (
        /* Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStations.map((st) => (
            <Link
              key={st.id}
              href={`${basePath}/${st.id}`}
              className="group p-4 sm:p-5 rounded-lg bg-white border border-zinc-200 hover:border-red-600 transition-colors shadow-xs flex flex-col justify-between touch-manipulation min-h-[160px]"
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className="w-9 h-9 rounded-md bg-red-50 border border-red-200/80 flex items-center justify-center text-red-700 group-hover:bg-red-700 group-hover:text-white transition-colors shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    {statusLabel}
                  </span>
                </div>

                <div className="space-y-1 mb-3 sm:mb-4">
                  {st.district && (
                    <span className="text-[10px] font-semibold text-red-700 uppercase tracking-wider block">
                      {st.district}
                    </span>
                  )}
                  <h3 className="text-base font-bold text-zinc-900 group-hover:text-red-700 transition-colors break-words">
                    {st.name}
                  </h3>
                  {st.address && (
                    <div className="flex items-start gap-1.5 text-xs text-zinc-500 pt-1">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-zinc-400 mt-0.5" />
                      <span className="break-words line-clamp-2">{st.address}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs">
                <span className="text-zinc-500 font-medium">{actionPrefix}</span>
                <span className="font-semibold text-red-700 flex items-center gap-1">
                  {actionButtonLabel} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        /* List View */
        <div className="rounded-lg border border-zinc-200 bg-white divide-y divide-zinc-100 overflow-hidden shadow-xs">
          {filteredStations.map((st) => (
            <Link
              key={st.id}
              href={`${basePath}/${st.id}`}
              className="group px-4 py-3.5 hover:bg-red-50/30 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-md bg-red-50 border border-red-200/80 flex items-center justify-center text-red-700 group-hover:bg-red-700 group-hover:text-white transition-colors shrink-0">
                  <Building2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-zinc-900 group-hover:text-red-700 transition-colors truncate">
                      {st.name}
                    </h3>
                    {st.district && (
                      <span className="text-[10px] font-semibold text-red-700 uppercase tracking-wider">
                        • {st.district}
                      </span>
                    )}
                  </div>
                  {st.address && (
                    <p className="text-xs text-zinc-500 truncate mt-0.5">{st.address}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-12 sm:pl-0">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {statusLabel}
                </span>
                <span className="text-xs font-semibold text-red-700 flex items-center gap-1">
                  {actionButtonLabel} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
