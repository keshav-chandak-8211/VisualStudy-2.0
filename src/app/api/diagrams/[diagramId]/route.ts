import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/supabase/auth";
import { getDiagram, saveDiagramVersion } from "@/lib/db/diagrams";
import { DiagramSchema } from "@/lib/visual/schemas";
import type { Json } from "@/types/database";
import { recordLearningActivity } from "@/lib/db/learning-activity";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ diagramId: string }> },
) {
  const user = await requireAuth();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { diagramId } = await params;
  const result = await getDiagram(user.id, diagramId);
  if (result.error) return NextResponse.json({ error: result.error }, { status: 404 });
  return NextResponse.json({ diagram: result.data });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ diagramId: string }> },
) {
  const user = await requireAuth();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { diagramId } = await params;
  const body = await request.json();
  const parsed = DiagramSchema.safeParse(body.diagram);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid diagram.", details: parsed.error.flatten() }, { status: 400 });
  }
  const result = await saveDiagramVersion(
    user.id,
    diagramId,
    parsed.data as unknown as Json,
    typeof body.label === "string" ? body.label : undefined,
  );
  if (result.error) return NextResponse.json({ error: result.error }, { status: 500 });
  if (!result.data) return NextResponse.json({ error: "Diagram save returned no data." }, { status: 500 });
  await recordLearningActivity(user.id, {
    workspaceId: result.data.workspace_id,
    documentId: result.data.document_id,
    activityType: "visual-edit",
    title: "Saved a diagram version",
  });
  return NextResponse.json({ diagram: result.data });
}
