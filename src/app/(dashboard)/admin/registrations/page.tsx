import { getPendingProfiles, getCurrentProfile } from "@/services/auth";
import RegistrationApprovalList from "@/components/admin/registration-approval-list";
import { ShieldAlert } from "lucide-react";
import { redirect } from "next/navigation";
import { RotatingSeal } from "@/components/layout/rotating-seal";

export default async function RegistrationsPage() {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin") {
    redirect("/dashboard");
  }

  let pendingProfiles: any[] = [];
  try {
    pendingProfiles = await getPendingProfiles();
  } catch (e) {
    console.error("Error fetching pending profiles:", e);
  }

  const displayProfiles = pendingProfiles;

  return (
    <div className="space-y-6">
      {/* Page Header Banner */}
      <div className="p-5 sm:p-6 rounded-lg bg-red-700 border border-red-800 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-red-200 text-[11px] font-semibold uppercase tracking-wider">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              <span>Provincial Command Authority • Surigao del Norte</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight break-words">
              Station Member Registrations
            </h1>
            <p className="text-xs sm:text-sm text-red-100/90 max-w-3xl leading-relaxed">
              Every station officer registering on the portal requires Provincial Admin verification before accessing emergency rosters.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto shrink-0">
            <RotatingSeal />
            <div className="px-4 py-2 rounded-md bg-white/10 border border-white/20 text-center shrink-0 w-full sm:w-auto">
              <span className="block text-lg sm:text-xl font-bold text-white tabular-nums">{displayProfiles.length}</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-red-100">Awaiting Review</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Registration List */}
      <RegistrationApprovalList initialProfiles={displayProfiles} />
    </div>
  );
}
