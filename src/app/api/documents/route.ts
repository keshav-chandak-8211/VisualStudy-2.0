import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/supabase/auth";
import { listDocuments } from "@/lib/db/documents";

/**
 * GET /api/documents — lists all documents for the authenticated user.
 * Query param: workspaceId (optional filter)
 */
export async function GET(request: Request) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const workspaceId = searchParams.get("workspaceId") || undefined;

  const result = await listDocuments(user.id, workspaceId);
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  return NextResponse.json({ documents: result.data });
}
