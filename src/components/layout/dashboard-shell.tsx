"use client";

import { useState } from "react";
import DashboardSidebar from "@/components/layout/dashboard-sidebar";

interface DashboardShellProps {
  profile: {
    id?: string;
    first_name: string;
    last_name: string;
    role: string;
  } | null;
  avatarUrl?: string | null;
  isAdmin: boolean;
  pendingCount?: number;
  userStationId?: string | null;
  userStationName?: string | null;
  children: React.ReactNode;
}

export default function DashboardShell({
  profile,
  avatarUrl = null,
  isAdmin,
  pendingCount = 0,
  userStationId = null,
  userStationName = null,
  children,
}: DashboardShellProps) {
  const [isDesktopExpanded, setIsDesktopExpanded] = useState(false);

  return (
    <div className="min-h-screen bg-zinc-50/70 text-zinc-900 flex flex-col lg:flex-row">
      {/* Automatic Expand Sidebar for Desktop & Mobile Header/Drawer */}
      <DashboardSidebar
        profile={profile}
        avatarUrl={avatarUrl}
        isAdmin={isAdmin}
        pendingCount={pendingCount}
        userStationId={userStationId}
        userStationName={userStationName}
        onDesktopExpandChange={setIsDesktopExpanded}
      />

      {/* Main Content Area (Adjusts smoothly in sync with sidebar width) */}
      <div
        style={{
          transitionDuration: "300ms",
          transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className={`flex-1 min-w-0 flex flex-col transition-[padding-left] will-change-[padding-left] motion-reduce:transition-none print:pl-0 print:m-0 print:w-full print:max-w-none ${
          isDesktopExpanded ? "lg:pl-[260px]" : "lg:pl-[76px]"
        }`}
      >
        <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 print:p-0 print:m-0 print:max-w-none">
          {children}
        </main>
      </div>
    </div>
  );
}
