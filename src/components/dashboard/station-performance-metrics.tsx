"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Flame,
  Ambulance,
  Clock,
  ArrowRight,
  Users,
} from "lucide-react";
import type { StationPerformanceMetric } from "@/services/dashboard";

interface Props {
  metrics: StationPerformanceMetric[];
}

export default function StationPerformanceMetrics({ metrics }: Props) {
  const [districtFilter, setDistrictFilter] = useState("all");
  const [sortBy, setSortBy] = useState<
    "incidents" | "response" | "personnel" | "resolution"
  >("incidents");

  const districts = useMemo(() => {
    const standard = ["all", "Mainland Surigao del Norte", "Siargao"];
    const list = Array.from(new Set(metrics.map((m) => m.district).filter(Boolean)));
    return Array.from(new Set([...standard, ...list]));
  }, [metrics]);

  const filteredAndSorted = useMemo(() => {
    let result = metrics.filter((m) => {
      if (districtFilter === "all") return true;
      return m.district === districtFilter;
    });

    result = [...result].sort((a, b) => {
      if (sortBy === "incidents") {
        return b.totalIncidents - a.totalIncidents;
      }
      if (sortBy === "response") {
        return a.avgResponseTimeMin - b.avgResponseTimeMin;
      }
      if (sortBy === "personnel") {
        return b.personnelStrength - a.personnelStrength;
      }
      if (sortBy === "resolution") {
        return b.resolutionRate - a.resolutionRate;
      }
      return 0;
    });

    return result;
  }, [metrics, districtFilter, sortBy]);

  const getRatingBadge = (rating: "Alpha" | "Bravo" | "Charlie") => {
    switch (rating) {
      case "Alpha":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Bravo":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "Charlie":
        return "bg-amber-50 text-amber-800 border-amber-200";
      default:
        return "bg-zinc-100 text-zinc-700 border-zinc-200";
    }
  };

  return (
    <section className="rounded-lg bg-white border border-zinc-200 shadow-xs overflow-hidden">
      {/* Header and Controls */}
      <div className="p-4 sm:p-5 border-b border-zinc-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-zinc-900 tracking-tight">
            Station Performance &amp; Turnout Metrics
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Comparative station readiness, response time benchmarks, and resolution rates.
          </p>
        </div>

        {/* Filter and Sort Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-md overflow-x-auto">
            {districts.map((d) => (
              <button
                key={d}
                onClick={() => setDistrictFilter(d)}
                className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors shrink-0 ${districtFilter === d
                  ? "bg-white text-zinc-900 shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900"
                  }`}
              >
                {d === "all" ? "All Stations" : d}
              </button>
            ))}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-2.5 py-1.5 rounded-md bg-white border border-zinc-200 text-xs font-medium text-zinc-700 focus:outline-none focus:ring-1 focus:ring-red-600"
          >
            <option value="incidents">Sort: Total Incidents</option>
            <option value="response">Sort: Fastest Turnout</option>
            <option value="resolution">Sort: Resolution Rate</option>
            <option value="personnel">Sort: Force Strength</option>
          </select>
        </div>
      </div>

      {/* Leaderboard List */}
      <div className="divide-y divide-zinc-100">
        {filteredAndSorted.slice(0, 8).map((st, idx) => (
          <div
            key={st.stationId}
            className="px-4 sm:px-5 py-3.5 hover:bg-zinc-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
          >
            {/* Left: Rank & Station Info */}
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-7 h-7 rounded flex items-center justify-center font-bold text-xs tabular-nums shrink-0 ${idx === 0
                  ? "bg-amber-50 text-amber-800 border border-amber-200"
                  : "bg-zinc-100 text-zinc-600"
                  }`}
              >
                {idx + 1}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Link
                    href={`/stations/${st.stationId}/personnel`}
                    className="font-semibold text-xs sm:text-sm text-zinc-900 group-hover:text-red-700 transition-colors truncate"
                  >
                    {st.stationName}
                  </Link>
                  <span className="text-[11px] text-zinc-400 font-medium">
                    {st.district}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 text-[11px] text-zinc-500 pt-0.5 flex-wrap">
                  <span className="flex items-center gap-1 font-medium text-zinc-700">
                    <Flame className="w-3 h-3 text-red-600" />
                    <span>{st.fireCount} Fires</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 font-medium text-zinc-700">
                    <Ambulance className="w-3 h-3 text-emerald-600" />
                    <span>{st.emsCount} EMS</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 text-zinc-600">
                    <Users className="w-3 h-3 text-blue-600" />
                    <span>{st.personnelStrength} Personnel</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Performance Badges & Turnout Time */}
            <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-100">
              <div className="text-left sm:text-right">
                <div className="flex items-center gap-1 sm:justify-end">
                  <Clock className="w-3 h-3 text-red-600" />
                  <span className="font-semibold text-xs text-zinc-900 tabular-nums">
                    {st.avgResponseTimeMin}m avg
                  </span>
                </div>
                <span
                  className={`inline-block text-[10px] font-medium px-1.5 py-0.5 rounded border mt-0.5 ${getRatingBadge(
                    st.responseRating
                  )}`}
                >
                  {st.responseRating} Turnout
                </span>
              </div>

              <div className="w-24 text-left sm:text-right">
                <div className="flex items-center justify-between text-[11px] font-medium text-zinc-700 mb-1 tabular-nums">
                  <span>Resolved</span>
                  <span>{st.resolutionRate}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-zinc-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all"
                    style={{ width: `${st.resolutionRate}%` }}
                  />
                </div>
              </div>

              <Link
                href={`/stations/${st.stationId}/personnel`}
                className="p-1.5 rounded text-zinc-400 group-hover:text-red-600 hover:bg-red-50 transition-colors"
                title="View Station Details"
              >
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Footer Summary Strip */}
      <div className="px-4 sm:px-5 py-3 bg-zinc-50/70 border-t border-zinc-200/80 flex items-center justify-between text-xs">
        <span className="text-zinc-500">
          Ranked across {metrics.length} operational commands
        </span>
        <Link
          href="/administrative-updates"
          className="text-red-700 hover:text-red-800 font-semibold flex items-center gap-1"
        >
          <span>View Consolidated Matrix</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  );
}
