import { getStationById, getUserStation } from "@/services/stations";
import { getEquipment } from "@/services/equipment";
import { getCurrentProfile } from "@/services/auth";
import Link from "next/link";
import { ArrowLeft, Truck, Shield, Lock } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import AddEquipmentModal from "@/components/stations/add-equipment-modal";
import EquipmentRosterView from "@/components/stations/equipment-roster-view";
import { RotatingSeal } from "@/components/layout/rotating-seal";

export default async function StationEquipmentPage({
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

  let dbEquipment: any[] = [];
  try {
    dbEquipment = await getEquipment(stationId);
  } catch (e) {
    console.error("Error loading equipment:", e);
  }

  // Filter actual items from the database
  const apparatusList = dbEquipment.filter((eq) =>
    ["Fire Truck", "Water Tanker", "Rescue Vehicle", "Ambulance", "Fire Apparatus"].some(t => 
      eq.type?.toLowerCase().includes(t.toLowerCase()) || eq.name?.toLowerCase().includes("truck") || eq.name?.toLowerCase().includes("engine")
    ) || !eq.type?.toLowerCase().includes("ppe")
  );

  const ppeList = dbEquipment.filter((eq) =>
    eq.type?.toLowerCase().includes("ppe") || eq.type?.toLowerCase().includes("gear") || eq.type?.toLowerCase().includes("scba")
  );

  const operationalCount = dbEquipment.filter((eq) => eq.status === "operational").length;
  const readinessPct = dbEquipment.length > 0 ? Math.round((operationalCount / dbEquipment.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation */}
      <div>
        <Link
          href="/stations"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-white border border-zinc-300 hover:border-red-600 hover:bg-red-50/40 text-zinc-800 hover:text-red-700 text-xs font-semibold shadow-xs transition-colors mb-3 touch-manipulation min-h-[36px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </Link>
      </div>

      {/* Station Equipment Header */}
      <div className="p-5 sm:p-6 rounded-lg bg-red-700 border border-red-800 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-red-200 text-[11px] font-semibold uppercase tracking-wider">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              <span>Equipment &amp; Fleet • {station.name}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight break-words">
              Available Fire Trucks &amp; PPEs
            </h1>
            <p className="text-xs sm:text-sm text-red-100/90 max-w-3xl leading-relaxed">
              Inventory of frontline apparatus, protective equipment readiness, and operational services registered to this station.
            </p>
          </div>

          {/* Quick Metrics & Add Action */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto shrink-0">
            <RotatingSeal />
            <div className="grid grid-cols-2 gap-2 flex-1 sm:flex-initial">
              <div className="px-3 sm:px-4 py-2 sm:py-3 rounded-xl bg-white/10 border border-white/20 text-center">
                <span className="block text-lg sm:text-xl font-black text-white">{apparatusList.length}</span>
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-red-100">Apparatus</span>
              </div>
              <div className="px-3 sm:px-4 py-2 sm:py-3 rounded-xl bg-white/20 border border-white/30 text-center">
                <span className="block text-lg sm:text-xl font-black text-white">
                  {dbEquipment.length > 0 ? `${readinessPct}%` : "N/A"}
                </span>
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-emerald-200">Readiness</span>
              </div>
            </div>
            {isOwner ? (
              <AddEquipmentModal stationId={stationId} />
            ) : isAdmin ? (
              <div className="px-3.5 py-2.5 sm:py-3 rounded-xl bg-white/10 border border-white/20 text-center flex items-center justify-center gap-1.5 text-white/80">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Provincial Oversight (Read-Only)</span>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Interactive Equipment & PPE Roster with full CRUD for owners */}
      <EquipmentRosterView stationId={stationId} isOwner={isOwner} equipment={dbEquipment} />
    </div>
  );
}
