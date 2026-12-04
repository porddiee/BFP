"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Building2,
  MapPin,
  Phone,
  ArrowRight,
  Users,
  Truck,
  Search,
  X,
  Filter,
} from "lucide-react";
import { ViewToggle, type ViewMode } from "@/components/ui/view-toggle";
import type { Station } from "@/types";

export default function StationsInteractiveView({
  stations,
}: {
  stations: Station[];
}) {
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [searchQuery, setSearchQuery] = useState("");

  if (stations.length === 0) {
    return (
      <div className="text-center py-16 sm:py-20 bg-zinc-50 border border-zinc-200 rounded-2xl">
        <Building2 className="w-10 h-10 sm:w-12 sm:h-12 text-zinc-300 mx-auto mb-4" />
        <h2 className="text-base sm:text-lg font-bold text-black mb-1">
          No Stations Registered
        </h2>
        <p className="text-[11px] sm:text-xs text-zinc-500">
          Stations will appear here once registered.
        </p>
      </div>
    );
  }

  // Filter stations based on search query
  const filteredStations = stations.filter((st) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    const nameMatch = st.name?.toLowerCase().includes(query);
    const districtMatch = st.district?.toLowerCase().includes(query);
    const addressMatch = st.address?.toLowerCase().includes(query);
    const contactMatch = st.contact_number?.toLowerCase().includes(query);
    return nameMatch || districtMatch || addressMatch || contactMatch;
  });

  return (
    <div className="space-y-4">
      {/* Header Bar with Search Bar & View Mode Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-2 border-b border-zinc-200/80">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-zinc-900 tracking-tight">
            Registered Stations Directory
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Select a station unit to manage roster, equipment, apparatus, and logs.
          </p>
        </div>

        {/* Search Bar and View Toggle */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          {/* Real-time Search Input */}
          <div className="relative w-full sm:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search station, city, district..."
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

          {/* View Toggle (Grid / List) */}
          <div className="flex items-center justify-between sm:justify-start gap-2 self-stretch sm:self-auto shrink-0">
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider hidden lg:inline">
              View:
            </span>
            <ViewToggle mode={viewMode} onChange={setViewMode} />
          </div>
        </div>
      </div>

      {/* Filter Status Feedback (when searching) */}
      {searchQuery && (
        <div className="flex items-center justify-between text-xs px-1 text-zinc-500">
          <span>
            Found <strong>{filteredStations.length}</strong> of {stations.length} stations matching &ldquo;{searchQuery}&rdquo;
          </span>
          <button
            onClick={() => setSearchQuery("")}
            className="text-red-700 hover:underline font-semibold text-[11px]"
          >
            Reset Filter
          </button>
        </div>
      )}

      {/* NO MATCHES STATE */}
      {filteredStations.length === 0 && (
        <div className="text-center py-12 bg-white border border-dashed border-zinc-300 rounded-lg space-y-2.5">
          <div className="w-10 h-10 rounded-md bg-red-50 text-red-700 flex items-center justify-center mx-auto">
            <Search className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-zinc-900">
              No matching stations found
            </h3>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto mt-1">
              No fire stations match &ldquo;{searchQuery}&rdquo;. Try checking the station name or district spelling.
            </p>
          </div>
          <button
            onClick={() => setSearchQuery("")}
            className="px-3.5 py-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <span>Clear Search</span>
          </button>
        </div>
      )}

      {/* GRID VIEW */}
      {viewMode === "grid" && filteredStations.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-fadeIn">
          {filteredStations.map((station) => (
            <Link
              key={station.id}
              href={`/stations/${station.id}/personnel`}
              className="group p-4 sm:p-5 rounded-lg bg-white border border-zinc-200 hover:border-red-600 transition-colors shadow-xs touch-manipulation flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-red-50 text-red-700 border border-red-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
                      Active
                    </span>
                    {station.district && (
                      <span className="text-[11px] font-medium text-zinc-400 truncate max-w-[160px]">
                        {station.district}
                      </span>
                    )}
                  </div>
                  <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-red-600 transition-colors shrink-0 mt-0.5" />
                </div>

                <h3 className="text-sm sm:text-base font-bold text-zinc-900 mb-2 break-words group-hover:text-red-700 transition-colors">
                  {station.name}
                </h3>

                <div className="space-y-1.5 text-xs text-zinc-600">
                  {station.address && (
                    <div className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                      <span className="break-words leading-relaxed">{station.address}</span>
                    </div>
                  )}
                  {station.contact_number && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-red-600 shrink-0" />
                      <span className="text-zinc-900 font-medium">{station.contact_number}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-500 font-medium">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-red-600 shrink-0" />
                    <span>Personnel</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-red-600 shrink-0" />
                    <span>Equipment</span>
                  </div>
                </div>
                <span className="text-red-700 font-semibold group-hover:underline">
                  View &rarr;
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* LIST VIEW */}
      {viewMode === "list" && filteredStations.length > 0 && (
        <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-lg bg-white shadow-xs overflow-hidden animate-fadeIn">
          {filteredStations.map((station) => (
            <Link
              key={station.id}
              href={`/stations/${station.id}/personnel`}
              className="group p-4 hover:bg-zinc-50/80 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3 touch-manipulation"
            >
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="w-9 h-9 rounded-md bg-red-50 border border-red-200/80 flex items-center justify-center text-red-700 group-hover:bg-red-700 group-hover:text-white transition-colors shrink-0 mt-0.5">
                  <Building2 className="w-4 h-4" />
                </div>

                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-zinc-900 group-hover:text-red-700 transition-colors">
                      {station.name}
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Active Station
                    </span>
                    {station.district && (
                      <span className="text-[11px] font-medium text-zinc-400">
                        • {station.district}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-600">
                    {station.address && (
                      <span className="flex items-center gap-1 truncate max-w-md">
                        <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                        <span className="truncate">{station.address}</span>
                      </span>
                    )}
                    {station.contact_number && (
                      <span className="flex items-center gap-1 text-zinc-800 font-medium shrink-0">
                        <Phone className="w-3.5 h-3.5 text-red-600 shrink-0" />
                        <span>{station.contact_number}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-zinc-100 shrink-0">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-900 group-hover:bg-red-700 text-white font-semibold text-xs uppercase tracking-wider transition-colors shrink-0">
                  <span>Open Station</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
