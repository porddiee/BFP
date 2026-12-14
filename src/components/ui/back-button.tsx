import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface BackButtonProps {
  href: string;
  label?: string;
  className?: string;
}

export function BackButton({ href, label = "Back", className = "" }: BackButtonProps) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2.5 pl-2 pr-3.5 py-1.5 rounded-lg bg-white border border-zinc-200/90 hover:border-red-600 hover:bg-red-50/40 text-zinc-700 hover:text-red-700 text-xs font-semibold shadow-xs transition-all duration-150 touch-manipulation min-h-[36px] ${className}`}
    >
      <span className="w-6 h-6 rounded-md bg-zinc-100 group-hover:bg-red-700 text-zinc-600 group-hover:text-white flex items-center justify-center transition-colors">
        <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
      </span>
      <span>{label}</span>
    </Link>
  );
}
