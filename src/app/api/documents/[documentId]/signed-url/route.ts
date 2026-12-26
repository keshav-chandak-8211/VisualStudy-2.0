import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/supabase/auth";
import { getDocument } from "@/lib/db/documents";
import { getDocumentSignedUrl } from "@/lib/supabase/storage";

/**
 * GET /api/documents/[documentId]/signed-url — generates a short-lived signed
 * URL so the owner can download/view their private PDF.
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

  const docResult = await getDocument(user.id, documentId);
  if (docResult.error || !docResult.data) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  const { url, error } = await getDocumentSignedUrl(
    docResult.data.storage_path,
    user.id,
    3600,
  );

  if (error || !url) {
    return NextResponse.json(
      { error: error ?? "Failed to generate signed URL." },
      { status: 500 },
    );
  }

  return NextResponse.json({ url, documentId });
}
