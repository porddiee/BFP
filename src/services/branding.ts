import { unstable_noStore as noStore } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export const DEFAULT_SEAL_URL = "/images/Surigao del Norte Fire Protection Seal.png";

export async function getCustomSealUrl(): Promise<string> {
  noStore();
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return (user?.user_metadata?.seal_url as string) || DEFAULT_SEAL_URL;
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
