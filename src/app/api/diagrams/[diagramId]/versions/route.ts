import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/supabase/auth";
import { listDiagramVersions } from "@/lib/db/diagrams";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ diagramId: string }> },
) {
  const user = await requireAuth();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { diagramId } = await params;
  const result = await listDiagramVersions(user.id, diagramId);
  if (result.error) return NextResponse.json({ error: result.error }, { status: 404 });
  return NextResponse.json({ versions: result.data });
}
