import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/supabase/auth";
import { enforceServerUsageQuota } from "@/lib/auth/usage-limits";
import { listDocuments } from "@/lib/db/documents";
import { listDocumentConcepts } from "@/lib/db/document-concepts";
import { createRecallSession, listRecallSessions } from "@/lib/db/recall";
import { generateRecallQuestions } from "@/lib/recall/engine";

export async function GET() {
  const user = await requireAuth();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const result = await listRecallSessions(user.id);
  if (result.error) return NextResponse.json({ error: result.error }, { status: 500 });
  return NextResponse.json({ sessions: result.data });
}

export async function POST(request: Request) {
  const user = await requireAuth();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const existingSessions = await listRecallSessions(user.id);
  if (existingSessions.error) {
    return NextResponse.json({ error: existingSessions.error }, { status: 500 });
  }
  const todayPrefix = new Date().toISOString().slice(0, 10);
  const todayCount = existingSessions.data.filter((s) =>
    s.created_at.startsWith(todayPrefix),
  ).length;
  const quota = await enforceServerUsageQuota("recall_sessions_daily", todayCount);
  if (!quota.allowed) {
    return NextResponse.json({ error: quota.reason, code: "QUOTA_EXCEEDED" }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  let documentId = typeof body.documentId === "string" ? body.documentId : null;
  let workspaceId = typeof body.workspaceId === "string" ? body.workspaceId : null;

  if (!documentId) {
    const documents = await listDocuments(user.id);
    if (documents.error) return NextResponse.json({ error: documents.error }, { status: 500 });
    documentId = documents.data[0]?.id ?? null;
    workspaceId = documents.data[0]?.workspace_id ?? workspaceId;
  }
  if (!documentId) {
    return NextResponse.json({ error: "Upload a textbook PDF before starting recall." }, { status: 400 });
  }

  const conceptsResult = await listDocumentConcepts(user.id, documentId);
  if (conceptsResult.error) return NextResponse.json({ error: conceptsResult.error }, { status: 500 });
  if (!conceptsResult.data.length) {
    return NextResponse.json({ error: "No extracted concepts are available for recall yet." }, { status: 409 });
  }

  const questions = generateRecallQuestions(
    conceptsResult.data.map((concept) => ({
      id: concept.id,
      conceptNumber: concept.concept_number,
      conceptType: concept.concept_type,
      title: concept.title,
      content: concept.content,
      pageNumber: concept.page_number,
      sourceSpanStart: concept.source_span_start ?? undefined,
      sourceSpanEnd: concept.source_span_end ?? undefined,
      confidence: concept.confidence,
    })),
  );
  const session = await createRecallSession(user.id, {
    workspaceId,
    documentId,
    questionCount: questions.length,
  });
  if (session.error) return NextResponse.json({ error: session.error }, { status: 500 });

  return NextResponse.json({ session: session.data, questions }, { status: 201 });
}
