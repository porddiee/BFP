import { unstable_noStore as noStore } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const DEFAULT_SEAL_URL = "/images/Surigao del Norte Fire Protection Seal.png";
const SEAL_CONFIG_PATH = "branding/seal-config.json";

export async function getCustomSealUrl(): Promise<string> {
  noStore();
  try {
    const adminSupabase = createAdminClient();
    const { data, error } = await adminSupabase.storage
      .from("incident-files")
      .download(SEAL_CONFIG_PATH);

    if (error || !data) {
      return DEFAULT_SEAL_URL;
    }

    const text = await data.text();
    const parsed = JSON.parse(text) as { sealUrl?: string };
    return parsed?.sealUrl || DEFAULT_SEAL_URL;
  } catch {
    return DEFAULT_SEAL_URL;
  }
}

export async function getCurrentUserAvatarUrl(): Promise<string | null> {
  noStore();
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return (user?.user_metadata?.avatar_url as string) || null;
  } catch {
    return null;
  }
}
