import Link from "next/link";
import { ShieldAlert, LogIn, ArrowRight, Lock } from "lucide-react";
import { RotatingSeal } from "@/components/layout/rotating-seal";

export default function PublicHome() {
  return (
    <main className="flex-1 flex flex-col justify-center py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto w-full space-y-6">
        {/* Command Hero Banner — mirrors logged-in dashboard header */}
        <header className="px-5 py-5 sm:px-7 sm:py-6 rounded-lg bg-red-700 border border-red-800 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
            <RotatingSeal />

            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 text-red-100 text-[11px] font-semibold uppercase tracking-wider">
                <span className="h-1.5 w-1.5 rounded-full bg-white shrink-0" />
                <span>BFP SDN PHQ • Provincial Command Operations Portal</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Authorized Personnel Command Portal
              </h1>
              <p className="text-xs sm:text-[13px] text-red-100/90 max-w-2xl leading-relaxed">
                Restricted access system for Provincial Administrators and stationed Fire Officers across Surigao del Norte. Sign in or register to access the operational dashboard.
              </p>
            </div>
          </div>
        </header>

        {/* Primary Access Section */}
        <section className="space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-200/80">
            <div>
              <h2 className="text-sm font-bold text-zinc-900 tracking-tight">
                Portal Access
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Select an option below to sign in or request station access.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider hidden sm:inline">
              Surigao del Norte
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Card 1: Sign In */}
            <Link
              href="/login"
              className="group p-5 rounded-lg bg-white border border-zinc-200 hover:border-red-600 transition-colors shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-md bg-red-50 border border-red-200/80 flex items-center justify-center text-red-700 group-hover:bg-red-700 group-hover:text-white transition-colors shrink-0">
                      <LogIn className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-zinc-900 group-hover:text-red-700 transition-colors">
                      Sign In to Portal
                    </h3>
                  </div>
                  <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-red-600 transition-colors shrink-0" />
                </div>

                <p className="text-xs text-zinc-600 leading-relaxed">
                  Already registered and cleared? Sign in with your official BFP email to view stations, personnel rosters, and operational modules.
                </p>
              </div>

              <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs">
                <span className="font-semibold text-red-700 group-hover:underline">
                  Access Account &rarr;
                </span>
                <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
                  Authorized Login
                </span>
              </div>
            </Link>

            {/* Card 2: Register */}
            <Link
              href="/register-station"
              className="group p-5 rounded-lg bg-white border border-zinc-200 hover:border-red-600 transition-colors shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-md bg-red-50 border border-red-200/80 flex items-center justify-center text-red-700 group-hover:bg-red-700 group-hover:text-white transition-colors shrink-0">
                      <ShieldAlert className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-zinc-900 group-hover:text-red-700 transition-colors">
                      Register Station / Member
                    </h3>
                  </div>
                  <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-red-600 transition-colors shrink-0" />
                </div>

                <p className="text-xs text-zinc-600 leading-relaxed">
                  New station or officer? Submit your registration credentials for verification and approval by the Provincial Administrator.
                </p>
              </div>

              <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs">
                <span className="font-semibold text-red-700 group-hover:underline">
                  Enroll Credentials &rarr;
                </span>
                <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
                  Request Access
                </span>
              </div>
            </Link>
          </div>
        </section>

        {/* Security Notice */}
        <div className="rounded-lg bg-white border border-zinc-200 px-4 py-3 flex items-center justify-center gap-2 text-xs text-zinc-500">
          <Lock className="w-3.5 h-3.5 text-red-700 shrink-0" />
          <span>Encrypted Official Access • Provincial Administrator Clearance Required</span>
        </div>
      </div>
    </main>
  );
}
