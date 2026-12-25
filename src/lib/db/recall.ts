import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Json, RecallQuestionType } from "@/types/database";

export async function listRecallSessions(userId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("recall_sessions")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return { data: data ?? [], error: error?.message ?? null };
}

export async function getRecallSession(userId: string, sessionId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("recall_sessions")
    .select("*")
    .eq("id", sessionId)
    .eq("user_id", userId)
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function createRecallSession(
  userId: string,
  input: { workspaceId?: string | null; documentId?: string | null; questionCount: number },
) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("recall_sessions")
    .insert({
      user_id: userId,
      workspace_id: input.workspaceId ?? null,
      document_id: input.documentId ?? null,
      status: "active",
      question_count: input.questionCount,
      average_score: 0,
    })
    .select()
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function recordRecallAttempt(
  userId: string,
  input: {
    sessionId: string;
    conceptId?: string | null;
    questionType: RecallQuestionType;
    prompt: string;
    expectedAnswer: string;
    answer: string;
    missingPoints: string[];
    feedback: string;
    score: number;
    correct: boolean;
    sourceRef: { pageNumber: number; sourceSpanStart?: number; sourceSpanEnd?: number };
  },
) {
  const supabase = await createServerSupabaseClient();
  const { count } = await supabase
    .from("recall_attempts")
    .select("id", { count: "exact", head: true })
    .eq("session_id", input.sessionId)
    .eq("user_id", userId)
    .eq("prompt", input.prompt);
  const attemptNumber = (count ?? 0) + 1;

  const { data, error } = await supabase
    .from("recall_attempts")
    .insert({
      session_id: input.sessionId,
      user_id: userId,
      concept_id: input.conceptId ?? null,
      question_type: input.questionType,
      prompt: input.prompt,
      expected_answer: input.expectedAnswer,
      answer: input.answer,
      missing_points: input.missingPoints as unknown as Json,
      feedback: input.feedback,
      score: input.score,
      correct: input.correct,
      source_ref: input.sourceRef as unknown as Json,
      attempt_number: attemptNumber,
    })
    .select()
    .single();
  if (error) return { data: null, error: error.message };

  const { data: attempts } = await supabase
    .from("recall_attempts")
    .select("score")
    .eq("session_id", input.sessionId)
    .eq("user_id", userId);
  const average =
    attempts && attempts.length
      ? attempts.reduce((sum, attempt) => sum + attempt.score, 0) / attempts.length
      : input.score;
  await supabase
    .from("recall_sessions")
    .update({
      average_score: average,
      status: "active",
    })
    .eq("id", input.sessionId)
    .eq("user_id", userId);

  return { data, error: null };
}

export async function listRecallAttempts(userId: string, sessionId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("recall_attempts")
    .select("*")
    .eq("session_id", sessionId)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return { data: data ?? [], error: error?.message ?? null };
}
