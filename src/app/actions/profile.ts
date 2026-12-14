"use server";

import { revalidatePath } from "next/cache";
import { getCurrentProfile } from "@/services/auth";
import { getUserStation } from "@/services/stations";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { DEFAULT_SEAL_URL } from "@/services/branding";

const SEAL_MAX_BYTES = 5 * 1024 * 1024;

function revalidateAllDashboardHeaders() {
  revalidatePath("/", "layout");
  revalidatePath("/dashboard");
  revalidatePath("/profile");
  revalidatePath("/stations");
  revalidatePath("/bfp");
  revalidatePath("/administrative-updates");
}

export async function updateMyProfileAction(formData: FormData) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return { error: "You must be signed in to update your profile.", success: false };
    }

    const firstName = (formData.get("first_name") as string || "").trim();
    const lastName = (formData.get("last_name") as string || "").trim();
    const contactNumber = (formData.get("contact_number") as string || "").trim();

    if (!firstName || !lastName) {
      return { error: "First name and last name are required.", success: false };
    }

    const adminSupabase = createAdminClient();
    const { error: profErr } = await adminSupabase
      .from("profiles")
      .update({
        first_name: firstName,
        last_name: lastName,
        contact_number: contactNumber || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", profile.id);

    if (profErr) {
      return { error: `Failed to update profile: ${profErr.message}`, success: false };
    }

    // If station user also submitted station fields, update their station
    const stationName = (formData.get("station_name") as string || "").trim();
    const stationAddress = (formData.get("station_address") as string || "").trim();
    const stationContact = (formData.get("station_contact") as string || "").trim();
    const stationDistrict = (formData.get("station_district") as string || "").trim();

    if (profile.role !== "admin" && stationName) {
      const userStation = await getUserStation(profile.id);
      if (userStation) {
        const { error: stErr } = await adminSupabase
          .from("stations")
          .update({
            name: stationName,
            address: stationAddress || userStation.address,
            contact_number: stationContact || null,
            district: stationDistrict || userStation.district,
            updated_at: new Date().toISOString(),
          })
          .eq("id", userStation.id);

        if (stErr) {
          return { error: `Profile saved, but station update failed: ${stErr.message}`, success: false };
        }
      }
    }

    revalidateAllDashboardHeaders();
    return { success: true };
  } catch (err) {
    console.error("updateMyProfileAction error:", err);
    return {
      error: err instanceof Error ? err.message : "Failed to update profile",
      success: false,
    };
  }
}

export async function updateRotatingSealAction(formData: FormData) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const profile = await getCurrentProfile();

    if (!user || !profile) {
      return { error: "You must be signed in.", success: false };
    }

    const file = formData.get("seal_image") as File | null;
    if (!file || !(file instanceof File) || file.size === 0) {
      return { error: "Please select an image file to upload.", success: false };
    }

    if (file.size > SEAL_MAX_BYTES) {
      return { error: "Image must be smaller than 5MB.", success: false };
    }

    const adminSupabase = createAdminClient();

    // Ensure bucket exists
    const { data: buckets } = await adminSupabase.storage.listBuckets();
    if (!(buckets || []).some((b) => b.name === "incident-files")) {
      await adminSupabase.storage.createBucket("incident-files", { public: true });
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "png";
    const filePath = `branding/seals/${profile.id}-${Date.now()}.${ext}`;

    const { error: uploadErr } = await adminSupabase.storage
      .from("incident-files")
      .upload(filePath, file, {
        contentType: file.type || "image/png",
        upsert: true,
      });

    if (uploadErr) {
      return { error: `Failed to upload logo: ${uploadErr.message}`, success: false };
    }

    const {
      data: { publicUrl },
    } = adminSupabase.storage.from("incident-files").getPublicUrl(filePath);

    const { error: metaErr } = await adminSupabase.auth.admin.updateUserById(user.id, {
      user_metadata: {
        ...(user.user_metadata || {}),
        seal_url: publicUrl,
      },
    });

    if (metaErr) {
      return { error: `Failed to save rotating logo: ${metaErr.message}`, success: false };
    }

    revalidateAllDashboardHeaders();
    return { success: true, sealUrl: publicUrl };
  } catch (err) {
    console.error("updateRotatingSealAction error:", err);
    return {
      error: err instanceof Error ? err.message : "Failed to update rotating logo",
      success: false,
    };
  }
}

export async function resetRotatingSealAction() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "You must be signed in.", success: false };
    }

    const adminSupabase = createAdminClient();
    const { error: metaErr } = await adminSupabase.auth.admin.updateUserById(user.id, {
      user_metadata: {
        ...(user.user_metadata || {}),
        seal_url: null,
      },
    });

    if (metaErr) {
      return { error: `Failed to reset rotating logo: ${metaErr.message}`, success: false };
    }

    revalidateAllDashboardHeaders();
    return { success: true, sealUrl: DEFAULT_SEAL_URL };
  } catch (err) {
    console.error("resetRotatingSealAction error:", err);
    return {
      error: err instanceof Error ? err.message : "Failed to reset rotating logo",
      success: false,
    };
  }
}

export async function updateAvatarAction(formData: FormData) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const profile = await getCurrentProfile();

    if (!user || !profile) {
      return { error: "You must be signed in.", success: false };
    }

    const file = formData.get("avatar_image") as File | null;
    if (!file || !(file instanceof File) || file.size === 0) {
      return { error: "Please select an image file.", success: false };
    }

    if (file.size > 5 * 1024 * 1024) {
      return { error: "Avatar image must be smaller than 5MB.", success: false };
    }

    const adminSupabase = createAdminClient();
    const { data: buckets } = await adminSupabase.storage.listBuckets();
    if (!(buckets || []).some((b) => b.name === "incident-files")) {
      await adminSupabase.storage.createBucket("incident-files", { public: true });
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "png";
    const filePath = `avatars/${profile.id}-${Date.now()}.${ext}`;

    const { error: uploadErr } = await adminSupabase.storage
      .from("incident-files")
      .upload(filePath, file, {
        contentType: file.type || "image/png",
        upsert: true,
      });

    if (uploadErr) {
      return { error: `Failed to upload avatar: ${uploadErr.message}`, success: false };
    }

    const {
      data: { publicUrl },
    } = adminSupabase.storage.from("incident-files").getPublicUrl(filePath);

    const { error: metaErr } = await adminSupabase.auth.admin.updateUserById(user.id, {
      user_metadata: {
        ...(user.user_metadata || {}),
        avatar_url: publicUrl,
      },
    });

    if (metaErr) {
      return { error: `Failed to save avatar: ${metaErr.message}`, success: false };
    }

    revalidateAllDashboardHeaders();
    return { success: true, avatarUrl: publicUrl };
  } catch (err) {
    console.error("updateAvatarAction error:", err);
    return {
      error: err instanceof Error ? err.message : "Failed to update avatar",
      success: false,
    };
  }
}

export async function removeAvatarAction() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "You must be signed in.", success: false };
    }

    const adminSupabase = createAdminClient();
    const { error: metaErr } = await adminSupabase.auth.admin.updateUserById(user.id, {
      user_metadata: {
        ...(user.user_metadata || {}),
        avatar_url: null,
      },
    });

    if (metaErr) {
      return { error: `Failed to remove avatar: ${metaErr.message}`, success: false };
    }

    revalidateAllDashboardHeaders();
    return { success: true };
  } catch (err) {
    console.error("removeAvatarAction error:", err);
    return {
      error: err instanceof Error ? err.message : "Failed to remove avatar",
      success: false,
    };
  }
}

export async function changePasswordAction(formData: FormData) {
  try {
    const currentPassword = (formData.get("current_password") as string) || "";
    const newPassword = (formData.get("new_password") as string) || "";
    const confirmPassword = (formData.get("confirm_password") as string) || "";

    if (!currentPassword || !newPassword || !confirmPassword) {
      return { error: "All password fields are required.", success: false };
    }

    if (newPassword.length < 8) {
      return { error: "New password must be at least 8 characters.", success: false };
    }

    if (newPassword !== confirmPassword) {
      return { error: "New password and confirmation do not match.", success: false };
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || !user.email) {
      return { error: "You must be signed in.", success: false };
    }

    // Verify current password
    const { error: verifyErr } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    });

    if (verifyErr) {
      return { error: "Current password is incorrect.", success: false };
    }

    const adminSupabase = createAdminClient();
    const { error: updateErr } = await adminSupabase.auth.admin.updateUserById(user.id, {
      password: newPassword,
    });

    if (updateErr) {
      return { error: `Failed to update password: ${updateErr.message}`, success: false };
    }

    return { success: true };
  } catch (err) {
    console.error("changePasswordAction error:", err);
    return {
      error: err instanceof Error ? err.message : "Failed to change password",
      success: false,
    };
  }
}
