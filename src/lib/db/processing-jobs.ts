import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { ProcessingJobStatus, ProcessingStage } from "@/types/database";

/**
 * List all processing jobs for a user, optionally filtered by document.
 * Ownership enforced by RLS.
 */
export async function listProcessingJobs(userId: string, documentId?: string) {
  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("processing_jobs")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (documentId) {
    query = query.eq("document_id", documentId);
  }

  const { data, error } = await query;
  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}

/**
 * Get a single processing job by ID. Ownership enforced by RLS.
 */
export async function getProcessingJob(userId: string, jobId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("processing_jobs")
    .select("*")
    .eq("id", jobId)
    .eq("user_id", userId)
    .single();

  if (error || !data) return { data: null, error: error?.message ?? "Job not found" };
  return { data, error: null };
}

/**
 * Create a new processing job. Ownership enforced by RLS.
 */
export async function createProcessingJob(
  userId: string,
  documentId: string,
  stage: ProcessingStage,
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("processing_jobs")
    .insert({
      user_id: userId,
      document_id: documentId,
      stage,
      status: "pending",
      attempt_count: 0,
    })
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

/**
 * Update processing job status/metadata. Ownership enforced by RLS.
 */
export async function updateProcessingJob(
  userId: string,
  jobId: string,
  updates: {
    status?: ProcessingJobStatus;
    stage?: ProcessingStage;
    attempt_count?: number;
    error_message?: string | null;
    started_at?: string | null;
    completed_at?: string | null;
  },
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("processing_jobs")
    .update(updates)
    .eq("id", jobId)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

/**
 * Delete a processing job. Ownership enforced by RLS.
 */
export async function deleteProcessingJob(userId: string, jobId: string) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("processing_jobs")
    .delete()
    .eq("id", jobId)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  return { error: null };
}

/**
 * Get processing jobs grouped by stage for a document, for pipeline resumption.
 */
export async function getProcessingJobByDocumentAndStage(
  userId: string,
  documentId: string,
  stage: ProcessingStage,
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("processing_jobs")
    .select("*")
    .eq("user_id", userId)
    .eq("document_id", documentId)
    .eq("stage", stage)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}
