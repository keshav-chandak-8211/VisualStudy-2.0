import { createServerSupabaseClient } from "@/lib/supabase/server";

/**
 * List all workspaces owned by the authenticated user. Ownership enforced by RLS.
 */
export async function listWorkspaces(userId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("workspaces")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}

/**
 * Get a single workspace by ID. Ownership enforced by RLS.
 */
export async function getWorkspace(userId: string, workspaceId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("workspaces")
    .select("*")
    .eq("id", workspaceId)
    .eq("user_id", userId)
    .single();

  if (error || !data) return { data: null, error: error?.message ?? "Workspace not found" };
  return { data, error: null };
}

/**
 * Create a new workspace for the authenticated user. Ownership enforced by RLS.
 */
export async function createWorkspace(
  userId: string,
  title: string,
  subject?: string,
  description?: string | null,
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("workspaces")
    .insert({
      user_id: userId,
      title,
      subject: subject ?? "",
      description: description ?? null,
    })
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

/**
 * Update a workspace. Ownership enforced by RLS.
 */
export async function updateWorkspace(userId: string, workspaceId: string, updates: { title?: string; subject?: string; description?: string }) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("workspaces")
    .update(updates)
    .eq("id", workspaceId)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

/**
 * Delete a workspace. Ownership enforced by RLS.
 */
export async function deleteWorkspace(userId: string, workspaceId: string) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("workspaces")
    .delete()
    .eq("id", workspaceId)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  return { error: null };
}
