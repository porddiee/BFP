import { ShieldCheck } from "lucide-react";
import { Logo } from "@/components/logo";

export default function PublicFooter() {
  return (
    <footer className="bg-white text-zinc-600 border-t border-zinc-200 py-6">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 flex items-center justify-center shrink-0">
              <Logo size="sm" />
            </div>
            <div>
              <span className="font-bold text-xs tracking-tight text-zinc-900 block">
                BFP SDN PHQ
              </span>
              <p className="text-[11px] text-zinc-500">
                Provincial Command Operations Portal • Region XIII
              </p>
            </div>
          </div>

          {/* Copyright & Security */}
          <div className="text-xs text-zinc-500 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-red-700 shrink-0" />
            <span>Bureau of Fire Protection • Official Government Portal</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
