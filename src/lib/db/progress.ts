import { createServerSupabaseClient } from "@/lib/supabase/server";
import { calculateRevisionIndicator, type ProgressSummary } from "@/lib/progress/summary";

export async function getProgressSummary(userId: string): Promise<{ data: ProgressSummary | null; error: string | null }> {
  const supabase = await createServerSupabaseClient();
  const [{ data: documents, error: documentsError }, { data: coverage, error: coverageError }, { data: recall, error: recallError }, { data: activity, error: activityError }] =
    await Promise.all([
      supabase.from("documents").select("id,title,status,created_at").eq("user_id", userId).order("created_at", { ascending: false }),
      supabase.from("coverage_reports").select("document_id,status,covered_count,partial_count,missing_count,stale,created_at").eq("user_id", userId).order("created_at", { ascending: false }),
      supabase.from("recall_sessions").select("id,document_id,average_score,question_count,created_at,updated_at").eq("user_id", userId).order("updated_at", { ascending: false }),
      supabase.from("learning_activity").select("id,activity_type,title,detail,occurred_at").eq("user_id", userId).order("occurred_at", { ascending: false }).limit(8),
    ]);

  if (documentsError || coverageError || recallError || activityError) {
    return {
      data: null,
      error: documentsError?.message ?? coverageError?.message ?? recallError?.message ?? activityError?.message ?? "Could not load progress.",
    };
  }

  const recallAttempts = await supabase
    .from("recall_attempts")
    .select("session_id,correct,score,created_at")
    .eq("user_id", userId);
  if (recallAttempts.error) return { data: null, error: recallAttempts.error.message };

  const attemptCounts = new Map<string, number>();
  for (const attempt of recallAttempts.data ?? []) {
    attemptCounts.set(attempt.session_id, (attemptCounts.get(attempt.session_id) ?? 0) + 1);
  }
  const recallCount = recallAttempts.data?.length ?? 0;
  const recallAverage = recallCount
    ? (recallAttempts.data?.reduce((sum, attempt) => sum + attempt.score, 0) ?? 0) / recallCount
    : 0;

  const latestCoverage = new Map<string, (typeof coverage)[number]>();
  for (const report of coverage ?? []) {
    if (!report.document_id || latestCoverage.has(report.document_id)) continue;
    latestCoverage.set(report.document_id, report);
  }

  const chapters = (documents ?? []).map((document) => {
    const report = latestCoverage.get(document.id);
    const conceptCount = report
      ? report.covered_count + report.partial_count + report.missing_count
      : 0;
    const coveragePercent = report?.stale
      ? 0
      : conceptCount
        ? Math.round(((report!.covered_count + report!.partial_count * 0.5) / conceptCount) * 100)
        : 0;
    const sessions = (recall ?? []).filter((session) => session.document_id === document.id);
    const sessionIds = new Set(sessions.map((session) => session.id));
    let recallAttemptCount = 0;
    for (const sessionId of sessionIds) recallAttemptCount += attemptCounts.get(sessionId) ?? 0;
    const documentRecallAverage = recallAttemptCount
      ? sessions.reduce((sum, session) => sum + session.average_score, 0) / Math.max(sessions.length, 1)
      : 0;
    const status = calculateRevisionIndicator({
      documentStatus: document.status,
      coveragePercent,
      recallAverage: documentRecallAverage,
      recallAttemptCount,
    });
    const matchingActivity = (activity ?? []).find((item) => item.detail?.includes(document.title));
    return {
      documentId: document.id,
      title: document.title,
      status,
      coveragePercent,
      recallAverage: documentRecallAverage,
      recallAttemptCount,
      lastActivityAt: matchingActivity?.occurred_at ?? document.created_at,
    };
  });

  const coveredConceptCount = (coverage ?? []).reduce(
    (sum, report) => sum + report.covered_count,
    0,
  );
  const totalConceptCount = (coverage ?? []).reduce(
    (sum, report) => sum + report.covered_count + report.partial_count + report.missing_count,
    0,
  );
  const coveragePercent = totalConceptCount
    ? Math.round((coveredConceptCount / totalConceptCount) * 100)
    : 0;

  return {
    data: {
      documentCount: documents?.length ?? 0,
      readyDocumentCount: documents?.filter((document) => document.status === "ready").length ?? 0,
      coveragePercent,
      recallAverage,
      recallAttemptCount: recallCount,
      needsRevisionCount: chapters.filter((chapter) => chapter.status === "needs-revision").length,
      chapters,
      recentActivity: (activity ?? []).map((item) => ({
        id: item.id,
        activityType: item.activity_type,
        title: item.title,
        detail: item.detail,
        occurredAt: item.occurred_at,
      })),
    },
    error: null,
  };
}
