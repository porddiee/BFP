import { getCurrentProfile, getPendingProfiles } from "@/services/auth";
import { getUserStation } from "@/services/stations";
import { getCurrentUserAvatarUrl } from "@/services/branding";
import DashboardShell from "@/components/layout/dashboard-shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [profile, avatarUrl] = await Promise.all([
    getCurrentProfile(),
    getCurrentUserAvatarUrl(),
  ]);
  const isAdmin = profile?.role === "admin";

  let pendingCount = 0;
  let userStation = null;

  if (profile) {
    if (isAdmin) {
      try {
        const pending = await getPendingProfiles();
        pendingCount = pending.length;
      } catch (e) {
        console.error("Error fetching pending count for sidebar:", e);
      }
    } else {
      try {
        userStation = await getUserStation(profile.id);
      } catch (e) {
        console.error("Error fetching user station:", e);
      }
    }
  }

  return (
    <DashboardShell
      profile={profile}
      avatarUrl={avatarUrl}
      isAdmin={isAdmin}
      pendingCount={pendingCount}
      userStationId={userStation?.id || null}
      userStationName={userStation?.name || null}
    >
      {children}
    </DashboardShell>
  );
}
