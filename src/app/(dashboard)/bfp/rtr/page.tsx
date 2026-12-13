import { getStations, getUserStation } from "@/services/stations";
import { getCurrentProfile } from "@/services/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { LifeBuoy, ArrowRight, ArrowLeft, Building2, MapPin, Phone, Shield, CheckCircle2 } from "lucide-react";
import { RotatingSeal } from "@/components/layout/rotating-seal";

export default async function BFPRTRStationsPage() {
  const profile = await getCurrentProfile();
  if (profile && profile.role !== "admin") {
    const userStation = await getUserStation(profile.id);
    if (userStation) {
      redirect(`/bfp/rtr/${userStation.id}`);
    }
    redirect("/stations");
  }

  let stations: any[] = [];
  try {
    stations = await getStations();
  } catch (e) {
    console.error("Error fetching stations for RTR:", e);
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

        {/* Section Header */}
        <div className="p-5 sm:p-6 rounded-lg bg-red-700 border border-red-800 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-red-200 text-[11px] font-semibold uppercase tracking-wider">
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                <span>BFP Operational Module • Special Operations</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight break-words">
                Special Operations — Select a Fire Station
              </h1>
              <p className="text-xs sm:text-sm text-red-100/90 max-w-3xl leading-relaxed">
                Select any station below to inspect their Special Operations rescue capabilities, flood teams, and tactical deployment records.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto shrink-0">
              <RotatingSeal />
              <div className="px-4 py-2 rounded-md bg-white/10 border border-white/20 text-center shrink-0 w-full sm:w-auto">
                <span className="block text-lg sm:text-xl font-bold text-white tabular-nums">{stations.length}</span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-red-100">Special Ops Units</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {stations.map((st) => (
          <Link
            key={st.id}
            href={`/bfp/rtr/${st.id}`}
            className="group p-4 sm:p-5 rounded-lg bg-white border border-zinc-200 hover:border-red-600 transition-colors shadow-xs flex flex-col justify-between touch-manipulation min-h-[160px]"
          >
            <div>
              <div className="flex items-start justify-between mb-3">
                <div className="w-9 h-9 rounded-md bg-red-50 border border-red-200/80 flex items-center justify-center text-red-700 group-hover:bg-red-700 group-hover:text-white transition-colors shrink-0">
                  <Building2 className="w-4 h-4" />
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Special Ops Ready
                </span>
              </div>

              <div className="space-y-1 mb-3 sm:mb-4">
                {st.district && (
                  <span className="text-[10px] font-semibold text-red-700 uppercase tracking-wider block">
                    {st.district}
                  </span>
                )}
                <h3 className="text-base font-bold text-zinc-900 group-hover:text-red-700 transition-colors break-words">
                  {st.name}
                </h3>
                {st.address && (
                  <div className="flex items-start gap-1.5 text-xs text-zinc-500 pt-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0 text-zinc-400 mt-0.5" />
                    <span className="break-words line-clamp-2">{st.address}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs">
              <span className="text-zinc-500 font-medium">View Special Operations</span>
              <span className="font-semibold text-red-700 flex items-center gap-1">
                Open Special Ops <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
