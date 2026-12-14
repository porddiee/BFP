"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Building2,
  Upload,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Shield,
  Image as ImageIcon,
  Save,
  KeyRound,
  Eye,
  EyeOff,
  Trash2,
  Camera,
  Sun,
  Moon,
  Monitor,
  X,
} from "lucide-react";
import {
  updateMyProfileAction,
  updateRotatingSealAction,
  resetRotatingSealAction,
  updateAvatarAction,
  removeAvatarAction,
  changePasswordAction,
} from "@/app/actions/profile";
import { applyTheme, getStoredTheme, type ThemeMode } from "@/lib/theme";
import type { Profile, Station } from "@/types";

interface ProfileSettingsFormProps {
  profile: Profile;
  userStation: Station | null;
  initialSealUrl: string;
  defaultSealUrl: string;
  initialAvatarUrl: string | null;
}

export default function ProfileSettingsForm({
  profile,
  userStation,
  initialSealUrl,
  defaultSealUrl,
  initialAvatarUrl,
}: ProfileSettingsFormProps) {
  const router = useRouter();
  const isAdmin = profile.role === "admin";

  // Floating toast notification (auto-fades after 3 seconds)
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [toastFading, setToastFading] = useState(false);
  const fadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const removeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((type: "success" | "error", text: string) => {
    if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);
    if (removeTimerRef.current) clearTimeout(removeTimerRef.current);

    setToast({ type, text });
    setToastFading(false);

    fadeTimerRef.current = setTimeout(() => {
      setToastFading(true);
    }, 2600);

    removeTimerRef.current = setTimeout(() => {
      setToast(null);
      setToastFading(false);
    }, 3000);
  }, []);

  const dismissToast = () => {
    if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);
    if (removeTimerRef.current) clearTimeout(removeTimerRef.current);
    setToast(null);
    setToastFading(false);
  };

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);
      if (removeTimerRef.current) clearTimeout(removeTimerRef.current);
    };
  }, []);

  // Profile & station state
  const [savingProfile, setSavingProfile] = useState(false);

  // Avatar state
  const [avatarUrl, setAvatarUrl] = useState<string | null>(initialAvatarUrl);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [selectedAvatarFile, setSelectedAvatarFile] = useState<File | null>(null);
  const [savingAvatar, setSavingAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Rotating seal state
  const [sealUrl, setSealUrl] = useState(initialSealUrl);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [savingSeal, setSavingSeal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Password state
  const [savingPassword, setSavingPassword] = useState(false);
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const passwordFormRef = useRef<HTMLFormElement>(null);

  // Theme state
  const [theme, setTheme] = useState<ThemeMode>("light");
  useEffect(() => {
    setTheme(getStoredTheme());
  }, []);

  const handleThemeChange = (mode: ThemeMode) => {
    setTheme(mode);
    applyTheme(mode);
    const label = mode === "dark" ? "Dark" : mode === "system" ? "System" : "Light";
    showToast("success", `Appearance switched to ${label} mode.`);
  };

  const capitalizeFirst = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    if (v.length > 0) {
      e.target.value = v.charAt(0).toUpperCase() + v.slice(1);
    }
  };

  async function handleProfileSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingProfile(true);

    const formData = new FormData(e.currentTarget);
    const res = await updateMyProfileAction(formData);

    setSavingProfile(false);
    if (!res.success) {
      showToast("error", res.error || "Failed to save changes.");
      return;
    }

    showToast("success", "Profile and station details updated.");
    router.refresh();
  }

  function handleAvatarFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedAvatarFile(file);
    const reader = new FileReader();
    reader.onload = () => setAvatarPreview(reader.result as string);
    reader.readAsDataURL(file);
  }

  async function handleAvatarUpload() {
    if (!selectedAvatarFile) return;
    setSavingAvatar(true);

    const formData = new FormData();
    formData.append("avatar_image", selectedAvatarFile);
    const res = await updateAvatarAction(formData);

    setSavingAvatar(false);
    if (!res.success) {
      showToast("error", res.error || "Failed to upload avatar.");
      return;
    }

    if (res.avatarUrl) setAvatarUrl(res.avatarUrl);
    setAvatarPreview(null);
    setSelectedAvatarFile(null);
    if (avatarInputRef.current) avatarInputRef.current.value = "";
    showToast("success", "Profile avatar updated.");
    router.refresh();
  }

  async function handleRemoveAvatar() {
    setSavingAvatar(true);

    const res = await removeAvatarAction();
    setSavingAvatar(false);

    if (!res.success) {
      showToast("error", res.error || "Failed to remove avatar.");
      return;
    }

    setAvatarUrl(null);
    setAvatarPreview(null);
    setSelectedAvatarFile(null);
    if (avatarInputRef.current) avatarInputRef.current.value = "";
    showToast("success", "Avatar removed; reverted to initials.");
    router.refresh();
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => setPreviewUrl(reader.result as string);
    reader.readAsDataURL(file);
  }

  async function handleSealUpload() {
    if (!selectedFile) return;
    setSavingSeal(true);

    const formData = new FormData();
    formData.append("seal_image", selectedFile);
    const res = await updateRotatingSealAction(formData);

    setSavingSeal(false);
    if (!res.success) {
      showToast("error", res.error || "Failed to upload rotating logo.");
      return;
    }

    if (res.sealUrl) setSealUrl(res.sealUrl);
    setPreviewUrl(null);
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    showToast("success", "Rotating header logo updated across all headers.");
    router.refresh();
  }

  async function handleResetSeal() {
    setSavingSeal(true);

    const res = await resetRotatingSealAction();
    setSavingSeal(false);

    if (!res.success) {
      showToast("error", res.error || "Failed to reset logo.");
      return;
    }

    setSealUrl(defaultSealUrl);
    setPreviewUrl(null);
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    showToast("success", "Restored default Surigao del Norte seal.");
    router.refresh();
  }

  async function handlePasswordSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingPassword(true);

    const formData = new FormData(e.currentTarget);
    const res = await changePasswordAction(formData);

    setSavingPassword(false);
    if (!res.success) {
      showToast("error", res.error || "Failed to update password.");
      return;
    }

    passwordFormRef.current?.reset();
    showToast("success", "Password changed successfully.");
  }

  const displayedSeal = previewUrl || sealUrl;
  const displayedAvatar = avatarPreview || avatarUrl;

  return (
    <>
      {/* Floating Popup Notification (Auto-fades after 3 seconds) */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed top-5 right-5 z-[80] max-w-sm w-[calc(100vw-2.5rem)] sm:w-auto rounded-lg border shadow-xl px-4 py-3 flex items-center gap-3 transition-all duration-400 ${
            toastFading ? "opacity-0 -translate-y-2 pointer-events-none" : "opacity-100 translate-y-0"
          } ${
            toast.type === "success"
              ? "bg-emerald-700 border-emerald-600 text-white"
              : "bg-red-700 border-red-600 text-white"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-white" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-white" />
          )}
          <span className="text-xs font-semibold flex-1 leading-snug">{toast.text}</span>
          <button
            type="button"
            onClick={dismissToast}
            className="p-1 rounded hover:bg-white/15 text-white/80 hover:text-white transition-colors shrink-0"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        {/* Left 2 Columns: Profile/Station Details + Change Password */}
        <div className="lg:col-span-2 space-y-4">
          <form
            onSubmit={handleProfileSubmit}
            className="rounded-lg bg-white border border-zinc-200 shadow-xs overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-zinc-100 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-md bg-red-50 border border-red-200/80 text-red-700 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-xs sm:text-sm font-bold text-zinc-900">
                    {isAdmin ? "Provincial Admin Identity" : "Station Account & Command Profile"}
                  </h2>
                  <p className="text-[11px] text-zinc-500">
                    {isAdmin
                      ? "Update your Provincial Admin display name and contact details."
                      : "Update your account display name and assigned fire station details."}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-red-50 text-red-700 border border-red-200 shrink-0">
                <Shield className="w-3 h-3" />
                {isAdmin ? "Provincial Admin" : "Station Officer"}
              </span>
            </div>

            <div className="p-4 space-y-3.5">
              {/* Account Name Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-600 mb-1">
                    {isAdmin ? "Admin First Name / Title" : "Account First Name / Station"}
                  </label>
                  <input
                    type="text"
                    name="first_name"
                    required
                    defaultValue={profile.first_name}
                    autoCapitalize="sentences"
                    onChange={capitalizeFirst}
                    className="w-full px-3 py-2 rounded-md border border-zinc-200 text-zinc-900 text-xs font-medium focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-600 mb-1">
                    {isAdmin ? "Admin Last Name / Role" : "Account Last Name / Province"}
                  </label>
                  <input
                    type="text"
                    name="last_name"
                    required
                    defaultValue={profile.last_name}
                    autoCapitalize="sentences"
                    onChange={capitalizeFirst}
                    className="w-full px-3 py-2 rounded-md border border-zinc-200 text-zinc-900 text-xs font-medium focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-600 mb-1">
                    Email Address (Read-Only)
                  </label>
                  <input
                    type="email"
                    value={profile.email}
                    disabled
                    className="w-full px-3 py-2 rounded-md border border-zinc-200 bg-zinc-50 text-zinc-500 text-xs font-medium cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-600 mb-1">
                    Contact Number
                  </label>
                  <input
                    type="text"
                    name="contact_number"
                    defaultValue={profile.contact_number || ""}
                    placeholder="e.g. 0917-000-0000"
                    className="w-full px-3 py-2 rounded-md border border-zinc-200 text-zinc-900 text-xs font-medium focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600"
                  />
                </div>
              </div>

              {/* Station Details Editor (for Station Role users) */}
              {!isAdmin && userStation && (
                <div className="pt-3 border-t border-zinc-200 space-y-3">
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-zinc-800">
                    <Building2 className="w-3.5 h-3.5 text-red-700" />
                    <span>Registered Fire Station Details</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-600 mb-1">
                        Station Name
                      </label>
                      <input
                        type="text"
                        name="station_name"
                        required
                        defaultValue={userStation.name}
                        autoCapitalize="sentences"
                        onChange={capitalizeFirst}
                        className="w-full px-3 py-2 rounded-md border border-zinc-200 text-zinc-900 text-xs font-medium focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-600 mb-1">
                        Station Address
                      </label>
                      <input
                        type="text"
                        name="station_address"
                        defaultValue={userStation.address || ""}
                        autoCapitalize="sentences"
                        onChange={capitalizeFirst}
                        className="w-full px-3 py-2 rounded-md border border-zinc-200 text-zinc-900 text-xs font-medium focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-600 mb-1">
                        District / Sector
                      </label>
                      <select
                        name="station_district"
                        defaultValue={userStation.district || "Mainland Surigao del Norte"}
                        className="w-full px-3 py-2 rounded-md border border-zinc-200 bg-white text-zinc-900 text-xs font-medium focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600"
                      >
                        <option value="Mainland Surigao del Norte">Mainland Surigao del Norte</option>
                        <option value="Siargao">Siargao</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-600 mb-1">
                        Station Hotline
                      </label>
                      <input
                        type="text"
                        name="station_contact"
                        defaultValue={userStation.contact_number || ""}
                        placeholder="e.g. 0917-101-1001"
                        className="w-full px-3 py-2 rounded-md border border-zinc-200 text-zinc-900 text-xs font-medium focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-1 flex justify-end">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white text-[11px] font-semibold uppercase tracking-wider transition-colors shadow-xs"
                >
                  {savingProfile ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>

          {/* Change Password Card */}
          <form
            ref={passwordFormRef}
            onSubmit={handlePasswordSubmit}
            className="rounded-lg bg-white border border-zinc-200 shadow-xs overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-zinc-100 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-md bg-red-50 border border-red-200/80 text-red-700 flex items-center justify-center shrink-0">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-xs sm:text-sm font-bold text-zinc-900">Change Account Password</h2>
                <p className="text-[11px] text-zinc-500">
                  Update your login password. Minimum 8 characters required.
                </p>
              </div>
            </div>

            <div className="p-4 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-600 mb-1">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPw ? "text" : "password"}
                      name="current_password"
                      required
                      placeholder="Enter current"
                      className="w-full pl-3 pr-9 py-2 rounded-md border border-zinc-200 text-zinc-900 text-xs font-medium focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPw((p) => !p)}
                      className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-zinc-400 hover:text-zinc-700"
                      aria-label={showCurrentPw ? "Hide password" : "Show password"}
                    >
                      {showCurrentPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-600 mb-1">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPw ? "text" : "password"}
                      name="new_password"
                      required
                      minLength={8}
                      placeholder="Min. 8 characters"
                      className="w-full pl-3 pr-9 py-2 rounded-md border border-zinc-200 text-zinc-900 text-xs font-medium focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPw((p) => !p)}
                      className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-zinc-400 hover:text-zinc-700"
                      aria-label={showNewPw ? "Hide password" : "Show password"}
                    >
                      {showNewPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-600 mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPw ? "text" : "password"}
                      name="confirm_password"
                      required
                      minLength={8}
                      placeholder="Repeat new"
                      className="w-full pl-3 pr-9 py-2 rounded-md border border-zinc-200 text-zinc-900 text-xs font-medium focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPw((p) => !p)}
                      className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-zinc-400 hover:text-zinc-700"
                      aria-label={showConfirmPw ? "Hide password" : "Show password"}
                    >
                      {showConfirmPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-1 flex justify-end">
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-zinc-900 hover:bg-zinc-800 disabled:opacity-60 text-white text-[11px] font-semibold uppercase tracking-wider transition-colors shadow-xs"
                >
                  {savingPassword ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Updating...</span>
                    </>
                  ) : (
                    <>
                      <KeyRound className="w-4 h-4" />
                      <span>Update Password</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Right Column: Appearance + Profile Avatar + Rotating Header Seal */}
        <div className="space-y-4">
          {/* Appearance / Theme Card */}
          <div className="rounded-lg bg-white border border-zinc-200 shadow-xs overflow-hidden">
            <div className="px-4 py-3 border-b border-zinc-100 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-md bg-red-50 border border-red-200/80 text-red-700 flex items-center justify-center shrink-0">
                {theme === "dark" ? (
                  <Moon className="w-4 h-4" />
                ) : theme === "system" ? (
                  <Monitor className="w-4 h-4" />
                ) : (
                  <Sun className="w-4 h-4" />
                )}
              </div>
              <div>
                <h2 className="text-xs sm:text-sm font-bold text-zinc-900">Appearance</h2>
                <p className="text-[11px] text-zinc-500">Choose Light, Dark, or System mode.</p>
              </div>
            </div>

            <div className="p-3.5">
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "light", label: "Light", icon: Sun },
                    { id: "dark", label: "Dark", icon: Moon },
                    { id: "system", label: "System", icon: Monitor },
                  ] as const
                ).map(({ id, label, icon: Icon }) => {
                  const active = theme === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleThemeChange(id)}
                      className={`px-2.5 py-2 rounded-md border text-[11px] font-semibold flex flex-col items-center justify-center gap-1 transition-colors ${
                        active
                          ? "bg-red-700 border-red-700 text-white shadow-xs"
                          : "bg-zinc-50 border-zinc-200 text-zinc-700 hover:border-red-500"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Profile Avatar Card */}
          <div className="rounded-lg bg-white border border-zinc-200 shadow-xs overflow-hidden">
            <div className="px-4 py-3 border-b border-zinc-100 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-md bg-red-50 border border-red-200/80 text-red-700 flex items-center justify-center shrink-0">
                <Camera className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-xs sm:text-sm font-bold text-zinc-900">Profile Avatar</h2>
                <p className="text-[11px] text-zinc-500">Shown in the sidebar profile badge.</p>
              </div>
            </div>

            <div className="p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-red-50 border-2 border-red-200 flex items-center justify-center text-sm font-bold text-red-700 shrink-0 overflow-hidden">
                  {displayedAvatar ? (
                    <img
                      src={displayedAvatar}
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
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-zinc-900 truncate">
                    {profile.first_name} {profile.last_name}
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    {avatarPreview
                      ? "Preview ready to upload"
                      : avatarUrl
                      ? "Custom photo active"
                      : "Using default initials"}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block">
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleAvatarFileChange}
                    className="hidden"
                  />
                  <span className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md border border-dashed border-zinc-300 bg-zinc-50 hover:bg-zinc-100 hover:border-red-500 text-[11px] font-semibold text-zinc-700 cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5 text-red-700" />
                    <span>{selectedAvatarFile ? selectedAvatarFile.name : "Upload Avatar Photo"}</span>
                  </span>
                </label>

                {selectedAvatarFile && (
                  <button
                    type="button"
                    onClick={handleAvatarUpload}
                    disabled={savingAvatar}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white text-[11px] font-semibold uppercase tracking-wider transition-colors"
                  >
                    {savingAvatar ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Save Avatar</span>
                      </>
                    )}
                  </button>
                )}

                {avatarUrl && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    disabled={savingAvatar}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-200 bg-white hover:bg-zinc-50 text-[11px] font-semibold text-zinc-600 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove Avatar</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Rotating Header Seal Customizer */}
          <div className="rounded-lg bg-white border border-zinc-200 shadow-xs overflow-hidden">
            <div className="px-4 py-3 border-b border-zinc-100 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-md bg-red-50 border border-red-200/80 text-red-700 flex items-center justify-center shrink-0">
                <ImageIcon className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-xs sm:text-sm font-bold text-zinc-900">Header Rotating Logo</h2>
                <p className="text-[11px] text-zinc-500">
                  Applies to all headers on your account.
                </p>
              </div>
            </div>

            <div className="p-4 space-y-3">
              {/* Live Rotating Preview */}
              <div className="p-3.5 rounded-lg bg-red-700 border border-red-800 flex flex-col items-center justify-center gap-2 text-center">
                <div
                  className={`w-14 h-14 rounded-full bg-white/10 border border-white/25 flex items-center justify-center overflow-hidden ${
                    previewUrl || sealUrl !== defaultSealUrl ? "" : "p-1"
                  }`}
                >
                  <img
                    src={displayedSeal}
                    alt="Rotating Header Seal Preview"
                    className={`w-full h-full animate-spin-slow select-none pointer-events-none ${
                      previewUrl || sealUrl !== defaultSealUrl
                        ? "object-cover scale-110"
                        : "object-contain"
                    }`}
                  />
                </div>
                <span className="text-[10px] font-semibold text-red-100 uppercase tracking-wider">
                  {previewUrl ? "New Seal Preview" : "Active Rotating Seal"}
                </span>
              </div>

              <div className="space-y-2">
                <label className="block">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <span className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md border border-dashed border-zinc-300 bg-zinc-50 hover:bg-zinc-100 hover:border-red-500 text-[11px] font-semibold text-zinc-700 cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5 text-red-700" />
                    <span>{selectedFile ? selectedFile.name : "Choose New Seal Image"}</span>
                  </span>
                </label>

                {selectedFile && (
                  <button
                    type="button"
                    onClick={handleSealUpload}
                    disabled={savingSeal}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white text-[11px] font-semibold uppercase tracking-wider transition-colors"
                  >
                    {savingSeal ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Apply Rotating Logo</span>
                      </>
                    )}
                  </button>
                )}

                {sealUrl !== defaultSealUrl && (
                  <button
                    type="button"
                    onClick={handleResetSeal}
                    disabled={savingSeal}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-200 bg-white hover:bg-zinc-50 text-[11px] font-semibold text-zinc-600 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset to Default Seal</span>
                  </button>
                )}
              </div>

              <p className="text-[10px] text-zinc-500 leading-snug">
                Recommended: Square transparent PNG (512×512px, max 5MB).
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
