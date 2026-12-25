import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { CoverageStatus, Json } from "@/types/database";

export interface CoverageFindingInsert {
  conceptId?: string | null;
  conceptTitle: string;
  status: CoverageStatus;
  explanation: string;
  missingDetails: string[];
  evidence: Array<{ elementId: string; label: string; reason: string; score: number }>;
  sourceRef: { pageNumber: number; sourceSpanStart?: number; sourceSpanEnd?: number };
  score: number;
}

export async function getLatestCoverageReport(userId: string, diagramId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("coverage_reports")
    .select("*")
    .eq("diagram_id", diagramId)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) return { data: null, error: error.message };
  if (!data) return { data: null, error: null };
  const findings = await supabase
    .from("coverage_findings")
    .select("*")
    .eq("report_id", data.id)
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  return { data: { report: data, findings: findings.data ?? [] }, error: findings.error?.message ?? null };
}

export async function markCoverageReportStale(userId: string, diagramId: string) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("coverage_reports")
    .update({ stale: true })
    .eq("diagram_id", diagramId)
    .eq("user_id", userId);
  return { error: error?.message ?? null };
}

export async function createCoverageReport(
  userId: string,
  input: {
    workspaceId?: string | null;
    documentId?: string | null;
    diagramId?: string | null;
    diagramVersion: number;
    reportVersion: number;
    status: CoverageStatus;
    coveredCount: number;
    partialCount: number;
    missingCount: number;
    summary: string;
  },
  findings: CoverageFindingInsert[],
) {
  const supabase = await createServerSupabaseClient();
  if (input.diagramId) {
    const latest = await supabase
      .from("coverage_reports")
      .select("id")
      .eq("diagram_id", input.diagramId)
      .eq("user_id", userId)
      .order("report_version", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (latest.error) return { data: null, error: latest.error.message };

    if (latest.data) {
      await supabase
        .from("coverage_reports")
        .update({ stale: true })
        .eq("id", latest.data.id)
        .eq("user_id", userId);
    }
  }

  const { data: report, error: reportError } = await supabase
    .from("coverage_reports")
    .insert({
      user_id: userId,
      workspace_id: input.workspaceId ?? null,
      document_id: input.documentId ?? null,
      diagram_id: input.diagramId ?? null,
      diagram_version: input.diagramVersion,
      report_version: input.reportVersion,
      status: input.status,
      covered_count: input.coveredCount,
      partial_count: input.partialCount,
      missing_count: input.missingCount,
      summary: input.summary,
      stale: false,
    })
    .select()
    .single();
  if (reportError || !report) return { data: null, error: reportError?.message ?? "Could not create report" };

  if (findings.length) {
    const { error: findingsError } = await supabase.from("coverage_findings").insert(
      findings.map((finding) => ({
        report_id: report.id,
        user_id: userId,
        concept_id: finding.conceptId ?? null,
        concept_title: finding.conceptTitle,
        status: finding.status,
        explanation: finding.explanation,
        missing_details: finding.missingDetails as unknown as Json,
        evidence: finding.evidence as unknown as Json,
        source_ref: finding.sourceRef as unknown as Json,
        score: finding.score,
      })),
    );
    if (findingsError) return { data: null, error: findingsError.message };
  }

  return { data: report, error: null };
}
