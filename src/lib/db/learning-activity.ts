import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { LearningActivityType } from "@/types/database";

export async function recordLearningActivity(
  userId: string,
  input: {
    workspaceId?: string | null;
    documentId?: string | null;
    activityType: LearningActivityType;
    title: string;
    detail?: string | null;
  },
) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("learning_activity").insert({
    user_id: userId,
    workspace_id: input.workspaceId ?? null,
    document_id: input.documentId ?? null,
    activity_type: input.activityType,
    title: input.title,
    detail: input.detail ?? null,
  });
  return { error: error?.message ?? null };
}
