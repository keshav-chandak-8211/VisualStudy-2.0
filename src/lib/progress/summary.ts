export interface ProgressSummary {
  documentCount: number;
  readyDocumentCount: number;
  coveragePercent: number;
  recallAverage: number;
  recallAttemptCount: number;
  needsRevisionCount: number;
  chapters: Array<{
    documentId: string;
    title: string;
    status: "processing" | "ready" | "needs-revision";
    coveragePercent: number;
    recallAverage: number;
    recallAttemptCount: number;
    lastActivityAt: string | null;
  }>;
  recentActivity: Array<{
    id: string;
    activityType: "upload" | "visual-edit" | "coverage-check" | "recall";
    title: string;
    detail: string | null;
    occurredAt: string;
  }>;
}

export function calculateRevisionIndicator(input: {
  documentStatus: string;
  coveragePercent: number;
  recallAverage: number;
  recallAttemptCount: number;
}): "processing" | "ready" | "needs-revision" {
  if (input.documentStatus !== "ready") return "processing";
  if (
    input.coveragePercent < 70 ||
    (input.recallAttemptCount > 0 && input.recallAverage < 0.65)
  ) {
    return "needs-revision";
  }
  return "ready";
}
