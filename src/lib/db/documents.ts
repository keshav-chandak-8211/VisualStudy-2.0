import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { DocumentStatus } from "@/types/database";

/**
 * List all documents owned by the authenticated user, optionally filtered by workspace.
 * Ownership enforced by RLS.
 */
export async function listDocuments(userId: string, workspaceId?: string) {
  const supabase = await createServerSupabaseClient();
  let query = supabase.from("documents").select("*").eq("user_id", userId);

  if (workspaceId) {
    query = query.eq("workspace_id", workspaceId);
  }

  query = query.order("created_at", { ascending: false });

  const { data, error } = await query;

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}

/**
 * Get a single document by ID. Ownership enforced by RLS.
 */
export async function getDocument(userId: string, documentId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .eq("id", documentId)
    .eq("user_id", userId)
    .single();

  if (error || !data) return { data: null, error: error?.message ?? "Document not found" };
  return { data, error: null };
}

export async function getDocumentByStoragePath(userId: string, storagePath: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .eq("storage_path", storagePath)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) return { data: null, error: error.message };
  return { data: data ?? null, error: null };
}

/**
 * Create a new document record. Ownership enforced by RLS.
 */
export async function createDocument(
  userId: string,
  workspaceId: string,
  title: string,
  storagePath: string,
  mimeType: string,
  fileSizeBytes: number,
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("documents")
    .insert({
      user_id: userId,
      workspace_id: workspaceId,
      title,
      storage_path: storagePath,
      mime_type: mimeType,
      file_size_bytes: fileSizeBytes,
      status: "uploaded",
    })
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

/**
 * Update document status and metadata. Ownership enforced by RLS.
 */
export async function updateDocument(
  userId: string,
  documentId: string,
  updates: { status?: DocumentStatus; title?: string; page_count?: number },
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("documents")
    .update(updates)
    .eq("id", documentId)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

/**
 * Delete a document record. Ownership enforced by RLS.
 * Note: Storage object deletion must be handled separately via storage.deleteDocument.
 */
export async function deleteDocument(userId: string, documentId: string) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("documents")
    .delete()
    .eq("id", documentId)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  return { error: null };
}
