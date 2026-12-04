import Link from "next/link";
import {
  Building2,
  Users,
  Truck,
  Flame,
  ShieldAlert,
} from "lucide-react";

export interface SummaryMetricItem {
  label: string;
  value: number | string;
  subtext: string;
  href: string;
  icon: "stations" | "personnel" | "equipment" | "incidents" | "pending";
  highlight?: boolean;
}

interface Props {
  items: SummaryMetricItem[];
}

export default function OperationalSummaryStrip({ items }: Props) {
  const getIcon = (icon: SummaryMetricItem["icon"]) => {
    switch (icon) {
      case "stations":
        return <Building2 className="w-4 h-4 text-red-700" />;
      case "personnel":
        return <Users className="w-4 h-4 text-blue-700" />;
      case "equipment":
        return <Truck className="w-4 h-4 text-amber-700" />;
      case "incidents":
        return <Flame className="w-4 h-4 text-red-700" />;
      case "pending":
        return <ShieldAlert className="w-4 h-4 text-amber-700" />;
    }
  };

  return (
    <section
      aria-label="Operational Summary"
      className="rounded-lg bg-white border border-zinc-200 shadow-xs overflow-hidden"
    >
      <div
        className={`grid grid-cols-2 sm:grid-cols-3 ${
          items.length >= 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"
        } divide-y sm:divide-y-0 sm:divide-x divide-zinc-200/80`}
      >
        {items.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={`px-4 py-3.5 hover:bg-zinc-50/80 transition-colors flex items-start justify-between gap-3 group ${
              item.highlight ? "bg-amber-50/30" : ""
            }`}
          >
            <div className="min-w-0">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 block truncate">
                {item.label}
              </span>
              <span className="text-xl font-bold text-zinc-900 tabular-nums block mt-0.5 group-hover:text-red-700 transition-colors">
                {item.value}
              </span>
              <span className="text-[11px] text-zinc-500 block mt-0.5 truncate">
                {item.subtext}
              </span>
            </div>
            <div className="w-8 h-8 rounded-md bg-zinc-50 border border-zinc-200/80 flex items-center justify-center shrink-0 mt-0.5">
              {getIcon(item.icon)}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
