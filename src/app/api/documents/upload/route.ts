import { NextResponse } from "next/server";
import { getCurrentUserRole, requireAuth } from "@/lib/supabase/auth";
import { checkUsageQuota } from "@/lib/auth/usage-limits";
import { processDocument } from "@/lib/pdf/pipeline";
import { listDocuments } from "@/lib/db/documents";
import { getWorkspace } from "@/lib/db/workspaces";
import { recordLearningActivity } from "@/lib/db/learning-activity";

/**
 * POST /api/documents/upload — uploads a PDF and starts the processing pipeline.
 *
 * Expects multipart/form-data with:
 *   - file: the PDF file
 *   - workspaceId: the workspace to associate the document with
 *   - title: document title
 *
 * Always responds with JSON, including on unexpected errors, so clients
 * never receive an empty body to parse.
 */
export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const workspaceId = formData.get("workspaceId") as string | null;
    const title = formData.get("title") as string | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }
    if (!workspaceId) {
      return NextResponse.json({ error: "workspaceId is required." }, { status: 400 });
    }
    if (!title) {
      return NextResponse.json({ error: "title is required." }, { status: 400 });
    }

    const workspace = await getWorkspace(user.id, workspaceId);
    if (workspace.error || !workspace.data) {
      return NextResponse.json({ error: "Workspace not found." }, { status: 404 });
    }

    const role = await getCurrentUserRole();
    const existingDocs = await listDocuments(user.id);
    if (existingDocs.error) {
      return NextResponse.json({ error: existingDocs.error }, { status: 500 });
    }
    const quota = checkUsageQuota({
      role,
      resource: "documents",
      currentUsage: existingDocs.data.length,
    });
    if (!quota.allowed) {
      return NextResponse.json({ error: quota.reason, code: "QUOTA_EXCEEDED" }, { status: 403 });
    }

    const result = await processDocument({
      userId: user.id,
      workspaceId,
      file,
      title,
      bypassSizeLimit: role === "admin",
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error ?? "Processing failed." },
        { status: 500 },
      );
    }

    await recordLearningActivity(user.id, {
      workspaceId,
      documentId: result.documentId,
      activityType: "upload",
      title: `Uploaded ${title}`,
    });

    return NextResponse.json({
      success: true,
      documentId: result.documentId,
    });
  } catch (err) {
    console.error("Document upload failed:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed. Please try again." },
      { status: 500 },
    );
  }
}
