"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Users,
  Truck,
  Ambulance,
  Search,
  CheckCircle2,
  FileSpreadsheet,
  Printer,
  Info,
  Edit,
  X,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import type { StationAdministrativeRecord } from "@/services/administrative";
import ExportReportModal, { downloadCsvReport } from "./export-report-modal";
import { updateAdministrativeUpdatesAction } from "@/app/actions/station";
import { format } from "date-fns";

interface Props {
  initialRecords: StationAdministrativeRecord[];
  isAdmin?: boolean;
  userStationId?: string | null;
}

export default function AdministrativeUpdatesTable({
  initialRecords,
  isAdmin = true,
  userStationId = null,
}: Props) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [districtFilter, setDistrictFilter] = useState("all");
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<StationAdministrativeRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  // Standard categories: All Stations, Mainland Surigao del Norte, Siargao
  const categories = useMemo(() => {
    const standard = ["all", "Mainland Surigao del Norte", "Siargao"];
    const fromRecords = Array.from(new Set(initialRecords.map((r) => r.district).filter(Boolean)));
    return Array.from(new Set([...standard, ...fromRecords]));
  }, [initialRecords]);

  // Filter records based on search query and category/district
  const filteredRecords = useMemo(() => {
    return initialRecords.filter((rec) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        rec.stationName.toLowerCase().includes(q) ||
        rec.marshalName.toLowerCase().includes(q) ||
        rec.district.toLowerCase().includes(q) ||
        rec.address.toLowerCase().includes(q) ||
        rec.remarks.toLowerCase().includes(q);

      const matchesDistrict =
        districtFilter === "all" ||
        rec.district.toLowerCase() === districtFilter.toLowerCase();

      return matchesSearch && matchesDistrict;
    });
  }, [initialRecords, searchQuery, districtFilter]);

  // Calculate Provincial Totals
  const totals = useMemo(() => {
    return filteredRecords.reduce(
      (acc, r) => {
        acc.personnelMale += r.personnelMale;
        acc.personnelFemale += r.personnelFemale;
        acc.personnelTotal += r.personnelTotal;
        acc.firetruckBfp += r.firetruckBfp;
        acc.firetruckLgu += r.firetruckLgu;
        acc.firetruckTotal += r.firetruckTotal;
        acc.ambulanceBfp += r.ambulanceBfp;
        acc.ambulanceLgu += r.ambulanceLgu;
        acc.ambulanceTotal += r.ambulanceTotal;
        return acc;
      },
      {
        personnelMale: 0,
        personnelFemale: 0,
        personnelTotal: 0,
        firetruckBfp: 0,
        firetruckLgu: 0,
        firetruckTotal: 0,
        ambulanceBfp: 0,
        ambulanceLgu: 0,
        ambulanceTotal: 0,
      }
    );
  }, [filteredRecords]);

  return (
    <div className="space-y-6">
      {/* 4 Summary Metric Cards (Hidden on print) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
        {/* Card 1: Stations Reported */}
        <div className="p-4 sm:p-5 rounded-lg bg-white border border-zinc-200 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Stations Reported
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-zinc-900 tabular-nums">
                {filteredRecords.length}
              </span>
              <span className="text-xs font-medium text-emerald-700">
                100% Active
              </span>
            </div>
            <span className="text-[11px] text-zinc-500 block">
              Surigao del Norte Commands
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-red-50 border border-red-200/80 flex items-center justify-center text-red-700 shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
        </div>

        {/* Card 2: Personnel Force */}
        <div className="p-4 sm:p-5 rounded-lg bg-white border border-zinc-200 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Total Personnel
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-zinc-900 tabular-nums">
                {totals.personnelTotal}
              </span>
              <span className="text-xs font-medium text-zinc-500">
                Staff Force
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-medium tabular-nums">
              <span className="text-blue-700 font-semibold">{totals.personnelMale} Male</span>
              <span className="text-zinc-300">•</span>
              <span className="text-rose-700 font-semibold">{totals.personnelFemale} Female</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-200/80 flex items-center justify-center text-blue-700 shrink-0">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* Card 3: Firetruck Fleet */}
        <div className="p-4 sm:p-5 rounded-lg bg-white border border-zinc-200 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Fire Engines &amp; Tankers
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-zinc-900 tabular-nums">
                {totals.firetruckTotal}
              </span>
              <span className="text-xs font-medium text-zinc-500">
                Units Total
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-medium tabular-nums">
              <span className="text-red-700 font-semibold">{totals.firetruckBfp} BFP</span>
              <span className="text-zinc-300">•</span>
              <span className="text-amber-700 font-semibold">{totals.firetruckLgu} LGU</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-red-50 border border-red-200/80 flex items-center justify-center text-red-700 shrink-0">
            <Truck className="w-5 h-5" />
          </div>
        </div>

        {/* Card 4: Ambulance Fleet */}
        <div className="p-4 sm:p-5 rounded-lg bg-white border border-zinc-200 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              EMS Ambulances
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-zinc-900 tabular-nums">
                {totals.ambulanceTotal}
              </span>
              <span className="text-xs font-medium text-zinc-500">
                Units Total
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-medium tabular-nums">
              <span className="text-red-700 font-semibold">{totals.ambulanceBfp} BFP</span>
              <span className="text-zinc-300">•</span>
              <span className="text-emerald-700 font-semibold">{totals.ambulanceLgu} LGU</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-700 shrink-0">
            <Ambulance className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Official BFP Government Letterhead (Only visible during print / save as PDF) */}
      <div className="hidden print:block mb-6 text-center space-y-1">
        <div className="text-[11px] font-serif uppercase tracking-widest text-zinc-700">
          Republic of the Philippines
        </div>
        <div className="text-[12px] font-serif font-bold uppercase tracking-wider text-black">
          Department of the Interior and Local Government
        </div>
        <div className="text-base font-serif font-black uppercase tracking-wider text-red-700">
          Bureau of Fire Protection
        </div>
        <div className="text-xs font-serif font-bold uppercase tracking-wide text-black">
          Provincial Headquarters - Surigao del Norte
        </div>
        <div className="text-[10px] text-zinc-600">
          Km. 2, National Highway, Surigao City, Surigao del Norte 8400 • Email: bfp.surigaodelnorte@bfp.gov.ph • Tel: (086) 826-2111
        </div>
        <div className="w-full border-b-2 border-black pt-2 pb-1" />
        <div className="pt-2">
          <h2 className="text-sm font-black uppercase tracking-wider text-black">
            Consolidated Administrative Status &amp; Operational Fleet Matrix
          </h2>
          <div className="text-[10px] text-zinc-700 flex items-center justify-center gap-4 mt-1 font-semibold">
            <span>Date Generated: {format(new Date(), "MMMM dd, yyyy")}</span>
            <span>•</span>
            <span>Station Scope: {districtFilter === "all" ? "All Stations" : districtFilter}</span>
            <span>•</span>
            <span>Total Units: {filteredRecords.length} Fire Stations</span>
          </div>
        </div>

        {/* Print Summary Metrics Strip */}
        <div className="grid grid-cols-4 gap-2 pt-2 text-center text-[10px]">
          <div className="p-1.5 border border-black bg-zinc-50">
            <span className="font-bold block uppercase text-zinc-600">Stations</span>
            <span className="font-black text-xs text-black">{filteredRecords.length} Active</span>
          </div>
          <div className="p-1.5 border border-black bg-zinc-50">
            <span className="font-bold block uppercase text-zinc-600">Total Personnel</span>
            <span className="font-black text-xs text-black">{totals.personnelTotal} ({totals.personnelMale}M / {totals.personnelFemale}F)</span>
          </div>
          <div className="p-1.5 border border-black bg-zinc-50">
            <span className="font-bold block uppercase text-zinc-600">Fire Engines</span>
            <span className="font-black text-xs text-black">{totals.firetruckTotal} ({totals.firetruckBfp} BFP / {totals.firetruckLgu} LGU)</span>
          </div>
          <div className="p-1.5 border border-black bg-zinc-50">
            <span className="font-bold block uppercase text-zinc-600">Ambulances</span>
            <span className="font-black text-xs text-black">{totals.ambulanceTotal} ({totals.ambulanceBfp} BFP / {totals.ambulanceLgu} LGU)</span>
          </div>
        </div>
      </div>

      {/* Filter, Search, and Action Controls (Hidden on print) */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-lg bg-white border border-zinc-200 shadow-xs print:hidden">
        {isAdmin ? (
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search station, marshal, district or remarks..."
              className="w-full pl-9 pr-4 py-2 rounded-md bg-zinc-50 border border-zinc-200 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors font-medium"
            />
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-zinc-600">
            <Building2 className="w-4 h-4 text-red-700 shrink-0" />
            <span className="font-semibold text-zinc-900">
              {filteredRecords[0]?.stationName || "My Station"}
            </span>
            <span className="text-zinc-400 hidden sm:inline">• Station Administrative Record</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {isAdmin &&
            categories.map((c) => (
              <button
                key={c}
                onClick={() => setDistrictFilter(c)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors shrink-0 ${
                  districtFilter === c
                    ? "bg-red-700 text-white shadow-xs"
                    : "bg-zinc-100 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/70"
                }`}
              >
                {c === "all" ? "All Stations" : c}
              </button>
            ))}

          {!isAdmin && filteredRecords[0] && filteredRecords[0].id === userStationId && (
            <button
              onClick={() => {
                setSaveError("");
                setEditingRecord(filteredRecords[0]);
              }}
              className="px-3.5 py-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors shrink-0 flex items-center gap-1.5 shadow-xs"
            >
              <Edit className="w-3.5 h-3.5" />
              <span>Edit Station Updates</span>
            </button>
          )}

          {/* Export to Excel (.CSV) Button */}
          <button
            onClick={() => downloadCsvReport(filteredRecords, totals, districtFilter)}
            title="Download formatted Excel (.CSV) spreadsheet"
            className="px-3.5 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors shrink-0 flex items-center gap-1.5 shadow-xs"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span className="hidden sm:inline">Export Excel (.CSV)</span>
            <span className="sm:hidden">Excel</span>
          </button>

          {/* Print / Save as PDF Button */}
          <button
            onClick={() => setIsExportModalOpen(true)}
            title="Open Print &amp; PDF Export Center"
            className="px-3.5 py-1.5 rounded-md bg-red-700 hover:bg-red-800 text-white text-xs font-semibold transition-colors shrink-0 flex items-center gap-1.5 shadow-xs"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">Print / PDF Report</span>
            <span className="sm:hidden">Print / PDF</span>
          </button>
        </div>
      </div>

      {/* Formal Administrative Table */}
      <div className="rounded-lg bg-white border border-zinc-200 shadow-xs overflow-hidden print:border print:border-black print:shadow-none print:rounded-none">
        <div className="overflow-x-auto print:overflow-visible">
          <table className="w-full text-left border-collapse min-w-[900px] print:min-w-full print:border-collapse">
            {/* Multi-Row Hierarchical Table Header */}
            <thead>
              {/* Header Tier 1 */}
              <tr className="bg-zinc-900 text-white text-[11px] font-bold uppercase tracking-wider border-b border-zinc-800 print:bg-zinc-200 print:text-black print:border-b-2 print:border-black">
                <th
                  rowSpan={2}
                  className="px-4 sm:px-5 py-3.5 text-left border-r border-zinc-800 w-[240px] print:border-r print:border-black print:py-2 print:px-2.5 print:text-[10px]"
                >
                  Stations
                </th>
                <th
                  rowSpan={2}
                  className="px-4 sm:px-5 py-3.5 text-left border-r border-zinc-800 w-[230px] print:border-r print:border-black print:py-2 print:px-2.5 print:text-[10px]"
                >
                  Name of Marshals / Commanders
                </th>
                <th
                  colSpan={2}
                  className="px-3 py-2 text-center border-r border-zinc-800 bg-zinc-800/90 print:border-r print:border-black print:bg-zinc-100 print:text-black print:py-1.5 print:text-[10px]"
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-blue-400 print:hidden" />
                    <span>Number of Personnel</span>
                  </div>
                </th>
                <th
                  colSpan={2}
                  className="px-3 py-2 text-center border-r border-zinc-800 bg-zinc-800/90 print:border-r print:border-black print:bg-zinc-100 print:text-black print:py-1.5 print:text-[10px]"
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-red-400 print:hidden" />
                    <span>No. of Firetruck</span>
                  </div>
                </th>
                <th
                  colSpan={2}
                  className="px-3 py-2 text-center border-r border-zinc-800 bg-zinc-800/90 print:border-r print:border-black print:bg-zinc-100 print:text-black print:py-1.5 print:text-[10px]"
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <Ambulance className="w-3.5 h-3.5 text-emerald-400 print:hidden" />
                    <span>No. of Ambulance</span>
                  </div>
                </th>
                <th
                  rowSpan={2}
                  className="px-4 sm:px-5 py-3.5 text-left min-w-[220px] print:py-2 print:px-2.5 print:text-[10px]"
                >
                  Remarks
                </th>
              </tr>

              {/* Header Tier 2 (Sub-columns) */}
              <tr className="bg-zinc-800/70 text-zinc-200 text-[10px] font-black uppercase tracking-wider border-b border-zinc-200 print:bg-zinc-100 print:text-black print:border-b print:border-black">
                {/* Personnel Sub-Columns */}
                <th className="px-3 py-2 text-center border-r border-zinc-700 w-[85px] bg-blue-950/30 text-blue-300 print:border-r print:border-black print:bg-white print:text-black print:py-1">
                  Male
                </th>
                <th className="px-3 py-2 text-center border-r border-zinc-700 w-[85px] bg-rose-950/30 text-rose-300 print:border-r print:border-black print:bg-white print:text-black print:py-1">
                  Female
                </th>

                {/* Firetruck Sub-Columns */}
                <th className="px-3 py-2 text-center border-r border-zinc-700 w-[95px] bg-red-950/30 text-red-300 print:border-r print:border-black print:bg-white print:text-black print:py-1">
                  BFP Owned
                </th>
                <th className="px-3 py-2 text-center border-r border-zinc-700 w-[95px] bg-amber-950/30 text-amber-300 print:border-r print:border-black print:bg-white print:text-black print:py-1">
                  LGU Owned
                </th>

                {/* Ambulance Sub-Columns */}
                <th className="px-3 py-2 text-center border-r border-zinc-700 w-[95px] bg-red-950/30 text-red-300 print:border-r print:border-black print:bg-white print:text-black print:py-1">
                  BFP Owned
                </th>
                <th className="px-3 py-2 text-center border-r border-zinc-700 w-[95px] bg-emerald-950/30 text-emerald-300 print:border-r print:border-black print:bg-white print:text-black print:py-1">
                  LGU Owned
                </th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-zinc-200/80 text-xs print:divide-zinc-400">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-zinc-500">
                    <Info className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                    <p className="font-bold text-sm text-black">No stations found matching &quot;{searchQuery}&quot;</p>
                    <p className="text-xs text-zinc-400 mt-1">Try clearing your search query or switching district filters.</p>
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec, idx) => (
                  <tr
                    key={rec.id}
                    className={`hover:bg-red-50/40 transition-colors print:bg-white ${
                      idx % 2 === 0 ? "bg-white" : "bg-zinc-50/50"
                    }`}
                  >
                    {/* Column 1: Stations */}
                    <td className="px-4 sm:px-5 py-4 border-r border-zinc-200 print:border-r print:border-black print:py-2 print:px-2.5">
                      <div className="flex flex-col space-y-1">
                        <span className="font-black text-xs text-black leading-tight">
                          {rec.stationName}
                        </span>
                        <span className="text-[10px] font-semibold text-zinc-500 print:text-zinc-700">
                          {rec.district}
                        </span>
                        <div className="flex items-center gap-1.5 pt-0.5 print:hidden">
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Active Unit
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Column 2: Name of Marshals/Commanders */}
                    <td className="px-4 sm:px-5 py-4 border-r border-zinc-200 print:border-r print:border-black print:py-2 print:px-2.5">
                      <div className="space-y-1">
                        <span className="font-bold text-xs text-black block leading-tight">
                          {rec.marshalName}
                        </span>
                        <span className="inline-block px-2 py-0.5 rounded-md text-[9px] font-bold bg-zinc-100 text-zinc-700 border border-zinc-200 print:border-black print:bg-transparent">
                          {rec.marshalRank}
                        </span>
                        <span className="text-[10px] text-zinc-500 print:text-zinc-700 block leading-tight">
                          {rec.marshalPosition}
                        </span>
                      </div>
                    </td>

                    {/* Column 3: Personnel - Male */}
                    <td className="px-3 py-4 text-center border-r border-zinc-200 bg-blue-50/20 print:border-r print:border-black print:bg-transparent print:py-2">
                      <span className="inline-flex items-center justify-center min-w-[28px] h-7 px-2 rounded-lg font-black text-xs bg-blue-100 text-blue-800 border border-blue-200 shadow-sm print:border-none print:bg-transparent print:text-black">
                        {rec.personnelMale}
                      </span>
                    </td>

                    {/* Column 4: Personnel - Female */}
                    <td className="px-3 py-4 text-center border-r border-zinc-200 bg-rose-50/20 print:border-r print:border-black print:bg-transparent print:py-2">
                      <span className="inline-flex items-center justify-center min-w-[28px] h-7 px-2 rounded-lg font-black text-xs bg-rose-100 text-rose-800 border border-rose-200 shadow-sm print:border-none print:bg-transparent print:text-black">
                        {rec.personnelFemale}
                      </span>
                    </td>

                    {/* Column 5: Firetruck - BFP Owned */}
                    <td className="px-3 py-4 text-center border-r border-zinc-200 bg-red-50/20 print:border-r print:border-black print:bg-transparent print:py-2">
                      <span className="inline-flex items-center justify-center min-w-[28px] h-7 px-2 rounded-lg font-black text-xs bg-red-100 text-red-800 border border-red-200 shadow-sm print:border-none print:bg-transparent print:text-black">
                        {rec.firetruckBfp}
                      </span>
                    </td>

                    {/* Column 6: Firetruck - LGU Owned */}
                    <td className="px-3 py-4 text-center border-r border-zinc-200 bg-amber-50/20 print:border-r print:border-black print:bg-transparent print:py-2">
                      <span className="inline-flex items-center justify-center min-w-[28px] h-7 px-2 rounded-lg font-black text-xs bg-amber-100 text-amber-900 border border-amber-200 shadow-sm print:border-none print:bg-transparent print:text-black">
                        {rec.firetruckLgu}
                      </span>
                    </td>

                    {/* Column 7: Ambulance - BFP Owned */}
                    <td className="px-3 py-4 text-center border-r border-zinc-200 bg-red-50/20 print:border-r print:border-black print:bg-transparent print:py-2">
                      <span className="inline-flex items-center justify-center min-w-[28px] h-7 px-2 rounded-lg font-black text-xs bg-red-100 text-red-800 border border-red-200 shadow-sm print:border-none print:bg-transparent print:text-black">
                        {rec.ambulanceBfp}
                      </span>
                    </td>

                    {/* Column 8: Ambulance - LGU Owned */}
                    <td className="px-3 py-4 text-center border-r border-zinc-200 bg-emerald-50/20 print:border-r print:border-black print:bg-transparent print:py-2">
                      <span className="inline-flex items-center justify-center min-w-[28px] h-7 px-2 rounded-lg font-black text-xs bg-emerald-100 text-emerald-800 border border-emerald-200 shadow-sm print:border-none print:bg-transparent print:text-black">
                        {rec.ambulanceLgu}
                      </span>
                    </td>

                    {/* Column 9: Remarks */}
                    <td className="px-4 sm:px-5 py-4 print:py-2 print:px-2.5">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 print:hidden">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span className="font-bold text-[11px] text-emerald-800">
                            Operational Readiness
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-600 print:text-black leading-relaxed">
                          {rec.remarks}
                        </p>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>

            {/* Table Footer: Provincial Grand Totals */}
            {filteredRecords.length > 0 && (
              <tfoot>
                <tr className="bg-zinc-900 text-white font-black text-xs border-t-2 border-red-600 print:bg-zinc-200 print:text-black print:border-t-2 print:border-black">
                  <td className="px-4 sm:px-5 py-4 border-r border-zinc-800 print:border-r print:border-black print:py-2 print:px-2.5" colSpan={2}>
                    <div className="flex items-center justify-between">
                      <span className="uppercase tracking-wider text-[11px] text-zinc-300 print:text-black print:font-black">
                        {districtFilter === "all" ? "Provincial Total" : `${districtFilter} Total`} ({filteredRecords.length} Stations)
                      </span>
                      <span className="text-[10px] font-bold text-red-300 px-2 py-0.5 rounded bg-red-950/80 border border-red-800 print:hidden">
                        Surigao del Norte Force
                      </span>
                    </div>
                  </td>

                  {/* Total Personnel - Male */}
                  <td className="px-3 py-4 text-center border-r border-zinc-800 bg-blue-950/50 text-blue-300 font-black text-sm print:border-r print:border-black print:bg-transparent print:text-black print:py-2">
                    {totals.personnelMale}
                  </td>

                  {/* Total Personnel - Female */}
                  <td className="px-3 py-4 text-center border-r border-zinc-800 bg-rose-950/50 text-rose-300 font-black text-sm print:border-r print:border-black print:bg-transparent print:text-black print:py-2">
                    {totals.personnelFemale}
                  </td>

                  {/* Total Firetrucks - BFP Owned */}
                  <td className="px-3 py-4 text-center border-r border-zinc-800 bg-red-950/50 text-red-300 font-black text-sm print:border-r print:border-black print:bg-transparent print:text-black print:py-2">
                    {totals.firetruckBfp}
                  </td>

                  {/* Total Firetrucks - LGU Owned */}
                  <td className="px-3 py-4 text-center border-r border-zinc-800 bg-amber-950/50 text-amber-300 font-black text-sm print:border-r print:border-black print:bg-transparent print:text-black print:py-2">
                    {totals.firetruckLgu}
                  </td>

                  {/* Total Ambulances - BFP Owned */}
                  <td className="px-3 py-4 text-center border-r border-zinc-800 bg-red-950/50 text-red-300 font-black text-sm print:border-r print:border-black print:bg-transparent print:text-black print:py-2">
                    {totals.ambulanceBfp}
                  </td>

                  {/* Total Ambulances - LGU Owned */}
                  <td className="px-3 py-4 text-center border-r border-zinc-800 bg-emerald-950/50 text-emerald-300 font-black text-sm print:border-r print:border-black print:bg-transparent print:text-black print:py-2">
                    {totals.ambulanceLgu}
                  </td>

                  {/* Summary Remarks */}
                  <td className="px-4 sm:px-5 py-4 text-[11px] text-zinc-300">
                    <span className="text-emerald-400 font-bold block">
                      Total Force: {totals.personnelTotal} Firefighters
                    </span>
                    <span className="text-zinc-400 block text-[10px]">
                      {totals.firetruckTotal} Firetrucks • {totals.ambulanceTotal} Ambulances
                    </span>
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* Official Government Certification & Signatures for Print/PDF */}
      <div className="hidden print:block mt-8 pt-6 border-t-2 border-black">
        <div className="grid grid-cols-3 gap-6 text-center">
          {/* Signatory 1 */}
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-wider block mb-8">
              Prepared by:
            </span>
            <div className="border-b border-black w-3/4 mx-auto mb-1" />
            <span className="font-black text-xs uppercase block text-black">
              SFO4 Pedro Penduko, BFP
            </span>
            <span className="text-[10px] text-zinc-600 block">
              Chief, Administrative &amp; Records Section
            </span>
          </div>

          {/* Signatory 2 */}
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-wider block mb-8">
              Verified &amp; Inspected:
            </span>
            <div className="border-b border-black w-3/4 mx-auto mb-1" />
            <span className="font-black text-xs uppercase block text-black">
              CINSP Rodolfo Alvarez, BFP
            </span>
            <span className="text-[10px] text-zinc-600 block">
              Chief, Operations &amp; Plans Section
            </span>
          </div>

          {/* Signatory 3 */}
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-wider block mb-8">
              Approved by:
            </span>
            <div className="border-b border-black w-3/4 mx-auto mb-1" />
            <span className="font-black text-xs uppercase block text-black">
              CSUPT Maria Santos, BFP
            </span>
            <span className="text-[10px] text-zinc-600 block">
              Provincial Fire Marshal / Provincial Director
            </span>
          </div>
        </div>

        <div className="mt-8 pt-3 border-t border-zinc-300 flex items-center justify-between text-[9px] text-zinc-500">
          <span>Bureau of Fire Protection • Official Provincial Administrative Matrix</span>
          <span>Page 1 of 1 • System Generated via BFP PHQ Portal</span>
        </div>
      </div>

      {/* Interactive Export & Print Configuration Modal */}
      <ExportReportModal
        records={filteredRecords}
        totals={totals}
        districtFilter={districtFilter}
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        onPrintNow={() => window.print()}
      />

      {/* Station Owner Edit Administrative Updates Modal */}
      {editingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs overflow-y-auto print:hidden">
          <div className="relative w-full max-w-2xl bg-white rounded-lg shadow-xl border border-zinc-200 overflow-hidden my-6">
            <div className="p-5 bg-red-700 text-white flex items-start justify-between">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-red-200 block">
                  Station Administrative Update
                </span>
                <h3 className="text-lg font-bold text-white tracking-tight">
                  Edit {editingRecord.stationName}
                </h3>
                <p className="text-xs text-red-100/90 mt-0.5">
                  Update your station&apos;s commander, personnel counts, apparatus fleet, and operational remarks.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingRecord(null)}
                className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSaving(true);
                setSaveError("");
                const formData = new FormData(e.currentTarget);
                formData.append("stationId", editingRecord.id);

                const res = await updateAdministrativeUpdatesAction(formData);
                if (res?.error) {
                  setSaveError(res.error);
                  setSaving(false);
                } else {
                  setSaving(false);
                  setEditingRecord(null);
                  router.refresh();
                }
              }}
              className="p-5 space-y-4 text-xs font-semibold text-zinc-700 max-h-[75vh] overflow-y-auto"
            >
              {saveError && (
                <div className="p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{saveError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-zinc-600 mb-1">
                    Station Name
                  </label>
                  <input
                    type="text"
                    name="stationName"
                    defaultValue={editingRecord.stationName}
                    required
                    className="w-full px-3 py-2 rounded-md border border-zinc-300 text-zinc-900 text-xs font-medium focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-zinc-600 mb-1">
                    Area / Category
                  </label>
                  <select
                    name="district"
                    defaultValue={editingRecord.district}
                    className="w-full px-3 py-2 rounded-md border border-zinc-300 text-zinc-900 text-xs font-medium focus:outline-none focus:border-red-600 bg-white"
                  >
                    <option value="Mainland Surigao del Norte">Mainland Surigao del Norte</option>
                    <option value="Siargao">Siargao</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-zinc-600 mb-1">
                    Marshal / Commander
                  </label>
                  <input
                    type="text"
                    name="marshalName"
                    defaultValue={editingRecord.marshalName}
                    required
                    className="w-full px-3 py-2 rounded-md border border-zinc-300 text-zinc-900 text-xs font-medium focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-zinc-600 mb-1">
                    Rank
                  </label>
                  <input
                    type="text"
                    name="marshalRank"
                    defaultValue={editingRecord.marshalRank}
                    required
                    className="w-full px-3 py-2 rounded-md border border-zinc-300 text-zinc-900 text-xs font-medium focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-zinc-600 mb-1">
                    Designation
                  </label>
                  <input
                    type="text"
                    name="marshalPosition"
                    defaultValue={editingRecord.marshalPosition}
                    required
                    className="w-full px-3 py-2 rounded-md border border-zinc-300 text-zinc-900 text-xs font-medium focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-zinc-600 mb-1">
                    Personnel (Male)
                  </label>
                  <input
                    type="number"
                    min={0}
                    name="personnelMale"
                    defaultValue={editingRecord.personnelMale}
                    required
                    className="w-full px-3 py-2 rounded-md border border-zinc-300 text-zinc-900 text-xs font-medium focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-zinc-600 mb-1">
                    Personnel (Female)
                  </label>
                  <input
                    type="number"
                    min={0}
                    name="personnelFemale"
                    defaultValue={editingRecord.personnelFemale}
                    required
                    className="w-full px-3 py-2 rounded-md border border-zinc-300 text-zinc-900 text-xs font-medium focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-zinc-600 mb-1">
                    Firetruck (BFP)
                  </label>
                  <input
                    type="number"
                    min={0}
                    name="firetruckBfp"
                    defaultValue={editingRecord.firetruckBfp}
                    required
                    className="w-full px-3 py-2 rounded-md border border-zinc-300 text-zinc-900 text-xs font-medium focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-zinc-600 mb-1">
                    Firetruck (LGU)
                  </label>
                  <input
                    type="number"
                    min={0}
                    name="firetruckLgu"
                    defaultValue={editingRecord.firetruckLgu}
                    required
                    className="w-full px-3 py-2 rounded-md border border-zinc-300 text-zinc-900 text-xs font-medium focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-zinc-600 mb-1">
                    Ambulance (BFP)
                  </label>
                  <input
                    type="number"
                    min={0}
                    name="ambulanceBfp"
                    defaultValue={editingRecord.ambulanceBfp}
                    required
                    className="w-full px-3 py-2 rounded-md border border-zinc-300 text-zinc-900 text-xs font-medium focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-zinc-600 mb-1">
                    Ambulance (LGU)
                  </label>
                  <input
                    type="number"
                    min={0}
                    name="ambulanceLgu"
                    defaultValue={editingRecord.ambulanceLgu}
                    required
                    className="w-full px-3 py-2 rounded-md border border-zinc-300 text-zinc-900 text-xs font-medium focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-zinc-600 mb-1">
                  Operational Remarks
                </label>
                <textarea
                  name="remarks"
                  rows={3}
                  defaultValue={editingRecord.remarks}
                  required
                  className="w-full px-3 py-2 rounded-md border border-zinc-300 text-zinc-900 text-xs font-medium focus:outline-none focus:border-red-600 resize-none"
                />
              </div>

              <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center sm:justify-end gap-2 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setEditingRecord(null)}
                  className="px-4 py-2 rounded-md border border-zinc-200 text-zinc-700 hover:bg-zinc-50 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-md bg-red-700 hover:bg-red-800 text-white font-semibold text-xs flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>Save Administrative Updates</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

