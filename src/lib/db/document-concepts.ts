import { createServerSupabaseClient } from "@/lib/supabase/server";

export type ConceptType = "definition" | "process" | "classification" | "comparison" | "relationship";

export async function listDocumentConcepts(userId: string, documentId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_concepts")
    .select("*")
    .eq("document_id", documentId)
    .eq("user_id", userId)
    .order("concept_number", { ascending: true });

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}

export async function getDocumentConcept(
  userId: string,
  documentId: string,
  conceptId: string
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_concepts")
    .select("*")
    .eq("id", conceptId)
    .eq("document_id", documentId)
    .eq("user_id", userId)
    .single();

  if (error || !data) return { data: null, error: error?.message ?? "Concept not found" };
  return { data, error: null };
}

export async function createDocumentConcept(
  userId: string,
  documentId: string,
  concept: {
    topic_id?: string | null;
    concept_number: number;
    concept_type: ConceptType;
    title: string;
    content: string;
    page_number: number;
    confidence?: number;
    source_span_start?: number | null;
    source_span_end?: number | null;
  }
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_concepts")
    .insert({
      user_id: userId,
      document_id: documentId,
      topic_id: concept.topic_id ?? null,
      concept_number: concept.concept_number,
      concept_type: concept.concept_type,
      title: concept.title,
      content: concept.content,
      page_number: concept.page_number,
      confidence: concept.confidence ?? 0.5,
      source_span_start: concept.source_span_start ?? null,
      source_span_end: concept.source_span_end ?? null,
    })
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

export async function updateDocumentConcept(
  userId: string,
  documentId: string,
  conceptId: string,
  updates: {
    topic_id?: string | null;
    concept_number?: number;
    concept_type?: ConceptType;
    title?: string;
    content?: string;
    page_number?: number;
    confidence?: number;
    source_span_start?: number | null;
    source_span_end?: number | null;
  }
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_concepts")
    .update(updates)
    .eq("id", conceptId)
    .eq("document_id", documentId)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

export async function deleteDocumentConcepts(userId: string, documentId: string) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("document_concepts")
    .delete()
    .eq("document_id", documentId)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  return { error: null };
}

export async function bulkInsertDocumentConcepts(
  userId: string,
  documentId: string,
  concepts: Array<{
    topic_id?: string | null;
    concept_number: number;
    concept_type: ConceptType;
    title: string;
    content: string;
    page_number: number;
    confidence?: number;
    source_span_start?: number | null;
    source_span_end?: number | null;
  }>
) {
  if (concepts.length === 0) return { data: [], error: null };

  const supabase = await createServerSupabaseClient();

  await supabase
    .from("document_concepts")
    .delete()
    .eq("document_id", documentId)
    .eq("user_id", userId);

  const { data, error } = await supabase
    .from("document_concepts")
    .insert(
      concepts.map((c) => ({
        user_id: userId,
        document_id: documentId,
        topic_id: c.topic_id ?? null,
        concept_number: c.concept_number,
        concept_type: c.concept_type,
        title: c.title,
        content: c.content,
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