import { getCurrentProfile, getPendingProfiles } from "@/services/auth";
import { getUserStation } from "@/services/stations";
import { getDashboardData } from "@/services/dashboard";
import { getStationMembers } from "@/services/personnel";
import { getFireIncidents, getEMSIncidents } from "@/services/reports";
import { createAdminClient } from "@/lib/supabase/admin";
import Link from "next/link";
import { RotatingSeal } from "@/components/layout/rotating-seal";
import {
  ShieldAlert,
  AlertTriangle,
  Phone,
  Users,
  CalendarDays,
  Flame,
  Ambulance,
  ArrowRight,
  PlusCircle,
  UserCheck,
  TrendingUp,
} from "lucide-react";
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

  // Station-specific data for Today's On-Duty Crew & Monthly Incident Summary
  let onDutyCrew: Array<{
    id: string;
    name: string;
    rank: string;
    role: string;
    shift: string;
    contact: string;
  }> = [];
  let totalEnrolledCrew = 0;
  let monthlyStats = {
    monthLabel: new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }),
    fireTotal: 0,
    fireActive: 0,
    fireResolved: 0,
    emsTotal: 0,
    emsActive: 0,
    emsCompleted: 0,
  };

  const todayName = new Date().toLocaleDateString("en-US", { weekday: "long" });
  const todayDateLabel = new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  if (!isAdmin && userStation) {
    try {
      const adminSupabase = createAdminClient();
      const [members, fireList, emsList, schedLog] = await Promise.all([
        getStationMembers(userStation.id),
        getFireIncidents(userStation.id),
        getEMSIncidents(userStation.id),
        adminSupabase
          .from("audit_logs")
          .select("new_values")
          .eq("action", "station_duty_schedule_update")
          .eq("record_id", userStation.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);

      totalEnrolledCrew = members.length;
      const savedSchedule = (schedLog.data?.new_values as any)?.schedule || null;

      onDutyCrew = members
        .filter((m: any, idx: number) => {
          const savedStatus = savedSchedule?.[m.id]?.[todayName];
          if (savedStatus) return savedStatus === "on_duty";
          if (todayName === "Friday") return idx % 2 === 0;
          if (todayName === "Saturday") return idx % 2 !== 0;
          return true;
        })
        .map((m: any) => {
          const prof = m.profiles || {};
          const rawPos = m.position || "Firefighter / Responder";
          const parts = rawPos.split(" • ");
          return {
            id: m.id,
            name: `${prof.first_name || ""} ${prof.last_name || ""}`.trim() || "Station Officer",
            rank: m.rank || "FO1",
            role: parts[0] || "Firefighter",
            shift: parts[1] || "Shift A",
            contact: prof.contact_number || "No contact",
          };
        });

      const now = new Date();
      const curMonth = now.getMonth();
      const curYear = now.getFullYear();
      const isThisMonth = (iso?: string) => {
        if (!iso) return false;
        const d = new Date(iso);
        return d.getMonth() === curMonth && d.getFullYear() === curYear;
      };

      const monthFires = fireList.filter((f) => isThisMonth(f.reported_at || f.created_at));
      const monthEms = emsList.filter((e) => isThisMonth(e.reported_at || e.created_at));

      monthlyStats = {
        ...monthlyStats,
        fireTotal: monthFires.length,
        fireActive: monthFires.filter((f) => f.status === "active" || f.status === "investigating").length,
        fireResolved: monthFires.filter((f) => f.status === "resolved").length,
        emsTotal: monthEms.length,
        emsActive: monthEms.filter((e) => e.status === "active").length,
        emsCompleted: monthEms.filter((e) => e.status === "resolved" || e.status === "transferred").length,
      };
    } catch (e) {
      console.error("Error loading station dashboard widgets:", e);
    }
  }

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
      <header className="px-5 py-4 rounded-lg bg-red-700 border border-red-800 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Rotating Surigao del Norte Seal Logo */}
            <RotatingSeal />

            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-2 text-red-200 text-[10px] font-semibold uppercase tracking-wider">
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
              <p className="text-xs text-red-100/90 max-w-2xl leading-snug">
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

      {/* 3. Operations Section: Role-tailored layout */}
      {isAdmin ? (
        /* Admin side: Side-by-side Real-Time Activity Feed & Station Performance Metrics */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <RealTimeActivityFeed initialActivities={activities} />
          <StationPerformanceMetrics metrics={performanceMetrics} />
        </div>
      ) : userStation ? (
        /* Station side: Today's On-Duty Crew & Monthly Incident Summary */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* 1. Today's On-Duty Crew Widget */}
          <section className="rounded-lg bg-white border border-zinc-200 shadow-xs overflow-hidden">
            <div className="px-5 py-3.5 border-b border-zinc-100 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-zinc-900 truncate">
                    Today&apos;s On-Duty Crew
                  </h2>
                  <p className="text-[11px] text-zinc-500">
                    {todayName}, {todayDateLabel} •{" "}
                    <span className="font-semibold text-emerald-700">
                      {onDutyCrew.length} of {totalEnrolledCrew} On Duty
                    </span>
                  </p>
                </div>
              </div>
              <Link
                href={`/stations/${userStation.id}/personnel/schedule`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline shrink-0"
              >
                <span>Schedule</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {onDutyCrew.length === 0 ? (
              <div className="p-6 text-center text-xs text-zinc-500">
                <Users className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                <p className="font-semibold text-zinc-700">No personnel scheduled on duty today</p>
                <Link
                  href={`/stations/${userStation.id}/personnel`}
                  className="inline-flex items-center gap-1 text-red-700 font-semibold mt-2 hover:underline"
                >
                  <CalendarDays className="w-3.5 h-3.5" />
                  <span>Enroll or assign crew</span>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-zinc-100 max-h-[340px] overflow-y-auto">
                {onDutyCrew.map((person) => (
                  <div
                    key={person.id}
                    className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-zinc-50/70 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-zinc-100 text-zinc-700 border border-zinc-200 shrink-0">
                          {person.rank}
                        </span>
                        <span className="text-xs font-semibold text-zinc-900 truncate">
                          {person.name}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-500 truncate mt-0.5">
                        {person.role} • {person.shift}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-zinc-500 font-mono">
                        <Phone className="w-3 h-3 text-zinc-400" />
                        {person.contact}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        ON DUTY
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 3. Monthly Incident Trend / Summary Widget */}
          <section className="rounded-lg bg-white border border-zinc-200 shadow-xs overflow-hidden">
            <div className="px-5 py-3.5 border-b border-zinc-100 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-md bg-red-50 border border-red-200/80 text-red-700 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-zinc-900 truncate">
                    Monthly Incident Summary
                  </h2>
                  <p className="text-[11px] text-zinc-500">{monthlyStats.monthLabel}</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-zinc-100 text-zinc-700 border border-zinc-200 tabular-nums shrink-0">
                {monthlyStats.fireTotal + monthlyStats.emsTotal} Total
              </span>
            </div>

            <div className="p-4 space-y-3.5">
              {/* Fire Incidents Row */}
              <div className="p-3.5 rounded-md border border-zinc-200 bg-zinc-50/60 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-md bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                      <Flame className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-zinc-900 block">Fire Incidents</span>
                      <span className="text-[11px] text-zinc-500">
                        {monthlyStats.fireActive} Active/Investigating • {monthlyStats.fireResolved} Resolved
                      </span>
                    </div>
                  </div>
                  <span className="text-lg font-bold text-zinc-900 tabular-nums">
                    {monthlyStats.fireTotal}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <div className="flex-1 h-1.5 rounded-full bg-zinc-200 overflow-hidden mr-3">
                    <div
                      className="h-full bg-red-600 rounded-full"
                      style={{
                        width:
                          monthlyStats.fireTotal > 0
                            ? `${Math.round((monthlyStats.fireResolved / monthlyStats.fireTotal) * 100)}%`
                            : "0%",
                      }}
                    />
                  </div>
                  <Link
                    href={`/bfp/fire-incidents/${userStation.id}`}
                    className="font-semibold text-red-700 hover:underline shrink-0 inline-flex items-center gap-1"
                  >
                    <span>View Fire Logs</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>

              {/* EMS Incidents Row */}
              <div className="p-3.5 rounded-md border border-zinc-200 bg-zinc-50/60 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-md bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <Ambulance className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-zinc-900 block">EMS Dispatches</span>
                      <span className="text-[11px] text-zinc-500">
                        {monthlyStats.emsActive} Active • {monthlyStats.emsCompleted} Resolved/Transferred
                      </span>
                    </div>
                  </div>
                  <span className="text-lg font-bold text-zinc-900 tabular-nums">
                    {monthlyStats.emsTotal}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <div className="flex-1 h-1.5 rounded-full bg-zinc-200 overflow-hidden mr-3">
                    <div
                      className="h-full bg-emerald-600 rounded-full"
                      style={{
                        width:
                          monthlyStats.emsTotal > 0
                            ? `${Math.round((monthlyStats.emsCompleted / monthlyStats.emsTotal) * 100)}%`
                            : "0%",
                      }}
                    />
                  </div>
                  <Link
                    href={`/bfp/ems/${userStation.id}`}
                    className="font-semibold text-red-700 hover:underline shrink-0 inline-flex items-center gap-1"
                  >
                    <span>View EMS Logs</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>
      ) : (
        /* Unregistered Station User: Setup Prompt */
        <div className="p-6 rounded-lg bg-white border border-zinc-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-sm sm:text-base font-bold text-zinc-900">
              No Fire Station Registered Yet
            </h2>
            <p className="text-xs text-zinc-500 max-w-xl">
              Complete your station setup to unlock your personnel roster, apparatus inventory, duty scheduling, and incident reporting tools.
            </p>
          </div>
          <Link
            href="/stations"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-red-700 hover:bg-red-800 text-white text-xs font-semibold uppercase tracking-wider transition-colors shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Register My Station</span>
          </Link>
        </div>
      )}
    </div>
  );
}
