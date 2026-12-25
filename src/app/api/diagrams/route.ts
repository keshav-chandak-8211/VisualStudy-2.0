import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/supabase/auth";
import { createDiagram, listDiagrams } from "@/lib/db/diagrams";
import { DiagramSchema } from "@/lib/visual/schemas";
import type { Json, VisualType } from "@/types/database";

export async function GET() {
  const user = await requireAuth();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const result = await listDiagrams(user.id);
  if (result.error) return NextResponse.json({ error: result.error }, { status: 500 });
  return NextResponse.json({ diagrams: result.data });
}

export async function POST(request: Request) {
  const user = await requireAuth();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const body = await request.json();
  const parsed = DiagramSchema.safeParse(body.diagram);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid diagram.", details: parsed.error.flatten() }, { status: 400 });
  }

  const visualType = body.visualType as VisualType;
  const result = await createDiagram(user.id, {
    title: typeof body.title === "string" ? body.title : "Untitled diagram",
    visualType,
    diagram: parsed.data as unknown as Json,
    workspaceId: typeof body.workspaceId === "string" ? body.workspaceId : null,
    documentId: typeof body.documentId === "string" ? body.documentId : null,
  });
  if (result.error) return NextResponse.json({ error: result.error }, { status: 500 });
  return NextResponse.json({ diagram: result.data }, { status: 201 });
}
