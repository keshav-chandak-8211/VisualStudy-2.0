import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function listDocumentTopics(userId: string, documentId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_topics")
    .select("*")
    .eq("document_id", documentId)
    .eq("user_id", userId)
    .order("topic_number", { ascending: true });

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}

export async function getDocumentTopic(
  userId: string,
  documentId: string,
  topicId: string
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_topics")
    .select("*")
    .eq("id", topicId)
    .eq("document_id", documentId)
    .eq("user_id", userId)
    .single();

  if (error || !data) return { data: null, error: error?.message ?? "Topic not found" };
  return { data, error: null };
}

export async function createDocumentTopic(
  userId: string,
  documentId: string,
  topic: {
    section_id?: string | null;
    topic_number: number;
    name: string;
    description?: string | null;
    page_number: number;
    confidence?: number;
    source_span_start?: number | null;
    source_span_end?: number | null;
  }
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_topics")
    .insert({
      user_id: userId,
      document_id: documentId,
      section_id: topic.section_id ?? null,
      topic_number: topic.topic_number,
      name: topic.name,
      description: topic.description ?? null,
      page_number: topic.page_number,
      confidence: topic.confidence ?? 0.5,
      source_span_start: topic.source_span_start ?? null,
      source_span_end: topic.source_span_end ?? null,
    })
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

export async function updateDocumentTopic(
  userId: string,
  documentId: string,
  topicId: string,
  updates: {
    section_id?: string | null;
    topic_number?: number;
    name?: string;
    description?: string | null;
    page_number?: number;
    confidence?: number;
    source_span_start?: number | null;
    source_span_end?: number | null;
  }
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("document_topics")
    .update(updates)
    .eq("id", topicId)
    .eq("document_id", documentId)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

export async function deleteDocumentTopics(userId: string, documentId: string) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("document_topics")
    .delete()
    .eq("document_id", documentId)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  return { error: null };
}

export async function bulkInsertDocumentTopics(
  userId: string,
  documentId: string,
  topics: Array<{
    section_id?: string | null;
    topic_number: number;
    name: string;
    description?: string | null;
    page_number: number;
    confidence?: number;
    source_span_start?: number | null;
    source_span_end?: number | null;
  }>
) {
  if (topics.length === 0) return { data: [], error: null };

  const supabase = await createServerSupabaseClient();

  await supabase
    .from("document_topics")
    .delete()
    .eq("document_id", documentId)
    .eq("user_id", userId);

  const { data, error } = await supabase
    .from("document_topics")
    .insert(
      topics.map((t) => ({
        user_id: userId,
        document_id: documentId,
        section_id: t.section_id ?? null,
        topic_number: t.topic_number,
        name: t.name,
        description: t.description ?? null,
        page_number: t.page_number,
        confidence: t.confidence ?? 0.5,
        source_span_start: t.source_span_start ?? null,
        source_span_end: t.source_span_end ?? null,
      }))
    )
    .select();

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}