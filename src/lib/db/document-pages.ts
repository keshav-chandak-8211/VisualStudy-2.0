import { createServerSupabaseClient } from "@/lib/supabase/server";

/**
 * List all pages extracted for a document, ordered by page number.
 * Ownership enforced by RLS.
 */
export async function listDocumentPages(documentId: string, userId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_pages")
    .select("*")
    .eq("document_id", documentId)
    .eq("user_id", userId)
    .order("page_number", { ascending: true });

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}

/**
 * Get a single page by document id and page number. Ownership enforced by RLS.
 */
export async function getDocumentPage(documentId: string, pageNumber: number, userId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_pages")
    .select("*")
    .eq("document_id", documentId)
    .eq("page_number", pageNumber)
    .eq("user_id", userId)
    .single();

  if (error || !data) return { data: null, error: error?.message ?? "Page not found" };
  return { data, error: null };
}

/**
 * Record an extracted page for a document. Ownership enforced by RLS.
 */
export async function createDocumentPage(
  userId: string,
  documentId: string,
  pageNumber: number,
  storagePath: string,
  charCount: number,
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_pages")
    .insert({
      user_id: userId,
      document_id: documentId,
      page_number: pageNumber,
      storage_path: storagePath,
      char_count: charCount,
    })
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

/**
 * Update a page's stored text artifact path and char count. Ownership enforced by RLS.
 */
export async function updateDocumentPage(
  userId: string,
  documentId: string,
  pageNumber: number,
  updates: { storagePath?: string; charCount?: number },
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_pages")
    .update({
      ...(updates.storagePath !== undefined ? { storage_path: updates.storagePath } : {}),
      ...(updates.charCount !== undefined ? { char_count: updates.charCount } : {}),
    })
    .eq("document_id", documentId)
    .eq("page_number", pageNumber)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

/**
 * Delete all pages for a document. Ownership enforced by RLS.
 * Note: storage object deletion must be handled separately.
 */
export async function deleteDocumentPages(userId: string, documentId: string) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("document_pages")
    .delete()
    .eq("document_id", documentId)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  return { error: null };
}
