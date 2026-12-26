import { createServerSupabaseClient } from "@/lib/supabase/server";

/**
 * List all chapters for a document.
 * Ownership enforced by RLS.
 */
export async function listDocumentChapters(userId: string, documentId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_chapters")
    .select("*")
    .eq("document_id", documentId)
    .eq("user_id", userId)
    .order("chapter_number", { ascending: true });

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}

/**
 * Get a single chapter by ID.
 * Ownership enforced by RLS.
 */
export async function getDocumentChapter(
  userId: string,
  documentId: string,
  chapterId: string
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_chapters")
    .select("*")
    .eq("id", chapterId)
    .eq("document_id", documentId)
    .eq("user_id", userId)
    .single();

  if (error || !data) return { data: null, error: error?.message ?? "Chapter not found" };
  return { data, error: null };
}

/**
 * Create a new chapter record.
 * Ownership enforced by RLS.
 */
export async function createDocumentChapter(
  userId: string,
  documentId: string,
  chapter: {
    chapter_number: number;
    title: string;
    page_number: number;
    confidence?: number;
    source_span_start?: number | null;
    source_span_end?: number | null;
  }
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_chapters")
    .insert({
      user_id: userId,
      document_id: documentId,
      chapter_number: chapter.chapter_number,
      title: chapter.title,
      page_number: chapter.page_number,
      confidence: chapter.confidence ?? 0.5,
      source_span_start: chapter.source_span_start ?? null,
      source_span_end: chapter.source_span_end ?? null,
    })
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

/**
 * Update a chapter record.
 * Ownership enforced by RLS.
 */
export async function updateDocumentChapter(
  userId: string,
  documentId: string,
  chapterId: string,
  updates: {
    chapter_number?: number;
    title?: string;
    page_number?: number;
    confidence?: number;
    source_span_start?: number | null;
    source_span_end?: number | null;
  }
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_chapters")
    .update(updates)
    .eq("id", chapterId)
    .eq("document_id", documentId)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

/**
 * Delete all chapters for a document.
 * Ownership enforced by RLS.
 */
export async function deleteDocumentChapters(userId: string, documentId: string) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("document_chapters")
    .delete()
    .eq("document_id", documentId)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  return { error: null };
}

/**
 * Bulk insert chapters (for idempotent pipeline runs).
 */
export async function bulkInsertDocumentChapters(
  userId: string,
  documentId: string,
  chapters: Array<{
    chapter_number: number;
    title: string;
    page_number: number;
    confidence?: number;
    source_span_start?: number | null;
    source_span_end?: number | null;
  }>
) {
  if (chapters.length === 0) return { data: [], error: null };

  const supabase = await createServerSupabaseClient();

  // Delete existing first (idempotent)
  await supabase
    .from("document_chapters")
    .delete()
    .eq("document_id", documentId)
    .eq("user_id", userId);

  const { data, error } = await supabase
    .from("document_chapters")
    .insert(
      chapters.map((c) => ({
        user_id: userId,
        document_id: documentId,
        chapter_number: c.chapter_number,
        title: c.title,
        page_number: c.page_number,
        confidence: c.confidence ?? 0.5,
        source_span_start: c.source_span_start ?? null,
        source_span_end: c.source_span_end ?? null,
      }))
    )
    .select();

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}