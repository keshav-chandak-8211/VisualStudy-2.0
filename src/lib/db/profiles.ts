import { createServerSupabaseClient } from "@/lib/supabase/server";

/**
 * Get the authenticated user's profile. Enforces ownership via RLS.
 */
export async function getProfile(userId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error || !data) return { data: null, error: error?.message ?? "Profile not found" };
  return { data, error: null };
}

/**
 * Create or update the authenticated user's profile. Ownership enforced by RLS.
 */
export async function upsertProfile(userId: string, displayName?: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("profiles")
    .upsert({ id: userId, display_name: displayName ?? null }, { onConflict: "id" })
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}
