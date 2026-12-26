import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/supabase/auth";
import { getRecallSession, listRecallAttempts, recordRecallAttempt } from "@/lib/db/recall";
import { evaluateRecallAnswer, type RecallQuestion } from "@/lib/recall/engine";
import { recordLearningActivity } from "@/lib/db/learning-activity";
import { listDocumentConcepts } from "@/lib/db/document-concepts";
import { generateRecallQuestions } from "@/lib/recall/engine";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ sessionId: string }> },
) {
  const user = await requireAuth();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { sessionId } = await params;
  const owned = await getRecallSession(user.id, sessionId);
  if (!owned.data) return NextResponse.json({ error: "Recall session not found." }, { status: 404 });
  const result = await listRecallAttempts(user.id, sessionId);
  if (result.error) return NextResponse.json({ error: result.error }, { status: 500 });
  return NextResponse.json({ session: owned.data, attempts: result.data });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ sessionId: string }> },
) {
  const user = await requireAuth();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { sessionId } = await params;
  const owned = await getRecallSession(user.id, sessionId);
  if (!owned.data) return NextResponse.json({ error: "Recall session not found." }, { status: 404 });

  const body = await request.json();
  const answer = typeof body.answer === "string" ? body.answer.trim() : "";
  if (!answer) return NextResponse.json({ error: "Answer is required." }, { status: 400 });
  if (typeof body.conceptId !== "string") {
    return NextResponse.json({ error: "Invalid recall question." }, { status: 400 });
  }

  if (!owned.data.document_id) {
    return NextResponse.json({ error: "Recall session has no source document." }, { status: 409 });
  }
  const conceptsResult = await listDocumentConcepts(user.id, owned.data.document_id);
  if (conceptsResult.error) return NextResponse.json({ error: conceptsResult.error }, { status: 500 });
  const concept = conceptsResult.data.find((item) => item.id === body.conceptId);
  if (!concept) return NextResponse.json({ error: "Recall question is not available for this session." }, { status: 404 });

  const serverQuestion = generateRecallQuestions([{
    id: concept.id,
    conceptNumber: concept.concept_number,
    conceptType: concept.concept_type,
    title: concept.title,
    content: concept.content,
    pageNumber: concept.page_number,
    sourceSpanStart: concept.source_span_start ?? undefined,
    sourceSpanEnd: concept.source_span_end ?? undefined,
    confidence: concept.confidence,
  }])[0];

  const question: RecallQuestion = serverQuestion;
  const evaluation = evaluateRecallAnswer(question, answer);
  const result = await recordRecallAttempt(user.id, {
    sessionId,
    conceptId: question.conceptId || null,
    questionType: question.questionType,
    prompt: question.prompt,
    expectedAnswer: question.expectedAnswer,
    answer,
    missingPoints: evaluation.missingPoints,
    feedback: evaluation.feedback,
    score: evaluation.score,
    correct: evaluation.correct,
    sourceRef: question.sourceRef,
  });
  if (result.error) return NextResponse.json({ error: result.error }, { status: 500 });
  await recordLearningActivity(user.id, {
    workspaceId: owned.data.workspace_id,
    documentId: owned.data.document_id,
    activityType: "recall",
    title: "Practised active recall",
    detail: `${Math.round(evaluation.score * 100)}% score`,
  });
  return NextResponse.json({
    attempt: result.data,
    score: evaluation.score,
    correct: evaluation.correct,
    missingPoints: evaluation.missingPoints,
    includedPoints: evaluation.includedPoints,
    feedback: evaluation.feedback,
  });
}
