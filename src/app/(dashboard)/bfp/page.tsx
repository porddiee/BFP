import { Logo } from "@/components/logo";
import { getUserStation } from "@/services/stations";
import { getCurrentProfile } from "@/services/auth";
import BfpInteractiveView from "@/components/bfp/bfp-interactive-view";
import { RotatingSeal } from "@/components/layout/rotating-seal";

export default async function BFPCommandPage() {
  const profile = await getCurrentProfile();
  const isAdmin = profile?.role === "admin";

  let userStation = null;
  if (profile && !isAdmin) {
    try {
      userStation = await getUserStation(profile.id);
    } catch (e) {
      console.error("Error loading user station for BFP:", e);
    }
  }

  // Dynamic links: station users go straight to their station modules (or /stations if unregistered), admins go to provincial list
  const rtrHref = isAdmin ? "/bfp/rtr" : userStation ? `/bfp/rtr/${userStation.id}` : "/stations";
  const fireHref = isAdmin ? "/bfp/fire-incidents" : userStation ? `/bfp/fire-incidents/${userStation.id}` : "/stations";
  const emsHref = isAdmin ? "/bfp/ems" : userStation ? `/bfp/ems/${userStation.id}` : "/stations";

  return (
    <div className="space-y-6">
      {/* Page Banner Header */}
      <div className="px-5 py-4 rounded-lg bg-red-700 border border-red-800 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-red-200 text-[10px] font-semibold uppercase tracking-wider">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              <span>
                {isAdmin
                  ? "BFP Provincial Operational Modules • Surigao del Norte"
                  : userStation
                    ? `${userStation.name} • Operations`
                    : "BFP Operational Modules"}
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight break-words">
              {isAdmin
                ? "Bureau of Fire Protection Command"
                : "Station Operational Modules"}
            </h1>
            <p className="text-xs text-red-100/90 max-w-2xl leading-snug">
              {isAdmin
                ? "Select an operational pillar below to review station-by-station readiness, incident reports, and tactical emergency deployments across Surigao del Norte."
                : userStation
                  ? `Manage Special Operations rescue teams, log fire incidents, and track EMS ambulance runs for ${userStation.name}.`
                  : "Access Special Operations rescue, structural fire logs, and emergency medical services."}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto shrink-0">
            <RotatingSeal />
            <div className="px-3.5 py-1.5 rounded-md bg-white/10 border border-white/20 text-center shrink-0 w-full sm:w-auto">
              <span className="block text-base sm:text-lg font-bold text-white tabular-nums">3</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-red-100">Operational Pillars</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Operational Modules: Grid or List */}
      <BfpInteractiveView
        isAdmin={isAdmin}
        userStationName={userStation?.name}
        rtrHref={rtrHref}
        fireHref={fireHref}
        emsHref={emsHref}
      />
    </div>
  );
}
