import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function listDocumentConceptRelationships(
  userId: string,
  documentId: string
) {
  const supabase = await createServerSupabaseClient();
  // Note: document_concept_relationships table doesn't have user_id column.
  // RLS policy should be based on document_id -> documents.user_id
  const { data, error } = await supabase
    .from("document_concept_relationships")
    .select("*")
    .eq("document_id", documentId);

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}

export async function getDocumentConceptRelationship(
  userId: string,
  documentId: string,
  relationshipId: string
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_concept_relationships")
    .select("*")
    .eq("id", relationshipId)
    .eq("document_id", documentId)
    .single();

  if (error || !data) return { data: null, error: error?.message ?? "Relationship not found" };
  return { data, error: null };
}

export async function createDocumentConceptRelationship(
  userId: string,
  documentId: string,
  relationship: {
    source_concept_id?: string | null;
    target_concept_id?: string | null;
    relationship_type: string;
    confidence?: number;
    source_span_start?: number | null;
    source_span_end?: number | null;
  }
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_concept_relationships")
    .insert({
      document_id: documentId,
      source_concept_id: relationship.source_concept_id ?? null,
      target_concept_id: relationship.target_concept_id ?? null,
      relationship_type: relationship.relationship_type,
      confidence: relationship.confidence ?? 0.5,
      source_span_start: relationship.source_span_start ?? null,
      source_span_end: relationship.source_span_end ?? null,
    })
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

export async function updateDocumentConceptRelationship(
  userId: string,
  documentId: string,
  relationshipId: string,
  updates: {
    source_concept_id?: string | null;
    target_concept_id?: string | null;
    relationship_type?: string;
    confidence?: number;
    source_span_start?: number | null;
    source_span_end?: number | null;
  }
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_concept_relationships")
    .update(updates)
    .eq("id", relationshipId)
    .eq("document_id", documentId)
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

export async function deleteDocumentConceptRelationships(
  userId: string,
  documentId: string
) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("document_concept_relationships")
    .delete()
    .eq("document_id", documentId);

  if (error) return { error: error.message };
  return { error: null };
}

export async function bulkInsertDocumentConceptRelationships(
  userId: string,
  documentId: string,
  relationships: Array<{
    source_concept_id?: string | null;
    target_concept_id?: string | null;
    relationship_type: string;
    confidence?: number;
    source_span_start?: number | null;
    source_span_end?: number | null;
  }>
) {
  if (relationships.length === 0) return { data: [], error: null };

  const supabase = await createServerSupabaseClient();

  await supabase
    .from("document_concept_relationships")
    .delete()
    .eq("document_id", documentId);

  const { data, error } = await supabase
    .from("document_concept_relationships")
    .insert(
      relationships.map((r) => ({
        document_id: documentId,
        source_concept_id: r.source_concept_id ?? null,
        target_concept_id: r.target_concept_id ?? null,
        relationship_type: r.relationship_type,
        confidence: r.confidence ?? 0.5,
        source_span_start: r.source_span_start ?? null,
        source_span_end: r.source_span_end ?? null,
      }))
    )
    .select();

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}