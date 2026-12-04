"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Building2,
  LifeBuoy,
  AlertTriangle,
  Ambulance,
  ArrowRight,
  Users,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { ViewToggle, type ViewMode } from "@/components/ui/view-toggle";

export default function DashboardCardsView({
  stationsCount,
}: {
  stationsCount: number;
}) {
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  return (
    <section className="space-y-3">
      {/* Header bar with View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-zinc-200/80">
        <div>
          <h2 className="text-sm font-bold text-zinc-900 tracking-tight">
            Command Center Modules
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Station directories and BFP operational modules.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider hidden md:inline">
            View:
          </span>
          <ViewToggle mode={viewMode} onChange={setViewMode} />
        </div>
      </div>

      {/* GRID VIEW */}
      {viewMode === "grid" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
          {/* STATIONS Card */}
          <Link
            href="/stations"
            className="group p-4 sm:p-5 rounded-lg bg-white border border-zinc-200 hover:border-red-600 transition-colors shadow-xs flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-md bg-red-50 border border-red-200/80 flex items-center justify-center text-red-700 group-hover:bg-red-700 group-hover:text-white transition-colors shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-zinc-900 group-hover:text-red-700 transition-colors">
                    Stations Directory
                  </h3>
                </div>
                <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-red-600 transition-colors shrink-0" />
              </div>

              <p className="text-xs text-zinc-600 leading-relaxed">
                View registered fire stations across Surigao del Norte. Access station personnel rosters and available equipment &amp; services.
              </p>
            </div>

            <div className="flex items-center gap-4 pt-3 border-t border-zinc-100 flex-wrap text-xs text-zinc-500">
              <div className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-red-600" />
                <span>
                  <strong className="font-semibold text-zinc-900 tabular-nums">{stationsCount}</strong> Stations
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-red-600" />
                <span>Personnel</span>
              </div>
            </div>
          </Link>

          {/* BFP OPERATIONS Card */}
          <Link
            href="/bfp"
            className="group p-4 sm:p-5 rounded-lg bg-white border border-zinc-200 hover:border-red-600 transition-colors shadow-xs flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-md bg-red-50 border border-red-200/80 flex items-center justify-center text-red-700 group-hover:bg-red-700 group-hover:text-white transition-colors shrink-0">
                    <Logo size="sm" />
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-zinc-900 group-hover:text-red-700 transition-colors">
                    BFP Operations
                  </h3>
                </div>
                <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-red-600 transition-colors shrink-0" />
              </div>

              <p className="text-xs text-zinc-600 leading-relaxed">
                Bureau of Fire Protection operational modules. Access Special Operations rescue teams, fire incident reports, and emergency medical services.
              </p>
            </div>

            <div className="flex items-center gap-4 pt-3 border-t border-zinc-100 flex-wrap text-xs text-zinc-500">
              <div className="flex items-center gap-1.5">
                <LifeBuoy className="w-3.5 h-3.5 text-red-600" />
                <span>Special Operations</span>
              </div>
              <div className="flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                <span>Fires</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Ambulance className="w-3.5 h-3.5 text-red-600" />
                <span>EMS</span>
              </div>
            </div>
          </Link>
        </div>
      )}

      {/* LIST VIEW */}
      {viewMode === "list" && (
        <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-lg bg-white shadow-xs overflow-hidden animate-fadeIn">
          {/* Stations List Item */}
          <Link
            href="/stations"
            className="group p-4 hover:bg-zinc-50/80 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3 touch-manipulation"
          >
            <div className="flex items-start gap-3 flex-1">
              <div className="w-9 h-9 rounded-md bg-red-50 border border-red-200/80 flex items-center justify-center text-red-700 group-hover:bg-red-700 group-hover:text-white transition-colors shrink-0 mt-0.5">
                <Building2 className="w-4 h-4" />
              </div>
              <div className="space-y-0.5 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-zinc-900 group-hover:text-red-700 transition-colors">
                    Stations Directory
                  </h3>
                  <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-100 text-zinc-700 tabular-nums">
                    {stationsCount} Active Units
                  </span>
                </div>
                <p className="text-xs text-zinc-600 leading-relaxed max-w-2xl">
                  View registered fire stations across Surigao del Norte. Access station personnel rosters and available equipment &amp; services.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-zinc-100 shrink-0">
              <span className="text-xs text-zinc-400 font-medium md:hidden">
                Rosters &amp; Fleet
              </span>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-red-700 group-hover:bg-red-800 text-white font-semibold text-xs uppercase tracking-wider transition-colors shrink-0">
                <span>View Stations</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </Link>

          {/* BFP Operations List Item */}
          <Link
            href="/bfp"
            className="group p-4 hover:bg-zinc-50/80 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3 touch-manipulation"
          >
            <div className="flex items-start gap-3 flex-1">
              <div className="w-9 h-9 rounded-md bg-red-50 border border-red-200/80 flex items-center justify-center text-red-700 group-hover:bg-red-700 group-hover:text-white transition-colors shrink-0 mt-0.5">
                <Logo size="sm" />
              </div>
              <div className="space-y-0.5 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-zinc-900 group-hover:text-red-700 transition-colors">
                    BFP Operations
                  </h3>
                  <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-red-50 text-red-700 border border-red-200">
                    Special Operations • Fires • EMS
                  </span>
                </div>
                <p className="text-xs text-zinc-600 leading-relaxed max-w-2xl">
                  Bureau of Fire Protection operational modules. Access Special Operations rescue teams, fire incident reports, and emergency medical services.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-zinc-100 shrink-0">
              <span className="text-xs text-zinc-400 font-medium md:hidden">
                Tactical Modules
              </span>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-red-700 group-hover:bg-red-800 text-white font-semibold text-xs uppercase tracking-wider transition-colors shrink-0">
                <span>Open Operations</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </Link>
        </div>
      )}
    </section>
  );
}
