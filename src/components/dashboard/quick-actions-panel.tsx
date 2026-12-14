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
  MapPin,
  Maximize2,
  ExternalLink,
  Radio,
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

const GPS_MAP_URL = "https://gps.testingkurt.site/map/";

export default function QuickActionsPanel({
  isAdmin,
  userStationId,
}: Props) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"actions" | "gps">("actions");
  const [isGpsModalOpen, setIsGpsModalOpen] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Reset tab when panel closes
  useEffect(() => {
    if (!isOpen) setActiveTab("actions");
  }, [isOpen]);

  /* Close flyout when clicking outside the button/panel */
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isOpen &&
        !isGpsModalOpen &&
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
  }, [isOpen, isGpsModalOpen]);

  /* Close flyout / modal on Escape */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (isGpsModalOpen) {
        setIsGpsModalOpen(false);
      } else if (isOpen) {
        setIsOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isGpsModalOpen]);

  /** Station user: navigate directly to their own station route, or Station Setup if unregistered */
  const handleStationAction = (targetRoute: (stId: string) => string) => {
    setIsOpen(false);
    if (userStationId) {
      router.push(targetRoute(userStationId));
    } else {
      router.push("/stations");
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
        className="pointer-events-auto inline-flex items-center justify-center rounded-full bg-red-700 border border-red-800 h-12 w-12 text-white shadow-lg shadow-red-900/25 hover:bg-red-600 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 active:scale-95"
      >
        {isOpen ? <X className="w-5 h-5" /> : <Zap className="w-5 h-5" />}
      </button>

      {/* Flyout Panel */}
      <div
        ref={panelRef}
        className={`pointer-events-auto fixed inset-x-3 bottom-[84px] sm:inset-x-auto sm:right-6 ${
          activeTab === "gps" ? "sm:w-[540px]" : "sm:w-[390px]"
        } rounded-lg bg-white border border-zinc-200 shadow-2xl flex flex-col overflow-hidden transition-all duration-200 ease-out origin-bottom-right ${
          isOpen ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
        }`}
      >
        {/* Official Command Header */}
        <div className="bg-red-700 border-b border-red-800 px-4 py-3.5 text-white">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-red-100">
                <span className="h-1.5 w-1.5 rounded-full bg-white shrink-0" />
                <span>{isAdmin ? "Provincial Command" : "Station Operations"}</span>
              </div>
              <h2 className="text-sm font-bold tracking-tight text-white mt-0.5">
                Tactical Quick Actions
              </h2>
              <p className="text-[11px] text-red-100/90 mt-0.5 leading-snug">
                {isAdmin
                  ? "Provincial command shortcuts and live fleet GPS tracking."
                  : "Station shortcuts, reports, and live GPS tracking."}
              </p>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-md text-red-100 hover:text-white hover:bg-white/15 transition-colors shrink-0"
              aria-label="Close Tactical Quick Actions"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Segmented Tab Switcher (Admin & Station Roles) */}
          <div className="mt-3 grid grid-cols-2 gap-1 p-1 rounded-md bg-red-800/70 border border-red-900/40">
            <button
              type="button"
              onClick={() => setActiveTab("actions")}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                activeTab === "actions"
                  ? "bg-white text-red-700 shadow-xs"
                  : "text-red-100 hover:text-white"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Quick Actions</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("gps")}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                activeTab === "gps"
                  ? "bg-white text-red-700 shadow-xs"
                  : "text-red-100 hover:text-white"
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Live GPS Map</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="overflow-y-auto max-h-[65vh] bg-zinc-50/70 p-3">
          {activeTab === "gps" ? (
            /* Live GPS Tracking Panel */
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-semibold text-zinc-800">
                    BFP Live GPS Tracking
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <a
                    href={GPS_MAP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-zinc-200 bg-white hover:border-zinc-300 text-[11px] font-semibold text-zinc-700 transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>New Tab</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      setIsGpsModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-700 hover:bg-red-800 text-[11px] font-semibold text-white transition-colors"
                  >
                    <Maximize2 className="w-3 h-3" />
                    <span>Expand Map</span>
                  </button>
                </div>
              </div>

              <div className="rounded-lg overflow-hidden border border-zinc-200 bg-white shadow-xs">
                <iframe
                  src={GPS_MAP_URL}
                  title="BFP Live GPS Tracking"
                  className="w-full h-[360px] border-0 block"
                  allowFullScreen
                />
              </div>
              <p className="text-[11px] text-zinc-500 px-1">
                Note: <code className="text-zinc-700">gps.testingkurt.site</code> allows embedding on{" "}
                <code className="text-zinc-700">bfp-surigao.vercel.app</code> and{" "}
                <code className="text-zinc-700">localhost:5500</code>. If running locally on port 3000, use{" "}
                <span className="font-semibold text-zinc-700">New Tab</span> or run dev on port 5500.
              </p>
            </div>
          ) : isAdmin ? (
            /* ADMIN — Provincial Command Shortcuts */
            <div className="space-y-2">
              {/* Featured Live GPS Launcher */}
              <button
                type="button"
                onClick={() => setIsGpsModalOpen(true)}
                className="w-full px-3.5 py-3 rounded-md border border-red-200 bg-red-50/60 hover:bg-red-50 hover:border-red-400 transition-colors group flex items-center justify-between gap-3 text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-md bg-red-700 text-white flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs sm:text-sm text-zinc-900 truncate">
                        Live GPS Tracking
                      </span>
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[10px] font-semibold uppercase tracking-wider">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Live
                      </span>
                    </div>
                    <span className="text-[11px] text-zinc-600 block truncate">
                      Open 80vh provincial unit tracking map
                    </span>
                  </div>
                </div>
                <Maximize2 className="w-4 h-4 text-red-600 shrink-0 group-hover:scale-110 transition-transform" />
              </button>

              <div className="rounded-md border border-zinc-200 bg-white divide-y divide-zinc-100 overflow-hidden">
                <Link
                  href="/stations"
                  onClick={() => setIsOpen(false)}
                  className="px-3.5 py-2.5 hover:bg-zinc-50 transition-colors group flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-md bg-zinc-100 text-zinc-700 group-hover:bg-red-700 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="font-semibold text-xs sm:text-sm text-zinc-900 block leading-tight truncate">
                        All Fire Stations
                      </span>
                      <span className="text-[11px] text-zinc-500 block leading-tight truncate">
                        Province-wide station directory
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-red-700 shrink-0 transition-colors" />
                </Link>

                <Link
                  href="/bfp"
                  onClick={() => setIsOpen(false)}
                  className="px-3.5 py-2.5 hover:bg-zinc-50 transition-colors group flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-md bg-zinc-100 text-zinc-700 group-hover:bg-red-700 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                      <Flame className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="font-semibold text-xs sm:text-sm text-zinc-900 block leading-tight truncate">
                        BFP Operations
                      </span>
                      <span className="text-[11px] text-zinc-500 block leading-tight truncate">
                        Fire, EMS &amp; Special Operations overview
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-red-700 shrink-0 transition-colors" />
                </Link>

                <Link
                  href="/administrative-updates"
                  onClick={() => setIsOpen(false)}
                  className="px-3.5 py-2.5 hover:bg-zinc-50 transition-colors group flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-md bg-zinc-100 text-zinc-700 group-hover:bg-red-700 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                      <FileSpreadsheet className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="font-semibold text-xs sm:text-sm text-zinc-900 block leading-tight truncate">
                        Administrative Updates
                      </span>
                      <span className="text-[11px] text-zinc-500 block leading-tight truncate">
                        Consolidated PDF / Excel matrix
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-red-700 shrink-0 transition-colors" />
                </Link>

                <Link
                  href="/admin/registrations"
                  onClick={() => setIsOpen(false)}
                  className="px-3.5 py-2.5 hover:bg-zinc-50 transition-colors group flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-md bg-zinc-100 text-zinc-700 group-hover:bg-red-700 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="font-semibold text-xs sm:text-sm text-zinc-900 block leading-tight truncate">
                        Approve Accounts
                      </span>
                      <span className="text-[11px] text-zinc-500 block leading-tight truncate">
                        Review pending station registrations
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-red-700 shrink-0 transition-colors" />
                </Link>
              </div>
            </div>
          ) : (
            /* STATION USER — Operational CRUD Shortcuts + Live GPS */
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setIsGpsModalOpen(true)}
                className="w-full px-3.5 py-3 rounded-md border border-red-200 bg-red-50/60 hover:bg-red-50 hover:border-red-400 transition-colors group flex items-center justify-between gap-3 text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-md bg-red-700 text-white flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs sm:text-sm text-zinc-900 truncate">
                        Live GPS Tracking
                      </span>
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[10px] font-semibold uppercase tracking-wider">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Live
                      </span>
                    </div>
                    <span className="text-[11px] text-zinc-600 block truncate">
                      Open 80vh live unit tracking map
                    </span>
                  </div>
                </div>
                <Maximize2 className="w-4 h-4 text-red-600 shrink-0 group-hover:scale-110 transition-transform" />
              </button>

              <div className="rounded-md border border-zinc-200 bg-white divide-y divide-zinc-100 overflow-hidden">
              <button
                type="button"
                onClick={() => handleStationAction((stId) => `/bfp/fire-incidents/${stId}`)}
                className="w-full px-3.5 py-2.5 hover:bg-zinc-50 transition-colors group flex items-center justify-between gap-3 text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-md bg-zinc-100 text-zinc-700 group-hover:bg-red-700 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                    <Flame className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-semibold text-xs sm:text-sm text-zinc-900 block leading-tight truncate">
                      Report Fire
                    </span>
                    <span className="text-[11px] text-zinc-500 block leading-tight truncate">
                      Log fire incident &amp; suppression report
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-red-700 shrink-0 transition-colors" />
              </button>

              <button
                type="button"
                onClick={() => handleStationAction((stId) => `/bfp/ems/${stId}`)}
                className="w-full px-3.5 py-2.5 hover:bg-zinc-50 transition-colors group flex items-center justify-between gap-3 text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-md bg-zinc-100 text-zinc-700 group-hover:bg-red-700 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                    <Ambulance className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-semibold text-xs sm:text-sm text-zinc-900 block leading-tight truncate">
                      Log EMS Call
                    </span>
                    <span className="text-[11px] text-zinc-500 block leading-tight truncate">
                      Ambulance dispatch &amp; patient care
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-red-700 shrink-0 transition-colors" />
              </button>

              <button
                type="button"
                onClick={() => handleStationAction((stId) => `/stations/${stId}/personnel`)}
                className="w-full px-3.5 py-2.5 hover:bg-zinc-50 transition-colors group flex items-center justify-between gap-3 text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-md bg-zinc-100 text-zinc-700 group-hover:bg-red-700 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                    <UserPlus className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-semibold text-xs sm:text-sm text-zinc-900 block leading-tight truncate">
                      Add Personnel
                    </span>
                    <span className="text-[11px] text-zinc-500 block leading-tight truncate">
                      Manage station duty roster
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-red-700 shrink-0 transition-colors" />
              </button>

              <button
                type="button"
                onClick={() => handleStationAction((stId) => `/stations/${stId}/equipment`)}
                className="w-full px-3.5 py-2.5 hover:bg-zinc-50 transition-colors group flex items-center justify-between gap-3 text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-md bg-zinc-100 text-zinc-700 group-hover:bg-red-700 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                    <Truck className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-semibold text-xs sm:text-sm text-zinc-900 block leading-tight truncate">
                      Manage Fleet
                    </span>
                    <span className="text-[11px] text-zinc-500 block leading-tight truncate">
                      Apparatus &amp; PPE inventory
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-red-700 shrink-0 transition-colors" />
              </button>

              <button
                type="button"
                onClick={() => handleStationAction((stId) => `/stations/${stId}/personnel/schedule`)}
                className="w-full px-3.5 py-2.5 hover:bg-zinc-50 transition-colors group flex items-center justify-between gap-3 text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-md bg-zinc-100 text-zinc-700 group-hover:bg-red-700 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                    <CalendarDays className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-semibold text-xs sm:text-sm text-zinc-900 block leading-tight truncate">
                      Duty Schedule
                    </span>
                    <span className="text-[11px] text-zinc-500 block leading-tight truncate">
                      Daily &amp; weekly shift assignments
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-red-700 shrink-0 transition-colors" />
              </button>

              <Link
                href="/administrative-updates"
                onClick={() => setIsOpen(false)}
                className="px-3.5 py-2.5 hover:bg-zinc-50 transition-colors group flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-md bg-zinc-100 text-zinc-700 group-hover:bg-red-700 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                    <FileSpreadsheet className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-semibold text-xs sm:text-sm text-zinc-900 block leading-tight truncate">
                      Administrative Matrix
                    </span>
                    <span className="text-[11px] text-zinc-500 block leading-tight truncate">
                      Update &amp; export station report
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-red-700 shrink-0 transition-colors" />
              </Link>
            </div>
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen (80vh) Live GPS Tracking Modal */}
      {isGpsModalOpen && (
        <div
          className="pointer-events-auto fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-fadeIn"
          onClick={() => setIsGpsModalOpen(false)}
        >
          <div
            className="relative w-full max-w-6xl bg-white rounded-xl shadow-2xl border border-zinc-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 bg-red-700 text-white flex items-center justify-between gap-3 border-b border-red-800">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-md bg-white/15 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-white" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-white truncate">
                      BFP Live GPS Tracking
                    </h3>
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-300/30 text-emerald-100 text-[10px] font-semibold uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Live
                    </span>
                  </div>
                  <p className="text-[11px] text-red-100 truncate">
                    Provincial Command Unit Telemetry &amp; Map View
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={GPS_MAP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Open in New Tab</span>
                </a>
                <button
                  type="button"
                  onClick={() => setIsGpsModalOpen(false)}
                  className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors"
                  aria-label="Close Live GPS Map"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="bg-zinc-100 p-2 sm:p-3">
              <iframe
                src={GPS_MAP_URL}
                title="BFP Live GPS Tracking"
                className="w-full h-[80vh] rounded-xl border-0"
                allowFullScreen
              />
              <p className="text-[11px] text-zinc-500 text-center pt-2">
                Note: <code className="text-zinc-700">gps.testingkurt.site</code> permits iframe embedding on{" "}
                <code className="text-zinc-700">bfp-surigao.vercel.app</code> and{" "}
                <code className="text-zinc-700">localhost:5500</code> (not <code className="text-zinc-700">localhost:3000</code>).
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
