"use client";

import { useState } from "react";
import { approveRegistrationAction, rejectRegistrationAction } from "@/app/actions/admin";
import { Profile } from "@/types";
import { CheckCircle2, XCircle, Clock, Mail, Phone, User, ShieldAlert, Loader2 } from "lucide-react";

interface Props {
  initialProfiles: Profile[];
}

export default function RegistrationApprovalList({ initialProfiles }: Props) {
  const [profiles, setProfiles] = useState<Profile[]>(initialProfiles);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleApprove = async (id: string) => {
    setLoadingId(id);
    setMessage(null);
    const res = await approveRegistrationAction(id);
    if (res?.error) {
      setMessage({ type: "error", text: res.error });
    } else {
      setMessage({ type: "success", text: "Officer registration approved successfully!" });
      setProfiles((prev) => prev.filter((p) => p.id !== id));
    }
    setLoadingId(null);
  };

  const handleReject = async (id: string) => {
    setLoadingId(id);
    setMessage(null);
    const res = await rejectRegistrationAction(id);
    if (res?.error) {
      setMessage({ type: "error", text: res.error });
    } else {
      setMessage({ type: "success", text: "Officer registration rejected." });
      setProfiles((prev) => prev.filter((p) => p.id !== id));
    }
    setLoadingId(null);
  };

  return (
    <div className="space-y-4">
      {message && (
        <div
          className={`p-3.5 rounded-md border text-xs font-semibold flex items-center gap-2 ${
            message.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {message.type === "success" ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
          <span>{message.text}</span>
        </div>
      )}

      {profiles.length === 0 ? (
        <div className="p-10 text-center bg-white border border-dashed border-zinc-300 rounded-lg">
          <div className="w-10 h-10 rounded-full bg-zinc-100 flex items-center justify-center mx-auto mb-3 text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-zinc-900 mb-1">All Clear — No Pending Registrations</h3>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            When personnel or stations register on the website, they will appear here awaiting provincial admin clearance.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-lg bg-white shadow-xs overflow-hidden">
          {profiles.map((p) => {
            const isLoading = loadingId === p.id;
            return (
              <div
                key={p.id}
                className="p-4 sm:p-5 hover:bg-zinc-50/60 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                      <Clock className="w-3 h-3" />
                      Pending Approval
                    </span>
                    <span className="text-xs text-zinc-400">
                      Registered on {new Date(p.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-zinc-900 break-words">
                      {p.first_name} {p.last_name}
                    </h3>
                    <p className="text-[11px] font-semibold text-red-700 uppercase tracking-wider">
                      Role Requested: {p.role.replace("_", " ")}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs text-zinc-600">
                    <div className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      <a href={`mailto:${p.email}`} className="hover:text-red-700 hover:underline break-all">
                        {p.email}
                      </a>
                    </div>
                    {p.contact_number && (
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                        <a href={`tel:${p.contact_number}`} className="hover:text-red-700 hover:underline">
                          {p.contact_number}
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5 pt-3 md:pt-0 border-t md:border-t-0 border-zinc-100 w-full md:w-auto shrink-0">
                  <button
                    onClick={() => handleReject(p.id)}
                    disabled={isLoading}
                    className="w-full sm:w-auto px-4 py-2 rounded-md border border-zinc-200 text-zinc-700 hover:bg-zinc-100 font-semibold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 touch-manipulation min-h-[38px]"
                  >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4 text-zinc-400" />}
                    <span>Reject</span>
                  </button>
                  <button
                    onClick={() => handleApprove(p.id)}
                    disabled={isLoading}
                    className="w-full sm:w-auto px-4 py-2 rounded-md bg-red-700 hover:bg-red-800 text-white font-semibold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 shadow-xs touch-manipulation min-h-[38px]"
                  >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                    <span>Accept &amp; Grant Access</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
