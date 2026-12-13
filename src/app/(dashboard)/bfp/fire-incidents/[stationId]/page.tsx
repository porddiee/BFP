import { getStationById, getUserStation } from "@/services/stations";
import { getFireIncidents } from "@/services/reports";
import { getCurrentProfile } from "@/services/auth";
import Link from "next/link";
import { ArrowLeft, Flame, AlertTriangle, CheckCircle2, Clock, MapPin, Truck, ShieldAlert, Lock } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import AddFireIncidentModal from "@/components/incidents/add-fire-incident-modal";
import IncidentListView from "@/components/incidents/incident-list-view";
import { RotatingSeal } from "@/components/layout/rotating-seal";

export default async function StationFireIncidentsPage({
  params,
}: {
  params: { stationId: string };
}) {
  const { stationId } = params;

  let station;
  try {
    station = await getStationById(stationId);
  } catch {
    notFound();
  }

  if (!station) notFound();

  // Ownership & Role Verification
  const profile = await getCurrentProfile();
  const isAdmin = profile?.role === "admin";
  let isOwner = false;
  if (profile && !isAdmin) {
    try {
      const userStation = await getUserStation(profile.id);
      if (userStation && userStation.id === stationId) {
        isOwner = true;
      }
    } catch (e) {
      console.error("Error verifying station ownership:", e);
    }
  }

  if (!isAdmin && !isOwner) {
    redirect("/stations");
  }

  let dbIncidents: any[] = [];
  try {
    dbIncidents = await getFireIncidents(stationId);
  } catch (e) {
    console.error("Error loading fire incidents:", e);
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation */}
      <div>
        <Link
          href="/bfp"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-white border border-zinc-300 hover:border-red-600 hover:bg-red-50/40 text-zinc-800 hover:text-red-700 text-xs font-semibold shadow-xs transition-colors mb-3 touch-manipulation min-h-[36px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </Link>

        {/* Station Fire Incidents Header */}
        <div className="p-5 sm:p-6 rounded-lg bg-red-700 border border-red-800 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-red-200 text-[11px] font-semibold uppercase tracking-wider">
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                <span>Fire Suppression Logs • {station.name}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight break-words">
                Fire Incidents &amp; Alarm History
              </h1>
              <p className="text-xs sm:text-sm text-red-100/90 max-w-3xl leading-relaxed">
                Official operational logs of fire alarms, apparatus dispatches, and suppression reports for this station.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto shrink-0">
              <RotatingSeal />
              <div className="px-4 py-2 rounded-md bg-white/10 border border-white/20 text-center flex-1 sm:flex-initial">
              <span className="block text-lg sm:text-xl font-bold text-white tabular-nums">{dbIncidents.length}</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-red-100">Total Fires</span>
            </div>
            {isOwner ? (
              <AddFireIncidentModal stationId={stationId} />
            ) : isAdmin ? (
              <div className="px-3.5 py-2 rounded-md bg-white/10 border border-white/20 text-center flex items-center justify-center gap-1.5 text-red-100">
                <Lock className="w-3.5 h-3.5 shrink-0 text-white" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-white">Provincial Oversight (Read-Only)</span>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>

      {/* Incident Cards or Empty State with interactive resolution and delete for owners */}
      {dbIncidents.length === 0 ? (
        <div className="p-12 text-center bg-zinc-50 border-2 border-dashed border-zinc-200 rounded-2xl space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-zinc-100 flex items-center justify-center text-zinc-400 mx-auto">
            <Flame className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-black">No Fire Incidents Logged</h3>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            {isOwner
              ? `There are no fire suppression calls recorded for ${station.name}. Click "Report Fire Incident" above to log an incident report.`
              : `There are no fire suppression calls recorded for ${station.name}.`}
          </p>
        </div>
      ) : (
        <IncidentListView stationId={stationId} isOwner={isOwner} type="fire" incidents={dbIncidents} />
      )}
    </div>
  );
}
