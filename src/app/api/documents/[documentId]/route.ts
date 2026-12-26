import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/supabase/auth";
import { getDocument } from "@/lib/db/documents";

/**
 * GET /api/documents/[documentId] — returns a single document record.
 * Ownership enforced by RLS via getDocument.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ documentId: string }> },
) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { documentId } = await params;

  const result = await getDocument(user.id, documentId);
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 404 });
  }

  return NextResponse.json({ document: result.data });
}
