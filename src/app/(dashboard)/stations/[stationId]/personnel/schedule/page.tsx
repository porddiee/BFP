import { getStationById, getUserStation } from "@/services/stations";
import { getStationMembers } from "@/services/personnel";
import { getCurrentProfile } from "@/services/auth";
import Link from "next/link";
import { ArrowLeft, Users, Shield, Phone, Mail, Clock, CheckCircle2, UserX, Search, Filter, Lock } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import WeeklyDutyDetail from "@/components/stations/weekly-duty-detail";
import { RotatingSeal } from "@/components/layout/rotating-seal";

const FEMALE_NAMES = new Set([
  "maria", "cristina", "arlene", "leizel", "maricar", "mary", "jane", "sarah", "grace", "ana",
  "joy", "rose", "michelle", "patricia", "jennifer", "elena", "karen", "bea", "catherine",
  "christine", "princess", "mae", "fe", "lourdes", "angel", "angela", "carla", "diana", "joan",
  "rachel", "stephanie", "rowena", "gemma", "cheryl", "luz", "gloria", "fatima", "aileen",
  "hazel", "ivy", "jasmine", "kim", "kristine", "liezel", "liezl", "lorena", "lorraine", "ma.",
  "maricel", "marilou", "rhea", "ruby", "sheila", "sheryl", "vanessa", "victoria", "wilma",
  "zenaida", "teresa", "theresa", "clarisse", "cynthia", "danica", "ella", "emily", "evelyn",
  "florence", "ginah", "gina", "judy", "julie", "lea", "leah", "liza", "lucille", "marissa"
]);

function detectGender(firstName: string = ""): "male" | "female" {
  const parts = firstName.toLowerCase().split(/[\s.-]+/);
  for (const part of parts) {
    if (FEMALE_NAMES.has(part)) return "female";
  }
  return "male";
}

export default async function StationPersonnelSchedulePage({
  params,
}: {
  params: { stationId: string };
}) {
  const { stationId } = params;

  let station;
  try {
    station = await getStationById(stationId);
  } catch {
    notFound();
  }

  if (!station) notFound();

  // Ownership & Role Verification
  const profile = await getCurrentProfile();
  const isAdmin = profile?.role === "admin";
  let isOwner = false;
  if (profile && !isAdmin) {
    try {
      const userStation = await getUserStation(profile.id);
      if (userStation && userStation.id === stationId) {
        isOwner = true;
      }
    } catch (e) {
      console.error("Error verifying station ownership:", e);
    }
  }

  if (!isAdmin && !isOwner) {
    redirect("/stations");
  }

  let members: any[] = [];
  try {
    members = await getStationMembers(stationId);
  } catch (e) {
    console.error("Error fetching station members:", e);
  }

  // Pure database personnel records for this station
  const finalRoster = members.map((m: any, idx: number) => {
    const firstName = m.profiles?.first_name || "";
    const lastName = m.profiles?.last_name || "";
    const gender = detectGender(firstName);

    let position = m.position || "Firefighter / EMS";
    let shift = idx % 2 === 0 ? "Shift Alpha (08:00 - 20:00)" : "Shift Bravo (20:00 - 08:00)";
    let status: "on_duty" | "off_duty" = idx % 2 === 0 ? "on_duty" : "off_duty";

    if (m.position && m.position.includes(" • Shift ")) {
      const parts = m.position.split(" • Shift ");
      position = parts[0];
      shift = "Shift " + parts[1];
    } else if (m.position && m.position.includes(" • ")) {
      const parts = m.position.split(" • ");
      position = parts[0];
      shift = parts[1];
    }

    if (shift.toLowerCase().includes("off")) {
      status = "off_duty";
    } else if (shift.toLowerCase().includes("alpha") || shift.toLowerCase().includes("day")) {
      status = "on_duty";
    } else if (shift.toLowerCase().includes("bravo") || shift.toLowerCase().includes("night")) {
      status = "on_duty";
    }

    return {
      id: m.id,
      profileId: m.profiles?.id || m.profile_id,
      firstName,
      lastName,
      name: m.profiles ? `${m.profiles.first_name} ${m.profiles.last_name}` : `Officer #${idx + 1}`,
      rank: m.rank || "Fire Officer 1",
      position,
      status,
      gender: gender as ("male" | "female"),
      shift,
      contact: m.profiles?.contact_number || "Not listed",
      email: m.profiles?.email || "officer@bfp.gov.ph",
      badgeNo: `BFP-SRG-${1000 + idx}`,
      specialization: position,
    };
  });

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation */}
      <div>
        <Link
          href="/stations"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-white border border-zinc-300 hover:border-red-600 hover:bg-red-50/40 text-zinc-800 hover:text-red-700 text-xs font-semibold shadow-xs transition-colors mb-3 touch-manipulation min-h-[36px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </Link>
      </div>

      {/* Station Duty Scheduling Header */}
        <div className="p-5 sm:p-6 rounded-lg bg-red-700 border border-red-800 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-red-200 text-[11px] font-semibold uppercase tracking-wider">
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                <span>Duty Scheduling • {station.name}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight break-words">
                Station Duty Scheduling &amp; Demographics
              </h1>
              <p className="text-xs sm:text-sm text-red-100/90 max-w-3xl leading-relaxed">
                Manage weekly duty schedules (ON DUTY / OFF DUTY), view daily deployed crew, and track gender workforce distribution.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto shrink-0">
              <RotatingSeal />
              <div className="px-4 py-2 rounded-md bg-white/10 border border-white/20 text-center shrink-0 w-full sm:w-auto">
                <span className="block text-lg sm:text-xl font-bold text-white tabular-nums">{finalRoster.length}</span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-red-100">Total Personnel</span>
              </div>
            </div>
          </div>
        </div>

      {/* Weekly Duty Detail Section */}
      {finalRoster.length > 0 ? (
        <WeeklyDutyDetail roster={finalRoster} stationName={station.name} stationId={stationId} isOwner={isOwner} />
      ) : (
        <div className="p-10 text-center bg-white border border-dashed border-zinc-300 rounded-lg space-y-2.5">
          <div className="w-10 h-10 rounded-md bg-zinc-100 flex items-center justify-center text-zinc-400 mx-auto">
            <Users className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-zinc-900">No Personnel for Scheduling</h3>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            {isOwner
              ? "This station does not have any personnel enrolled yet. Go to the Personnel Roster to add members first."
              : "This station does not have any personnel enrolled yet."}
          </p>
          {isOwner && (
            <Link
              href={`/stations/${stationId}/personnel`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors"
            >
              <Users className="w-4 h-4" />
              <span>Go to Personnel Roster</span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
