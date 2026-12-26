import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function listDocumentSections(userId: string, documentId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_sections")
    .select("*")
    .eq("document_id", documentId)
    .eq("user_id", userId)
    .order("section_number", { ascending: true });

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}

export async function getDocumentSection(
  userId: string,
  documentId: string,
  sectionId: string
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_sections")
    .select("*")
    .eq("id", sectionId)
    .eq("document_id", documentId)
    .eq("user_id", userId)
    .single();

  if (error || !data) return { data: null, error: error?.message ?? "Section not found" };
  return { data, error: null };
}

export async function createDocumentSection(
  userId: string,
  documentId: string,
  section: {
    chapter_id?: string | null;
    section_number: number;
    title: string;
    page_number: number;
    confidence?: number;
    source_span_start?: number | null;
    source_span_end?: number | null;
  }
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_sections")
    .insert({
      user_id: userId,
      document_id: documentId,
      chapter_id: section.chapter_id ?? null,
      section_number: section.section_number,
      title: section.title,
      page_number: section.page_number,
      confidence: section.confidence ?? 0.5,
      source_span_start: section.source_span_start ?? null,
      source_span_end: section.source_span_end ?? null,
    })
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

export async function updateDocumentSection(
  userId: string,
  documentId: string,
  sectionId: string,
  updates: {
    chapter_id?: string | null;
    section_number?: number;
    title?: string;
    page_number?: number;
    confidence?: number;
    source_span_start?: number | null;
    source_span_end?: number | null;
  }
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_sections")
    .update(updates)
    .eq("id", sectionId)
    .eq("document_id", documentId)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

export async function deleteDocumentSections(userId: string, documentId: string) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("document_sections")
    .delete()
    .eq("document_id", documentId)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  return { error: null };
}

export async function bulkInsertDocumentSections(
  userId: string,
  documentId: string,
  sections: Array<{
    chapter_id?: string | null;
    section_number: number;
    title: string;
    page_number: number;
    confidence?: number;
    source_span_start?: number | null;
    source_span_end?: number | null;
  }>
) {
  if (sections.length === 0) return { data: [], error: null };

  const supabase = await createServerSupabaseClient();

  await supabase
    .from("document_sections")
    .delete()
    .eq("document_id", documentId)
    .eq("user_id", userId);

  const { data, error } = await supabase
    .from("document_sections")
    .insert(
      sections.map((s) => ({
        user_id: userId,
        document_id: documentId,
        chapter_id: s.chapter_id ?? null,
        section_number: s.section_number,
        title: s.title,
        page_number: s.page_number,
        confidence: s.confidence ?? 0.5,
        source_span_start: s.source_span_start ?? null,
        source_span_end: s.source_span_end ?? null,
      }))
    )
    .select();

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}