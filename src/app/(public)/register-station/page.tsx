import RegisterForm from "@/components/auth/register-form";
import Link from "next/link";
import Image from "next/image";
import { PhoneCall } from "lucide-react";
import { RotatingSeal } from "@/components/layout/rotating-seal";

export default function RegisterStationPage() {
  return (
    <main className="flex-1 flex items-center justify-center py-8 sm:py-12 px-4 sm:px-6 lg:px-8 relative">
      {/* Background Image with Subtle Dark Scrim */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/Surigao City Fire Station Frontage.png"
          alt="Surigao City Fire Station"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-zinc-950/60 backdrop-blur-[2px]" />
      </div>

      <div className="relative z-10 w-full max-w-xl mx-auto space-y-4">
        {/* Registration Card */}
        <div className="rounded-lg bg-white border border-zinc-200 shadow-xl overflow-hidden">
          {/* Command Card Header */}
          <div className="px-5 py-4 sm:px-6 bg-red-700 border-b border-red-800 flex items-center gap-3.5">
            <RotatingSeal />
            <div className="min-w-0">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-red-100 block">
                BFP SDN PHQ • Account Enrollment
              </span>
              <h1 className="text-lg font-bold text-white tracking-tight">
                Create Station Member Account
              </h1>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <RegisterForm />

            <div className="mt-5 pt-4 border-t border-zinc-200/80 space-y-3">
              <p className="text-xs text-center text-zinc-600">
                Already have an approved account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-red-700 hover:underline"
                >
                  Sign In to Portal
                </Link>
              </p>

              <div className="px-3 py-2 rounded-md bg-zinc-50 border border-zinc-200 text-[11px] text-zinc-600 flex items-center justify-center gap-2">
                <PhoneCall className="w-3.5 h-3.5 text-red-700 shrink-0" />
                <span>Administrative Clearance Desk: (086) 826-2111</span>
              </div>
            </div>
          </div>
        </div>

        {/* Official notice */}
        <p className="text-center text-[11px] text-white/85 leading-relaxed font-medium px-2">
          Bureau of Fire Protection • Department of the Interior and Local Government
          <br />
          All account requests are vetted against active BFP personnel rosters.
        </p>
      </div>
    </main>
  );
}
