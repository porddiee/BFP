import { getStations, getUserStation } from "@/services/stations";
import { getCurrentProfile } from "@/services/auth";
import { redirect } from "next/navigation";
import { RotatingSeal } from "@/components/layout/rotating-seal";
import { BackButton } from "@/components/ui/back-button";
import BfpStationDirectory from "@/components/bfp/bfp-station-directory";

export default async function BFPFireIncidentsStationsPage() {
  const profile = await getCurrentProfile();
  if (profile && profile.role !== "admin") {
    const userStation = await getUserStation(profile.id);
    if (userStation) {
      redirect(`/bfp/fire-incidents/${userStation.id}`);
    }
    redirect("/stations");
  }

  let stations: any[] = [];
  try {
    stations = await getStations();
  } catch (e) {
    console.error("Error fetching stations for fire incidents:", e);
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation */}
      <div>
        <BackButton href="/bfp" className="mb-3" />

        {/* Section Header */}
        <div className="p-5 sm:p-6 rounded-lg bg-red-700 border border-red-800 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-red-200 text-[11px] font-semibold uppercase tracking-wider">
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                <span>BFP Operational Module • Fire Suppression</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight break-words">
                Fire Incidents — Select a Fire Station
              </h1>
              <p className="text-xs sm:text-sm text-red-100/90 max-w-3xl leading-relaxed">
                Select any station below to review their logged structural fires, active alarm dispatches, and arson investigation reports.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto shrink-0">
              <RotatingSeal />
              <div className="px-4 py-2 rounded-md bg-white/10 border border-white/20 text-center shrink-0 w-full sm:w-auto">
                <span className="block text-lg sm:text-xl font-bold text-white tabular-nums">{stations.length}</span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-red-100">Reporting Stations</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <BfpStationDirectory
        stations={stations}
        basePath="/bfp/fire-incidents"
        statusLabel="Logs Active"
        actionPrefix="View Fire Incidents"
        actionButtonLabel="Open Reports"
      />
    </div>
  );
}
