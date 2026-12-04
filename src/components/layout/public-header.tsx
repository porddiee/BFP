"use client";

import Link from "next/link";
import { ShieldAlert, LogIn } from "lucide-react";
import { Logo } from "@/components/logo";

export default function PublicHeader() {
  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-zinc-200 text-zinc-900">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 flex items-center justify-center shrink-0">
              <Logo size="sm" />
            </div>
            <div className="hidden sm:flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm tracking-tight text-zinc-900">
                  BFP SDN PHQ
                </span>
                <span className="bg-red-700 text-[9px] font-semibold px-1.5 py-0.5 rounded text-white tracking-wider uppercase">
                  PORTAL
                </span>
              </div>
              <span className="text-[11px] text-zinc-500 font-medium leading-tight">
                Provincial Command Operations System
              </span>
            </div>
          </Link>

          {/* Navigation Actions */}
          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="px-3.5 py-2 rounded-md text-xs font-semibold text-zinc-700 hover:text-zinc-900 border border-zinc-200 hover:border-zinc-300 bg-white hover:bg-zinc-50 transition-colors flex items-center gap-1.5 min-h-[38px]"
            >
              <LogIn className="w-3.5 h-3.5 text-red-700" />
              <span>Sign In</span>
            </Link>
            <Link
              href="/register-station"
              className="px-3.5 py-2 rounded-md text-xs font-semibold bg-red-700 hover:bg-red-800 text-white transition-colors shadow-xs flex items-center gap-1.5 min-h-[38px]"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Register</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
