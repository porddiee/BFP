"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  ShieldAlert,
  LifeBuoy,
  AlertTriangle,
  Ambulance,
  LogOut,
  Pin,
  PinOff,
  Menu,
  X,
  FileSpreadsheet,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { logoutAction } from "@/app/actions/auth";

interface Props {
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
  onDesktopExpandChange?: (expanded: boolean) => void;
}

export default function DashboardSidebar({
  profile,
  avatarUrl = null,
  isAdmin,
  pendingCount = 0,
  userStationId = null,
  userStationName = null,
  onDesktopExpandChange,
}: Props) {
  const pathname = usePathname();
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // When drawer is open on mobile, text and sub-items must be expanded
  const isExpanded = isHovered || isPinned || mobileOpen;
  const isDesktopExpanded = isHovered || isPinned;

  useEffect(() => {
    onDesktopExpandChange?.(isDesktopExpanded);
  }, [isDesktopExpanded, onDesktopExpandChange]);

  // Lock background scroll on mobile when drawer is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Close drawer automatically on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Build navigation items dynamically based on role (Provincial Admin vs Station User)
  const navItems = [];

  if (isAdmin) {
    // PROVINCIAL ADMIN NAVIGATION
    navItems.push(
      {
        name: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        active: pathname === "/dashboard",
        desc: "Provincial overview",
      },
      {
        name: "All Stations",
        href: "/stations",
        icon: Building2,
        active: pathname.startsWith("/stations"),
        desc: "Provincial directory",
      },
      {
        name: "Administrative Updates",
        href: "/administrative-updates",
        icon: FileSpreadsheet,
        active: pathname.startsWith("/administrative-updates"),
        desc: "Stations & fleet matrix",
      },
      {
        name: "BFP Operations",
        href: "/bfp",
        icon: AlertTriangle,
        active: pathname.startsWith("/bfp"),
        desc: "Special Operations, Fire & EMS",
      },
      {
        name: "Station Approval",
        href: "/admin/registrations",
        icon: ShieldAlert,
        active: pathname.startsWith("/admin/registrations"),
        desc: "Verify new personnel",
        badge: pendingCount > 0 ? pendingCount : undefined,
      }
    );
  } else {
    // STATION USER NAVIGATION (only sees their own station and operations)
    navItems.push(
      {
        name: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        active: pathname === "/dashboard",
        desc: "Station Status",
      },
      {
        name: "My Station",
        href: "/stations",
        icon: Building2,
        active: pathname === "/stations" || (!!userStationId && pathname.startsWith(`/stations/${userStationId}`)),
        desc: userStationName ? userStationName : "Register / View Station",
      },
      {
        name: "Administrative Updates",
        href: "/administrative-updates",
        icon: FileSpreadsheet,
        active: pathname.startsWith("/administrative-updates"),
        desc: "Stations & fleet matrix",
      },
      {
        name: "Operation Data",
        href: "/bfp",
        icon: AlertTriangle,
        active: pathname.startsWith("/bfp"),
        desc: "My Operational Logs",
      }
    );
  }

  return (
    <>
      {/* Mobile Menu Top Bar */}
      <div className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-zinc-200 px-3.5 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between shadow-sm print:hidden">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="w-9 h-9 flex items-center justify-center shrink-0">
            <Logo size="sm" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm text-zinc-900 tracking-tight">BFP SDN PHQ</span>
              <span className="bg-red-700 text-[9px] font-semibold px-1.5 py-0.5 rounded text-white tracking-wider uppercase">
                {isAdmin ? "ADMIN" : "STATION"}
              </span>
            </div>
            <span className="text-[11px] text-zinc-500 block leading-tight font-medium">
              {isAdmin ? "Provincial Command" : userStationName || "Station Portal"}
            </span>
          </div>
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2.5 rounded-xl text-zinc-700 hover:text-black hover:bg-zinc-100 active:bg-zinc-200 transition-colors touch-manipulation"
          aria-label="Toggle Navigation Menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-6 h-6 text-red-600" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity print:hidden"
          aria-hidden="true"
        />
      )}

      {/* Sidebar: Expanding on Desktop / Drawer on Mobile */}
      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          transitionDuration: "300ms",
          transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className={`fixed top-0 left-0 bottom-0 z-50 bg-white border-r border-zinc-200 flex flex-col justify-between transition-[width,transform,box-shadow] will-change-[width] motion-reduce:transition-none print:hidden ${isPinned ? "lg:w-[260px]" : isExpanded ? "lg:w-[260px] shadow-lg" : "lg:w-[76px]"
          } ${mobileOpen ? "translate-x-0 w-[280px] shadow-xl" : "-translate-x-full lg:translate-x-0"
          }`}
      >
        {/* Top: Logo & Brand */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className="h-16 px-[18px] flex items-center justify-between border-b border-zinc-200/80 shrink-0">
            <Link
              href="/dashboard"
              onClick={() => setMobileOpen(false)}
              title="BFP SDN PHQ — Dashboard"
              className="flex items-center gap-3 overflow-hidden min-w-0 group"
            >
              <div className="w-10 h-10 flex items-center justify-center shrink-0">
                <Logo size="md" />
              </div>

              <div
                className={`transition-opacity duration-200 motion-reduce:transition-none whitespace-nowrap overflow-hidden ${isExpanded ? "opacity-100" : "opacity-0 w-0 pointer-events-none"
                  }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-sm tracking-tight text-zinc-900">BFP SDN PHQ</span>
                  <span className="bg-red-700 text-[9px] font-semibold px-1.5 py-0.5 rounded text-white tracking-wider uppercase">
                    {isAdmin ? "ADMIN" : "STATION"}
                  </span>
                </div>
                <span className="text-[11px] text-zinc-500 font-medium block">
                  {isAdmin ? "Provincial Command" : userStationName || "Station Command"}
                </span>
              </div>
            </Link>

            {/* Desktop Pin Toggle Button */}
            {isExpanded && (
              <button
                onClick={() => setIsPinned(!isPinned)}
                title={isPinned ? "Unpin sidebar (auto-collapse)" : "Pin sidebar open"}
                className="hidden lg:flex p-1.5 rounded-lg text-zinc-400 hover:text-black hover:bg-zinc-100 transition-colors"
              >
                {isPinned ? <PinOff className="w-4 h-4 text-red-600" /> : <Pin className="w-4 h-4" />}
              </button>
            )}

            {/* Mobile Close Button */}
            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-2 rounded-xl text-zinc-400 hover:text-black hover:bg-zinc-100 transition-colors"
              aria-label="Close Navigation Menu"
            >
              <X className="w-5 h-5 text-zinc-600" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className={`p-3 space-y-1 flex-1 overscroll-contain ${isExpanded ? "overflow-y-auto" : "overflow-visible"}`}>
            {navItems.map((item: any) => {
              const Icon = item.icon;
              return (
                <div key={item.name} className="space-y-0.5">
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    title={!isExpanded ? item.name : undefined}
                    className={`relative flex items-center gap-3.5 px-[15px] py-2.5 rounded-lg text-xs font-medium transition-colors motion-reduce:transition-none group touch-manipulation min-h-[44px] ${item.active
                      ? "bg-red-50/90 text-red-700 font-semibold"
                      : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100/80"
                      }`}
                  >
                    {/* Active Bar Indicator */}
                    {item.active && (
                      <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-red-600 rounded-r" />
                    )}

                    <div
                      className={`w-5 h-5 flex items-center justify-center shrink-0 ${item.active ? "text-red-700" : "text-zinc-500 group-hover:text-zinc-900"
                        }`}
                    >
                      <Icon className="w-[18px] h-[18px]" />
                    </div>

                    {/* Tooltip when collapsed on desktop */}
                    {!isExpanded && (
                      <span
                        role="tooltip"
                        className="hidden lg:block pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 motion-reduce:transition-none absolute left-full ml-3 px-2.5 py-1.5 rounded-md bg-zinc-900 text-white text-xs font-medium whitespace-nowrap shadow-md z-50"
                      >
                        {item.name}
                      </span>
                    )}

                    {/* Text Label & Subtext (Always mounted for smooth opacity + width transition) */}
                    <div
                      className={`flex-1 min-w-0 overflow-hidden transition-opacity duration-200 motion-reduce:transition-none ${isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
                        }`}
                    >
                      <div className="flex items-center justify-between gap-2 whitespace-nowrap">
                        <span className="text-[13px] font-semibold leading-snug">{item.name}</span>
                        {item.badge && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-500 text-white shrink-0">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-zinc-400 block font-normal leading-snug whitespace-nowrap">
                        {item.desc}
                      </span>
                    </div>
                  </Link>

                  {/* Sub-items (RTR, Fire Incident, EMS) */}
                  {item.subItems && isExpanded && (
                    <div className="pl-9 pr-2 space-y-1 py-1">
                      {item.subItems.map((sub: any) => {
                        const SubIcon = sub.icon;
                        return (
                          <Link
                            key={sub.name}
                            href={sub.href}
                            onClick={() => setMobileOpen(false)}
                            className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors touch-manipulation min-h-[38px] ${sub.active
                              ? "bg-red-100/70 text-red-700 font-bold"
                              : "text-zinc-500 hover:text-black hover:bg-zinc-100/70 active:bg-zinc-200"
                              }`}
                          >
                            <SubIcon className="w-4 h-4 shrink-0" />
                            <span>{sub.name}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Bottom: User Profile & Logout */}
        <div className="p-3 border-t border-zinc-200/80 bg-zinc-50/60 shrink-0 space-y-1.5">
          {profile && (
            <Link
              href="/profile"
              onClick={() => setMobileOpen(false)}
              title={!isExpanded ? `${profile.first_name} ${profile.last_name} • Profile Settings` : undefined}
              className={`relative group flex items-center gap-3 px-[7px] py-1.5 rounded-lg border transition-colors cursor-pointer ${pathname === "/profile"
                ? "bg-red-50 border-red-200"
                : "border-transparent hover:bg-red-50/70 hover:border-red-200/70"
                }`}
            >
              <div className="w-9 h-9 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-xs font-bold text-red-700 shrink-0 group-hover:bg-red-700 group-hover:text-white transition-colors overflow-hidden">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={`${profile.first_name} ${profile.last_name}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <>
                    {profile.first_name[0]}
                    {profile.last_name[0]}
                  </>
                )}
              </div>

              {!isExpanded && (
                <span
                  role="tooltip"
                  className="hidden lg:block pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 motion-reduce:transition-none absolute left-full ml-3 px-2.5 py-1.5 rounded-md bg-zinc-900 text-white text-xs font-medium whitespace-nowrap shadow-md z-50"
                >
                  {profile.first_name} {profile.last_name} • Edit Profile
                </span>
              )}

              <div
                className={`flex-1 min-w-0 overflow-hidden transition-opacity duration-200 motion-reduce:transition-none whitespace-nowrap ${isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
                  }`}
              >
                <span className="text-xs font-semibold text-zinc-900 group-hover:text-red-700 block leading-tight truncate transition-colors">
                  {profile.first_name} {profile.last_name}
                </span>
                <span className="text-[10px] font-semibold text-red-700 uppercase tracking-wider block mt-0.5">
                  {isAdmin ? "Provincial Admin" : "Station Officer"} • Edit
                </span>
              </div>
            </Link>
          )}

          {/* Sign Out Button */}
          <form action={logoutAction}>
            <button
              type="submit"
              title={!isExpanded ? "Sign Out" : undefined}
              className="relative w-full flex items-center gap-3.5 px-[15px] py-2 rounded-lg text-xs font-semibold text-zinc-600 hover:text-red-700 hover:bg-red-50 transition-colors motion-reduce:transition-none group touch-manipulation min-h-[40px]"
            >
              <LogOut className="w-[18px] h-[18px] text-zinc-400 group-hover:text-red-700 shrink-0" />
              {!isExpanded && (
                <span
                  role="tooltip"
                  className="hidden lg:block pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 motion-reduce:transition-none absolute left-full ml-3 px-2.5 py-1.5 rounded-md bg-zinc-900 text-white text-xs font-medium whitespace-nowrap shadow-md z-50"
                >
                  Sign Out
                </span>
              )}
              <span
                className={`whitespace-nowrap overflow-hidden transition-opacity duration-200 motion-reduce:transition-none ${isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
                  }`}
              >
                Sign Out
              </span>
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
