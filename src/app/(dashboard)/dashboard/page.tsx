import { getCurrentProfile, getPendingProfiles } from "@/services/auth";
import { getStations, getUserStation } from "@/services/stations";
import { getDashboardData } from "@/services/dashboard";
import Link from "next/link";
import Image from "next/image";
import {
  ShieldAlert,
  AlertTriangle,
} from "lucide-react";
import DashboardCardsView from "@/components/dashboard/dashboard-cards-view";
import QuickActionsPanel from "@/components/dashboard/quick-actions-panel";
import RealTimeActivityFeed from "@/components/dashboard/real-time-activity-feed";
import StationPerformanceMetrics from "@/components/dashboard/station-performance-metrics";
import OperationalSummaryStrip, {
  type SummaryMetricItem,
} from "@/components/dashboard/operational-summary-strip";

export default async function DashboardPage() {
  const profile = await getCurrentProfile();

  if (!profile) {
    return (
      <div className="text-center py-20 bg-white border border-zinc-200 rounded-2xl max-w-lg mx-auto shadow-sm">
        <AlertTriangle className="w-10 h-10 text-red-600 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-black mb-2">Session Expired</h2>
        <p className="text-xs text-zinc-500 mb-6">Unable to load profile. This usually means:</p>
        <ul className="text-xs text-zinc-500 text-left mb-6 space-y-1">
          <li>• Your profile record hasn&apos;t been created in the database</li>
          <li>• Your profile approval status is not &apos;approved&apos;</li>
          <li>• Row Level Security policies are blocking access</li>
        </ul>
        <Link
          href="/login"
          className="px-6 py-2.5 rounded-xl bg-red-600 text-white font-bold text-xs uppercase tracking-wider red-glow"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const isAdmin = profile.role === "admin";
  let pendingCount = 0;
  let userStation = null;

  if (isAdmin) {
    try {
      const pending = await getPendingProfiles();
      pendingCount = pending.length;
    } catch (e) {
      console.error("Admin dashboard pending count error:", e);
    }
  } else {
    try {
      userStation = await getUserStation(profile.id);
    } catch (e) {
      console.error("Error fetching user station:", e);
    }
  }

  // Fetch comprehensive consolidated dashboard data (activities, performance, metrics)
  const { summaryMetrics, activities, performanceMetrics, stations } =
    await getDashboardData();

  const stationsCount = summaryMetrics.totalStations;

  // Format station options for Quick Actions selector (admin use)
  const stationOptions = stations.map((s) => ({
    id: s.id,
    stationName: s.stationName,
    district: s.district,
  }));

  // Build real operational summary metrics from existing database records
  const myStationRecord =
    !isAdmin && userStation
      ? stations.find((s) => s.id === userStation.id)
      : null;
  const myStationPerf =
    !isAdmin && userStation
      ? performanceMetrics.find((m) => m.stationId === userStation.id)
      : null;

  const summaryItems: SummaryMetricItem[] = isAdmin
    ? [
        {
          label: "Fire Stations",
          value: summaryMetrics.totalStations,
          subtext: "Registered & active",
          href: "/stations",
          icon: "stations",
        },
        {
          label: "Pending Approvals",
          value: pendingCount,
          subtext: pendingCount > 0 ? "Awaiting review" : "All caught up",
          href: "/admin/registrations",
          icon: "pending",
          highlight: pendingCount > 0,
        },
        {
          label: "Personnel Force",
          value: summaryMetrics.totalPersonnelDuty,
          subtext: "Active roster records",
          href: "/administrative-updates",
          icon: "personnel",
        },
        {
          label: "Apparatus Fleet",
          value: summaryMetrics.operationalFleetCount,
          subtext: "Firetrucks & ambulances",
          href: "/administrative-updates",
          icon: "equipment",
        },
        {
          label: "Incident Reports",
          value: summaryMetrics.totalIncidentsCount,
          subtext: `${summaryMetrics.totalFireIncidents} Fire • ${summaryMetrics.totalEMSIncidents} EMS`,
          href: "/bfp",
          icon: "incidents",
        },
      ]
    : [
        {
          label: "My Station",
          value: userStation ? "Active" : "Unassigned",
          subtext: userStation ? userStation.name : "Setup required",
          href: "/stations",
          icon: "stations",
        },
        {
          label: "Personnel Roster",
          value: myStationRecord?.personnelTotal ?? 0,
          subtext: myStationRecord
            ? `${myStationRecord.personnelMale} Male • ${myStationRecord.personnelFemale} Female`
            : "No personnel data",
          href: userStation ? `/stations/${userStation.id}/personnel` : "/stations",
          icon: "personnel",
        },
        {
          label: "Apparatus Fleet",
          value: myStationRecord
            ? myStationRecord.firetruckTotal + myStationRecord.ambulanceTotal
            : 0,
          subtext: myStationRecord
            ? `${myStationRecord.firetruckTotal} Firetruck • ${myStationRecord.ambulanceTotal} Ambulance`
            : "No equipment data",
          href: userStation ? `/stations/${userStation.id}/equipment` : "/stations",
          icon: "equipment",
        },
        {
          label: "Station Incidents",
          value: myStationPerf?.totalIncidents ?? 0,
          subtext: myStationPerf
            ? `${myStationPerf.fireCount} Fire • ${myStationPerf.emsCount} EMS`
            : "No incidents logged",
          href: "/bfp",
          icon: "incidents",
        },
      ];

  return (
    <div className="space-y-5">
      {/* Command Header */}
      <header className="px-5 py-4 sm:px-6 sm:py-5 rounded-lg bg-red-700 border border-red-800 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Rotating Surigao del Norte Seal Logo */}
            <div className="relative shrink-0 flex items-center justify-center">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full p-1 bg-white/10 border border-white/25 flex items-center justify-center overflow-hidden">
                <Image
                  src="/images/Surigao del Norte Fire Protection Seal.png"
                  alt="Surigao del Norte Fire Protection Seal"
                  width={64}
                  height={64}
                  className="w-full h-full object-contain animate-spin-slow select-none pointer-events-none"
                  priority
                />
              </div>
            </div>

            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-2 text-red-100 text-[11px] font-semibold uppercase tracking-wider">
                <span className="h-1.5 w-1.5 rounded-full bg-white shrink-0" />
                <span className="truncate">
                  {isAdmin
                    ? "Provincial Admin • Surigao del Norte"
                    : userStation
                    ? `Station Officer • ${userStation.name}`
                    : "Station Officer Portal"}
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight break-words">
                Welcome back, {profile.first_name} {profile.last_name}
              </h1>
              <p className="text-xs sm:text-[13px] text-red-100/90 max-w-2xl leading-snug">
                {isAdmin
                  ? "Manage fire stations across Surigao del Norte. Review personnel, equipment, real-time activity, and operational performance."
                  : userStation
                  ? `Operational command center for ${userStation.name}. Manage personnel rosters, fleet equipment, and report incidents.`
                  : "Manage your station personnel, equipment, and incident reports."}
              </p>
            </div>
          </div>

          {isAdmin && pendingCount > 0 && (
            <div className="flex shrink-0">
              <Link
                href="/admin/registrations"
                className="w-full sm:w-auto px-4 py-2 rounded-md bg-white text-red-700 hover:bg-red-50 font-semibold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 shadow-xs shrink-0 touch-manipulation min-h-[38px]"
              >
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Pending Users ({pendingCount})</span>
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* 1. Operational Summary Metrics (real database counts) */}
      <OperationalSummaryStrip items={summaryItems} />

      {/* 2. Quick Actions Panel: floating action button with flyout (role-tailored) */}
      <QuickActionsPanel
        isAdmin={isAdmin}
        userStationId={userStation?.id}
        stations={stationOptions}
      />

      {/* 3. Command Center Modules with Grid / List Layout Toggle */}
      <DashboardCardsView stationsCount={stationsCount} />

      {/* 4. Operations Section: Role-tailored layout */}
      {isAdmin ? (
        /* Admin side: Side-by-side Real-Time Activity Feed & Station Performance Metrics */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <RealTimeActivityFeed initialActivities={activities} />
          <StationPerformanceMetrics metrics={performanceMetrics} />
        </div>
      ) : (
        /* Station side: Operations section intentionally hidden for station users */
        null
      )}
    </div>
  );
}
