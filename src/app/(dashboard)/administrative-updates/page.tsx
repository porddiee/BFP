import { getAdministrativeUpdatesData } from "@/services/administrative";
import AdministrativeUpdatesTable from "@/components/administrative/administrative-updates-table";
import { getCurrentProfile } from "@/services/auth";
import { getUserStation } from "@/services/stations";
import { RotatingSeal } from "@/components/layout/rotating-seal";

export default async function AdministrativeUpdatesPage() {
  const profile = await getCurrentProfile();
  const isAdmin = profile?.role === "admin";

  const [allRecords, userStation] = await Promise.all([
    getAdministrativeUpdatesData(),
    profile && !isAdmin ? getUserStation(profile.id) : Promise.resolve(null),
  ]);

  // Station users only see their own station; Admins see all stations
  const visibleRecords = isAdmin
    ? allRecords
    : userStation
    ? allRecords.filter((r) => r.id === userStation.id)
    : [];

  return (
    <div className="space-y-4">
      {/* Page Header Banner (Hidden on Print for Official Letterhead) */}
      <div className="px-5 py-4 rounded-lg bg-red-700 border border-red-800 shadow-xs print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-red-200 text-[10px] font-semibold uppercase tracking-wider">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              <span>
                {isAdmin
                  ? "Provincial Administrative Matrix • Surigao del Norte"
                  : `Station Administrative Report • ${userStation?.name || "My Station"}`}
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight break-words">
              Administrative Updates
            </h1>
            <p className="text-xs text-red-100/90 max-w-2xl leading-snug">
              {isAdmin
                ? "Consolidated operational matrix of Surigao del Norte fire stations, commanders, personnel strength, and fleet distribution."
                : "Review and update your station's administrative status, commander, personnel strength, apparatus counts, and remarks."}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto shrink-0">
            <RotatingSeal />
            <div className="px-3.5 py-1.5 rounded-md bg-white/10 border border-white/20 text-center shrink-0 w-full sm:w-auto">
              <span className="block text-base sm:text-lg font-bold text-white tabular-nums">
                {visibleRecords.length}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-red-100">
                {isAdmin ? "Stations Reported" : "My Station"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Administrative Matrix Table */}
      <AdministrativeUpdatesTable
        initialRecords={visibleRecords}
        isAdmin={isAdmin}
        userStationId={userStation?.id || null}
      />
    </div>
  );
}
