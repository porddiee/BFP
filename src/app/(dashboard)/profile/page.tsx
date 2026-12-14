import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/services/auth";
import { getUserStation } from "@/services/stations";
import {
  getCustomSealUrl,
  getCurrentUserAvatarUrl,
  DEFAULT_SEAL_URL,
} from "@/services/branding";
import { RotatingSeal } from "@/components/layout/rotating-seal";
import { BackButton } from "@/components/ui/back-button";
import ProfileSettingsForm from "@/components/profile/profile-settings-form";

export default async function ProfilePage() {
  const profile = await getCurrentProfile();
  if (!profile) {
    redirect("/login");
  }

  const isAdmin = profile.role === "admin";
  const [userStation, sealUrl, avatarUrl] = await Promise.all([
    !isAdmin ? getUserStation(profile.id) : Promise.resolve(null),
    getCustomSealUrl(),
    getCurrentUserAvatarUrl(),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <BackButton href="/dashboard" className="mb-2.5" />

        {/* Page Header Banner */}
        <div className="px-5 py-4 rounded-lg bg-red-700 border border-red-800 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-red-200 text-[10px] font-semibold uppercase tracking-wider">
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                <span>
                  {isAdmin ? "Provincial Admin • Account Settings" : "Station Officer • Account Settings"}
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight break-words">
                Profile &amp; Command Branding
              </h1>
              <p className="text-xs text-red-100/90 max-w-2xl leading-snug">
                Manage your {isAdmin ? "Provincial Admin display name" : "account and station details"} and customize the rotating official seal displayed across all page headers.
              </p>
            </div>

            <RotatingSeal />
          </div>
        </div>
      </div>

      <ProfileSettingsForm
        profile={profile}
        userStation={userStation}
        initialSealUrl={sealUrl}
        defaultSealUrl={DEFAULT_SEAL_URL}
        initialAvatarUrl={avatarUrl}
      />
    </div>
  );
}
