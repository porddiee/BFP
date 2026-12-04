"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Flame,
  Ambulance,
  UserPlus,
  Truck,
  FileSpreadsheet,
  CalendarDays,
  Zap,
  ArrowRight,
  X,
  Building2,
  CheckCircle2,
} from "lucide-react";

interface StationOption {
  id: string;
  stationName: string;
  district: string;
}

interface Props {
  isAdmin: boolean;
  userStationId?: string | null;
  stations: StationOption[];
}

export default function QuickActionsPanel({
  isAdmin,
  userStationId,
  stations,
}: Props) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [stationPickerAction, setStationPickerAction] = useState<{
    type: "fire" | "ems" | "personnel" | "equipment" | "schedule";
    title: string;
    description: string;
    targetRoute: (stId: string) => string;
  } | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Reset station picker when panel closes
  useEffect(() => {
    if (!isOpen) setStationPickerAction(null);
  }, [isOpen]);

  /* Close flyout when clicking outside the button/panel */
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isOpen &&
        panelRef.current &&
        !panelRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  /* Close flyout on Escape */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) setIsOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  /** Station user: navigate directly to their own station route */
  const handleStationAction = (
    type: "fire" | "ems" | "personnel" | "equipment" | "schedule",
    title: string,
    description: string,
    targetRoute: (stId: string) => string
  ) => {
    if (userStationId) {
      router.push(targetRoute(userStationId));
    } else {
      setStationPickerAction({ type, title, description, targetRoute });
      setIsOpen(false);
    }
  };

  return (
    <div className="pointer-events-none fixed bottom-6 right-6 z-50">
      {/* Floating Action Button */}
      <button
        ref={buttonRef}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label={isOpen ? "Close Tactical Quick Actions" : "Open Tactical Quick Actions"}
        className="pointer-events-auto inline-flex items-center justify-center rounded-full bg-red-700 border border-red-800 h-12 w-12 text-white shadow-lg shadow-red-900/20 hover:bg-red-600 hover:shadow-red-900/30 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
      >
        <Zap className="w-5 h-5" />
      </button>

      {/* Flyout Panel */}
      <div
        className={`pointer-events-auto fixed inset-x-3 bottom-[86px] sm:inset-x-auto sm:right-10 sm:w-96 rounded-xl bg-white border border-zinc-200 shadow-2xl flex flex-col overflow-hidden transition-all duration-200 ease-out ${
          isOpen ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
        }`}
      >
        {/* Panel Header */}
        <div className="relative border-b border-zinc-100 bg-white/80 p-4 sm:p-5 backdrop-blur-sm sticky top-0 z-10">
          <div className="pr-10 flex items-start justify-between">
            <div>
              <h2 className="text-sm font-bold text-zinc-900 tracking-tight">
                Tactical Quick Actions
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Operational shortcuts for provincial command and station workflows.
              </p>
            </div>

            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
              {isAdmin ? "Provincial Command" : "Station Operations"}
            </span>
          </div>

          <button
            onClick={() => setIsOpen(false)}
            className="absolute right-3 top-3 p-1.5 rounded-md text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            aria-label="Close Tactical Quick Actions"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tiles Grid */}
        <div className="overflow-y-auto max-h-[60vh] p-3 sm:p-4">
          {isAdmin ? (
            /* ADMIN — view-only / oversight actions (5 compact tiles) */
            <div className="grid grid-cols-1 gap-3">
          <Link
            href="/stations"
            className="px-3.5 py-3 rounded-lg border border-zinc-200 hover:border-red-600 hover:shadow-md hover:-translate-y-1 bg-white transition-all duration-200 group flex items-center gap-3 active:scale-[0.98]"
          >
            <div className="w-10 h-10 rounded-lg bg-red-100 text-red-700 flex items-center justify-center shrink-0 group-hover:bg-red-700 group-hover:text-white transition-colors">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="font-semibold text-sm text-zinc-900 block group-hover:text-zinc-900 leading-tight truncate">
                All Stations
              </span>
              <span className="text-xs text-zinc-500 block leading-tight truncate">
                Province-wide view
              </span>
            </div>
          </Link>

          <Link
            href="/bfp"
            className="px-3.5 py-3 rounded-lg border border-zinc-200 hover:border-orange-600 hover:shadow-md hover:-translate-y-1 bg-white transition-all duration-200 group flex items-center gap-3 active:scale-[0.98]"
          >
            <div className="w-10 h-10 rounded-lg bg-orange-100 text-orange-700 flex items-center justify-center shrink-0 group-hover:bg-orange-700 group-hover:text-white transition-colors">
              <Flame className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="font-semibold text-sm text-zinc-900 block group-hover:text-zinc-900 leading-tight truncate">
                BFP Operations
              </span>
              <span className="text-xs text-zinc-500 block leading-tight truncate">
                Incidents overview
              </span>
            </div>
          </Link>

          <Link
            href="/administrative-updates"
            className="px-3.5 py-3 rounded-lg border border-zinc-200 hover:border-emerald-600 hover:shadow-md hover:-translate-y-1 bg-white transition-all duration-200 group flex items-center gap-3 active:scale-[0.98]"
          >
            <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="font-semibold text-sm text-zinc-900 block group-hover:text-zinc-900 leading-tight truncate">
                Export Report
              </span>
              <span className="text-xs text-zinc-500 block leading-tight truncate">
                PDF / Excel matrix
              </span>
            </div>
          </Link>

          <Link
            href="/admin/registrations"
            className="px-3.5 py-3 rounded-lg border border-zinc-200 hover:border-blue-600 hover:shadow-md hover:-translate-y-1 bg-white transition-all duration-200 group flex items-center gap-3 active:scale-[0.98]"
          >
            <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 group-hover:bg-blue-700 group-hover:text-white transition-colors">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="font-semibold text-sm text-zinc-900 block group-hover:text-zinc-900 leading-tight truncate">
                Approve Users
              </span>
              <span className="text-xs text-zinc-500 block leading-tight truncate">
                Pending registrations
              </span>
            </div>
          </Link>

          <Link
            href="/administrative-updates"
            className="px-3.5 py-3 rounded-lg border border-zinc-200 hover:border-amber-600 hover:shadow-md hover:-translate-y-1 bg-white transition-all duration-200 group flex items-center gap-3 active:scale-[0.98]"
          >
            <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 group-hover:bg-amber-700 group-hover:text-white transition-colors">
              <Zap className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="font-semibold text-sm text-zinc-900 block group-hover:text-zinc-900 leading-tight truncate">
                Admin Updates
              </span>
              <span className="text-xs text-zinc-500 block leading-tight truncate">
                Memos &amp; directives
              </span>
            </div>
          </Link>
        </div>
      ) : (
        /* STATION USER — operational CRUD actions (6 compact tiles) */
        <div className="grid grid-cols-1 gap-3">
          <button
            onClick={() =>
              handleStationAction(
                "fire",
                "Log Fire Incident Alarm",
                "Navigating to fire incidents for your station.",
                (stId) => `/bfp/fire-incidents/${stId}`
              )
            }
            className="px-3.5 py-3 rounded-lg border border-zinc-200 hover:border-red-600 hover:shadow-md hover:-translate-y-1 bg-white transition-all duration-200 group flex items-center gap-3 active:scale-[0.98]"
          >
            <div className="w-10 h-10 rounded-lg bg-red-100 text-red-700 flex items-center justify-center shrink-0 group-hover:bg-red-700 group-hover:text-white transition-colors">
              <Flame className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="font-semibold text-sm text-zinc-900 block group-hover:text-zinc-900 leading-tight truncate">
                Report Fire
              </span>
              <span className="text-xs text-zinc-500 block leading-tight truncate">
                Log suppression
              </span>
            </div>
          </button>

          <button
            onClick={() =>
              handleStationAction(
                "ems",
                "Log EMS Medical Incident",
                "Navigating to EMS for your station.",
                (stId) => `/bfp/ems/${stId}`
              )
            }
            className="px-3.5 py-3 rounded-lg border border-zinc-200 hover:border-emerald-600 hover:shadow-md hover:-translate-y-1 bg-white transition-all duration-200 group flex items-center gap-3 active:scale-[0.98]"
          >
            <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
              <Ambulance className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="font-semibold text-sm text-zinc-900 block group-hover:text-zinc-900 leading-tight truncate">
                Log EMS Call
              </span>
              <span className="text-xs text-zinc-500 block leading-tight truncate">
                Ambulance run
              </span>
            </div>
          </button>

          <button
            onClick={() =>
              handleStationAction(
                "personnel",
                "Enroll Station Personnel",
                "Navigating to personnel roster for your station.",
                (stId) => `/stations/${stId}/personnel`
              )
            }
            className="px-3.5 py-3 rounded-lg border border-zinc-200 hover:border-blue-600 hover:shadow-md hover:-translate-y-1 bg-white transition-all duration-200 group flex items-center gap-3 active:scale-[0.98]"
          >
            <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 group-hover:bg-blue-700 group-hover:text-white transition-colors">
              <UserPlus className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="font-semibold text-sm text-zinc-900 block group-hover:text-zinc-900 leading-tight truncate">
                Add Personnel
              </span>
              <span className="text-xs text-zinc-500 block leading-tight truncate">
                Duty roster
              </span>
            </div>
          </button>

          <button
            onClick={() =>
              handleStationAction(
                "equipment",
                "Equipment & Fleet Inventory",
                "Navigating to equipment for your station.",
                (stId) => `/stations/${stId}/equipment`
              )
            }
            className="px-3.5 py-3 rounded-lg border border-zinc-200 hover:border-amber-600 hover:shadow-md hover:-translate-y-1 bg-white transition-all duration-200 group flex items-center gap-3 active:scale-[0.98]"
          >
            <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 group-hover:bg-amber-700 group-hover:text-white transition-colors">
              <Truck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="font-semibold text-sm text-zinc-900 block group-hover:text-zinc-900 leading-tight truncate">
                Manage Fleet
              </span>
              <span className="text-xs text-zinc-500 block leading-tight truncate">
                Apparatus
              </span>
            </div>
          </button>

          <Link
            href="/administrative-updates"
            className="px-3.5 py-3 rounded-lg border border-zinc-200 hover:border-emerald-600 hover:shadow-md hover:-translate-y-1 bg-white transition-all duration-200 group flex items-center gap-3 active:scale-[0.98]"
          >
            <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="font-semibold text-sm text-zinc-900 block group-hover:text-zinc-900 leading-tight truncate">
                Export Matrix
              </span>
              <span className="text-xs text-zinc-500 block leading-tight truncate">
                PDF / Excel
              </span>
            </div>
          </Link>

          <button
            onClick={() =>
              handleStationAction(
                "schedule",
                "Duty Shift Scheduling",
                "Navigating to duty schedule for your station.",
                (stId) => `/stations/${stId}/personnel/schedule`
              )
            }
            className="px-3.5 py-3 rounded-lg border border-zinc-200 hover:border-red-600 hover:shadow-md hover:-translate-y-1 bg-white transition-all duration-200 group flex items-center gap-3 active:scale-[0.98]"
          >
            <div className="w-10 h-10 rounded-lg bg-red-100 text-red-700 flex items-center justify-center shrink-0 group-hover:bg-red-700 group-hover:text-white transition-colors">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="font-semibold text-sm text-zinc-900 block group-hover:text-zinc-900 leading-tight truncate">
                Duty Schedule
              </span>
              <span className="text-xs text-zinc-500 block leading-tight truncate">
                Daily &amp; Weekly
              </span>
            </div>
          </button>
        </div>
      )}
        </div>
      </div>

      {/* Station Selector Modal — kept for future admin use */}
      {stationPickerAction && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs">
          <div className="relative w-full max-w-lg bg-white rounded-lg shadow-xl border border-zinc-200 overflow-hidden animate-fadeIn">
            <div className="p-5 bg-red-700 text-white flex items-start justify-between">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-red-200 block">
                  Quick Action
                </span>
                <h3 className="text-base font-bold tracking-tight text-white">
                  {stationPickerAction.title}
                </h3>
                <p className="text-xs text-red-100 mt-0.5">
                  {stationPickerAction.description}
                </p>
              </div>
              <button
                onClick={() => setStationPickerAction(null)}
                className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 max-h-[60vh] overflow-y-auto space-y-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 block px-1">
                Select Destination Fire Station
              </span>
              <div className="divide-y divide-zinc-100 border border-zinc-200 rounded-md overflow-hidden">
                {stations.map((st) => (
                  <button
                    key={st.id}
                    onClick={() => {
                      const dest = stationPickerAction.targetRoute(st.id);
                      setStationPickerAction(null);
                      router.push(dest);
                    }}
                    className="w-full p-3 hover:bg-red-50/40 text-left transition-colors flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-md bg-zinc-100 group-hover:bg-red-100 text-zinc-600 group-hover:text-red-700 flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-semibold text-xs text-zinc-900 block leading-tight">
                          {st.stationName}
                        </span>
                        <span className="text-[11px] text-zinc-500 block">
                          {st.district}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-red-600 transition-colors" />
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 bg-zinc-50 border-t border-zinc-200 text-right">
              <button
                onClick={() => setStationPickerAction(null)}
                className="px-4 py-1.5 rounded-md text-xs font-semibold text-zinc-600 hover:bg-zinc-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
