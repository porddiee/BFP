"use client";

import { useState } from "react";
import Link from "next/link";
import {
  LifeBuoy,
  AlertTriangle,
  Ambulance,
  ArrowRight,
  ChevronRight,
  ShieldAlert,
} from "lucide-react";
import { ViewToggle, type ViewMode } from "@/components/ui/view-toggle";

interface BfpModuleItem {
  id: "rtr" | "fire" | "ems";
  title: string;
  badge: string;
  subtitle: string;
  description: string;
  href: string;
  actionText: string;
}

export default function BfpInteractiveView({
  isAdmin,
  userStationName,
  rtrHref,
  fireHref,
  emsHref,
}: {
  isAdmin: boolean;
  userStationName?: string | null;
  rtrHref: string;
  fireHref: string;
  emsHref: string;
}) {
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const modules: BfpModuleItem[] = [
    {
      id: "rtr",
      title: !isAdmin && userStationName ? "My Special Operations" : "Special Operations",
      badge: "SPECIAL RESCUE UNIT",
      subtitle: "Special Rescue & Tactical Response",
      description:
        "Search and rescue operations, specialized typhoon flood interventions, high-angle rope rescue, and tactical emergency missions.",
      href: rtrHref,
      actionText: !isAdmin && userStationName ? "Open Special Operations Log" : "View Stations Special Ops",
    },
    {
      id: "fire",
      title: !isAdmin && userStationName ? "My Fire Incidents" : "Fire Incident",
      badge: "FIRE SUPPRESSION",
      subtitle: "Alarms & Structural Reports",
      description:
        "Active fire dispatches, multi-alarm level escalations, post-fire structural damage reports, and casualty logs.",
      href: fireHref,
      actionText: !isAdmin && userStationName ? "Open Fire Incident Log" : "View Stations Incidents",
    },
    {
      id: "ems",
      title: !isAdmin && userStationName ? "My EMS Records" : "EMS",
      badge: "MEDICAL RESPONSE",
      subtitle: "Emergency Medical Services",
      description:
        "Pre-hospital emergency care, paramedic triage, road trauma response, ambulance dispatches, and hospital patient transfers.",
      href: emsHref,
      actionText: !isAdmin && userStationName ? "Open Station EMS Log" : "View Stations EMS",
    },
  ];

  const getIcon = (id: string) => {
    switch (id) {
      case "rtr":
        return LifeBuoy;
      case "fire":
        return AlertTriangle;
      case "ems":
        return Ambulance;
      default:
        return LifeBuoy;
    }
  };

  return (
    <div className="space-y-4">
      {/* View Toggle Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-zinc-200/80">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-zinc-900 tracking-tight">
            Select an Operational Pillar
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Review tactical rescues, structural fire alarms, and emergency medical deployments.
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fadeIn">
          {modules.map((m) => {
            const Icon = getIcon(m.id);
            return (
              <Link
                key={m.id}
                href={m.href}
                className="group p-5 rounded-lg bg-white border border-zinc-200 hover:border-red-600 transition-colors shadow-xs flex flex-col justify-between touch-manipulation min-h-[220px]"
              >
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-lg bg-red-50 border border-red-200/80 flex items-center justify-center text-red-700 group-hover:bg-red-700 group-hover:text-white transition-colors shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-red-600 group-hover:translate-x-0.5 transition-all mt-1" />
                  </div>

                  <span className="inline-block px-2 py-0.5 rounded bg-red-50 border border-red-200/80 text-red-700 text-[10px] font-semibold uppercase tracking-wider mb-2">
                    {m.badge}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-zinc-900 mb-1 group-hover:text-red-700 transition-colors">
                    {m.title}
                  </h3>
                  <p className="text-[11px] font-medium text-zinc-500 uppercase tracking-wider mb-2">
                    {m.subtitle}
                  </p>
                  <p className="text-xs text-zinc-600 leading-relaxed mb-4">
                    {m.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-500">
                  <span className="truncate max-w-[180px]">{m.actionText}</span>
                  <span className="font-semibold text-red-700 group-hover:underline shrink-0">
                    Open &rarr;
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* LIST VIEW */}
      {viewMode === "list" && (
        <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-lg bg-white shadow-xs overflow-hidden animate-fadeIn">
          {modules.map((m) => {
            const Icon = getIcon(m.id);
            return (
              <Link
                key={m.id}
                href={m.href}
                className="group p-4 sm:p-5 hover:bg-zinc-50/80 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4 touch-manipulation"
              >
                <div className="flex items-start gap-3.5 flex-1">
                  <div className="w-10 h-10 rounded-lg bg-red-50 border border-red-200/80 flex items-center justify-center text-red-700 group-hover:bg-red-700 group-hover:text-white transition-colors shrink-0 mt-0.5">
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm sm:text-base font-bold text-zinc-900 group-hover:text-red-700 transition-colors">
                        {m.title}
                      </h3>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-red-50 text-red-700 border border-red-200">
                        {m.badge}
                      </span>
                      <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
                        • {m.subtitle}
                      </span>
                    </div>

                    <p className="text-xs text-zinc-600 leading-relaxed max-w-3xl">
                      {m.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-zinc-100 shrink-0">
                  <span className="text-xs text-zinc-400 font-medium md:hidden">
                    {m.actionText}
                  </span>
                  <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-red-700 group-hover:bg-red-800 text-white font-semibold text-xs uppercase tracking-wider transition-colors shrink-0">
                    <span>{m.actionText}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

