import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/supabase/auth";
import { getDiagram } from "@/lib/db/diagrams";
import { listDocumentConcepts } from "@/lib/db/document-concepts";
import { createCoverageReport, getLatestCoverageReport } from "@/lib/db/coverage";
import { evaluateCoverage } from "@/lib/visual/coverage";
import { DiagramSchema } from "@/lib/visual/schemas";
import type { CoverageStatus } from "@/types/database";
import { recordLearningActivity } from "@/lib/db/learning-activity";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ diagramId: string }> },
) {
  const user = await requireAuth();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { diagramId } = await params;
  const result = await getLatestCoverageReport(user.id, diagramId);
  if (result.error) return NextResponse.json({ error: result.error }, { status: 500 });
  if (!result.data) return NextResponse.json({ report: null, findings: [] });

  const diagram = await getDiagram(user.id, diagramId);
  const stale =
    diagram.data?.current_version !== result.data.report.diagram_version ||
    result.data.report.stale;
  return NextResponse.json({ report: { ...result.data.report, stale }, findings: result.data.findings });
}

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ diagramId: string }> },
) {
  const user = await requireAuth();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { diagramId } = await params;

  const diagramResult = await getDiagram(user.id, diagramId);
  if (!diagramResult.data) {
    return NextResponse.json({ error: diagramResult.error ?? "Diagram not found." }, { status: 404 });
  }

  const parsedDiagram = DiagramSchema.safeParse(diagramResult.data.diagram);
  if (!parsedDiagram.success) {
    return NextResponse.json({ error: "Stored diagram is invalid.", details: parsedDiagram.error.flatten() }, { status: 409 });
  }

  const documentId = diagramResult.data.document_id;
  if (!documentId) {
    return NextResponse.json({ error: "Coverage requires a source document." }, { status: 400 });
  }

  const conceptsResult = await listDocumentConcepts(user.id, documentId);
  if (conceptsResult.error) {
    return NextResponse.json({ error: conceptsResult.error }, { status: 500 });
  }

  const report = evaluateCoverage(
    conceptsResult.data.map((concept) => ({
      id: concept.id,
      title: concept.title,
      content: concept.content,
      conceptType: concept.concept_type,
      pageNumber: concept.page_number,
      sourceSpanStart: concept.source_span_start ?? undefined,
      sourceSpanEnd: concept.source_span_end ?? undefined,
      confidence: concept.confidence,
    })),
    parsedDiagram.data,
  );

  const status: CoverageStatus =
    report.missingCount > 0 ? "missing" : report.partialCount > 0 ? "partial" : "covered";
  const latest = await getLatestCoverageReport(user.id, diagramId);
  const reportVersion =
    latest.data?.report.report_version
      ? latest.data.report.report_version + 1
      : 1;
  const saved = await createCoverageReport(
    user.id,
    {
      workspaceId: diagramResult.data.workspace_id,
      documentId,
      diagramId,
      diagramVersion: diagramResult.data.current_version,
      reportVersion,
      status,
      coveredCount: report.coveredCount,
      partialCount: report.partialCount,
      missingCount: report.missingCount,
      summary: report.summary,
    },
    report.findings.map((finding) => ({
      conceptId: finding.conceptId,
      conceptTitle: finding.conceptTitle,
      status: finding.status,
      explanation: finding.explanation,
      missingDetails: finding.missingDetails,
      evidence: finding.evidence,
      sourceRef: finding.sourceRef,
      score: finding.score,
    })),
  );

  if (saved.error) return NextResponse.json({ error: saved.error }, { status: 500 });
  await recordLearningActivity(user.id, {
    workspaceId: diagramResult.data.workspace_id,
    documentId,
    activityType: "coverage-check",
    title: "Ran coverage check",
    detail: report.summary,
  });
  return NextResponse.json({ report: saved.data, summary: report.summary, findings: report.findings });
}
