"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Flame,
  Ambulance,
  Truck,
  Users,
  Paperclip,
  Clock,
  ArrowRight,
  Radio,
} from "lucide-react";
import type { ActivityItem } from "@/services/dashboard";
import { formatDistanceToNow, parseISO } from "date-fns";

interface Props {
  initialActivities: ActivityItem[];
}

export default function RealTimeActivityFeed({ initialActivities }: Props) {
  const [filterType, setFilterType] = useState<
    "all" | "fire" | "ems" | "fleet_roster" | "upload"
  >("all");

  const filteredActivities = useMemo(() => {
    return initialActivities.filter((act) => {
      if (filterType === "all") return true;
      if (filterType === "fire") return act.type === "fire";
      if (filterType === "ems") return act.type === "ems";
      if (filterType === "fleet_roster")
        return act.type === "equipment" || act.type === "personnel";
      if (filterType === "upload") return act.type === "upload";
      return true;
    });
  }, [initialActivities, filterType]);

  const formatTime = (ts: string) => {
    try {
      return formatDistanceToNow(parseISO(ts), { addSuffix: true });
    } catch {
      return "recently";
    }
  };

  const getSeverityBadge = (sev?: string) => {
    switch (sev) {
      case "critical":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "high":
        return "bg-red-50 text-red-700 border-red-200";
      case "medium":
        return "bg-amber-50 text-amber-800 border-amber-200";
      case "low":
        return "bg-blue-50 text-blue-700 border-blue-200";
      default:
        return "bg-zinc-100 text-zinc-700 border-zinc-200";
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "fire":
        return <Flame className="w-4 h-4 text-red-600" />;
      case "ems":
        return <Ambulance className="w-4 h-4 text-emerald-600" />;
      case "equipment":
        return <Truck className="w-4 h-4 text-amber-600" />;
      case "personnel":
        return <Users className="w-4 h-4 text-blue-600" />;
      case "upload":
        return <Paperclip className="w-4 h-4 text-purple-600" />;
      default:
        return <Radio className="w-4 h-4 text-zinc-600" />;
    }
  };

  return (
    <section className="rounded-lg bg-white border border-zinc-200 shadow-xs overflow-hidden">
      {/* Header with Filter Tabs */}
      <div className="p-4 sm:p-5 border-b border-zinc-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-red-600 shrink-0" />
          <div>
            <h2 className="text-sm sm:text-base font-bold text-zinc-900 tracking-tight">
              Real-Time Activity Feed
            </h2>
            <p className="text-xs text-zinc-500">
              Recent dispatches, reports, file uploads, and roster updates.
            </p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-md overflow-x-auto">
          {[
            { id: "all", label: "All" },
            { id: "fire", label: "Fires" },
            { id: "ems", label: "EMS" },
            { id: "fleet_roster", label: "Fleet & Staff" },
            { id: "upload", label: "Files" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id as any)}
              className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors shrink-0 ${filterType === tab.id
                ? "bg-white text-zinc-900 shadow-xs"
                : "text-zinc-600 hover:text-zinc-900"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Activity Timeline List */}
      <div className="divide-y divide-zinc-100 max-h-[460px] overflow-y-auto">
        {filteredActivities.length === 0 ? (
          <div className="p-10 text-center space-y-1.5">
            <Radio className="w-5 h-5 text-zinc-400 mx-auto" />
            <p className="text-xs font-semibold text-zinc-700">
              No recent activities found for this filter
            </p>
            <p className="text-xs text-zinc-400">
              New incidents and status changes will appear here.
            </p>
          </div>
        ) : (
          filteredActivities.map((act) => (
            <Link
              key={act.id}
              href={act.href}
              className="px-4 sm:px-5 py-3.5 hover:bg-zinc-50/80 transition-colors flex items-start justify-between gap-3 group"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-8 h-8 rounded-md bg-zinc-50 border border-zinc-200 flex items-center justify-center shrink-0 mt-0.5">
                  {getIcon(act.type)}
                </div>

                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-xs text-zinc-900 group-hover:text-red-700 transition-colors leading-tight">
                      {act.title}
                    </span>
                    {act.severity && (
                      <span
                        className={`text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded border ${getSeverityBadge(
                          act.severity
                        )}`}
                      >
                        {act.severity}
                      </span>
                    )}
                    {act.status && (
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-600 border border-zinc-200 uppercase">
                        {act.status}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-zinc-600 line-clamp-1 leading-snug">
                    {act.description}
                  </p>

                  <div className="flex items-center gap-2 text-[11px] text-zinc-400 pt-0.5 flex-wrap">
                    <span className="font-medium text-zinc-700">
                      {act.stationName}
                    </span>
                    <span>•</span>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{formatTime(act.timestamp)}</span>
                    </div>
                    {act.attachmentCount && act.attachmentCount > 0 ? (
                      <>
                        <span>•</span>
                        <div className="flex items-center gap-1 text-purple-700 font-medium">
                          <Paperclip className="w-3 h-3" />
                          <span>{act.attachmentCount} file(s)</span>
                        </div>
                      </>
                    ) : null}
                  </div>
                </div>
              </div>

              <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-red-600 transition-colors shrink-0 mt-2" />
            </Link>
          ))
        )}
      </div>

      {/* Footer link to view full BFP Operations */}
      <div className="px-4 sm:px-5 py-3 bg-zinc-50/70 border-t border-zinc-200/80 flex items-center justify-between text-xs">
        <span className="text-zinc-500">
          Showing latest {filteredActivities.length} operational logs
        </span>
        <Link
          href="/bfp"
          className="text-red-700 hover:text-red-800 font-semibold flex items-center gap-1"
        >
          <span>All Operations</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  );
}
