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
    <div className="space-y-6">
      {/* Page Header Banner (Hidden on Print for Official Letterhead) */}
      <div className="p-5 sm:p-6 rounded-lg bg-red-700 border border-red-800 shadow-xs print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-red-200 text-[11px] font-semibold uppercase tracking-wider">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              <span>
                {isAdmin
                  ? "Provincial Administrative Matrix • Surigao del Norte"
                  : `Station Administrative Report • ${userStation?.name || "My Station"}`}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight break-words">
              Administrative Updates
            </h1>
            <p className="text-xs sm:text-sm text-red-100/90 max-w-3xl leading-relaxed">
              {isAdmin
                ? "Consolidated operational matrix of all fire stations across Surigao del Norte. Review assigned station commanders, gender-disaggregated personnel strength, and BFP vs. LGU apparatus fleet distribution."
                : "Review and update your station's administrative status, assigned commander, personnel strength, apparatus counts, and operational remarks."}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto shrink-0">
            <RotatingSeal />
            <div className="px-4 py-2 rounded-md bg-white/10 border border-white/20 text-center shrink-0 w-full sm:w-auto">
              <span className="block text-lg sm:text-xl font-bold text-white tabular-nums">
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
